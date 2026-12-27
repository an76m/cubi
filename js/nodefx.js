/* 말랑달콤 다이어리 - js/nodefx.js
   🧩 내 부품 엔진 (도련 12-27 '시안 말고 앱에 넣어줘' · 시안 63번 그대로) : 노드 = 진짜 GLSL 의 값 · 계산 · 함수 → 셰이더 → 그림
   - 만드는 화면 = js/nodemake.js (누를 때만 읽어요) · 여기 = 셈하기 · 그리기 · 저장 (🎨 그림판 · 📔 다이어리 스티커가 같이 써요)
   - 부품 하나 nd = { id, n 이름, e 그림글자, P 노드 { ns, ls, lo, pn }, kd 어디서 만들었나 (없음 부품 · flt 필터 · shp 모양), F 쓴 내 함수들 [{ id, nm, P }], im { 그림 이름표: 그림 주소 } } · 쌓은 차례 한 칸 = { t: 'my', on, v 밖에 꺼낸 값, at 줄, nd } → 부품을 버려도 필터 · 스티커는 그대로예요
   - 필터에서 = 한 장 받아 한 장 내요 (js/stackmo.js single · 여러 번 나눠 그리기) · 부품 좌표 uv = 그림 가운데가 (0.5, 0.5) · 그림의 긴 쪽 = 0.6 (js/stackfx.js 칸 s 와 같은 자)
   - 시간 = 0 → 2초 되풀이 · 🛡 받은 부품은 clean 으로 (아는 노드 · 이어지는 칸 · 숫자만 · 셰이더 글은 여기 적힌 식만)
   노드 값 종류 : n float · p vec2 · v vec3 · c vec4 · b bool · s sampler2D(그림) · G 숫자면 다 (넣은 것 가운데 가장 큰 종류가 답)
   넣는 칸 : [이름표, 이름, 종류, 처음 값, 작은 값, 큰 값] · 처음 값이 없는 칸은 꼭 채워야 해요
   식 : $이름표 = 들어온 값 · uv = 지금 좌표 (왼쪽 아래 0,0 · 오른쪽 위 1,1) · time = 흐른 시간 (초) */
(function () {
'use strict';
const NX = (() => {
const D = {}, GR = [];
const n = (k, nm, v, lo, hi) => [k, nm, 'n', v, lo, hi], q9 = (k, nm, t) => [k, nm, t], lit9 = (k, nm, v, lo, hi) => [k, nm, 'G', v, lo, hi];
/* [한글 이름, 코드 이름, 답 종류, 칸들, 식, {main 감쌀 칸, df 처음부터 끼워 둘 카드}] */
const grp = (id, nm, o) => { GR.push([id, nm, Object.keys(o)]); Object.entries(o).forEach(([k, d]) => { D[k] = { g: id, nm: d[0], en: d[1], out: d[2], in: d[3], x: d[4], ...d[5] }; }); };
const V1 = q9('a', '값', 'G'), f1 = (nm, en) => [nm, en, 'G', [V1], `${en}($a)`], op = (nm, s) => [nm, s, 'G', [q9('a', '', 'G'), q9('b', '', 'G')], `($a${s}$b)`], cmp = (nm, s, t = 'n') => [nm, s, 'b', [q9('a', '', t), q9('b', '', t)], `($a${s}$b)`];
grp('fore', '앞의 모양', { sdf: ['앞의 모양', 'sdf', 'n', [q9('u', '좌표', 'p')], 'base9($u)', { main: 'u', df: { u: 'uv' } }] });   // 💠 모양 부품 : 앞에 쌓은 모양의 둘레까지 거리 (좌표를 바꿔 넣으면 휘고 되풀이돼요)
grp('var', '값', {
  num: ['실수', 'float', 'n', [], ''], uv: ['좌표', 'uv', 'p', [], 'uv'], x: ['uv.x', 'uv.x', 'n', [], 'uv.x'], y: ['uv.y', 'uv.y', 'n', [], 'uv.y'], t: ['시간', 'time', 'n', [], 'time'], tint: ['색', '색', 'c', [], ''], frag: ['점의 위치', 'gl_FragCoord.xy', 'p', [], '(uv*512.)'], reso: ['그림 크기', 'resolution', 'p', [], 'vec2(512.)'] });
grp('op', '계산', { add: op('더하기', '+'), sub: op('빼기', '-'), mul: op('곱하기', '*'), div: op('나누기', '/') });
grp('make', '묶기 · 꺼내기', {
  color: ['색 넣기', 'vec4', 'c', [['c', '색', 'K']], '$c', { df: { c: ['tint', '#ff5f93'] } }],
  vec2: ['숫자 2개 묶기', 'vec2', 'p', [n('x', 'x', 0, -1, 1), n('y', 'y', 0, -1, 1)], 'vec2($x,$y)'], vec3: ['숫자 3개 묶기', 'vec3', 'v', [n('x', '빨강', 1, 0, 1), n('y', '초록', .5, 0, 1), n('z', '파랑', .7, 0, 1)], 'vec3($x,$y,$z)'], vec4: ['숫자 4개 묶기', 'vec4', 'c', [n('r', '빨강', 1, 0, 1), n('g', '초록', .5, 0, 1), n('b', '파랑', .7, 0, 1), n('a', '불투명', 1, 0, 1)], 'vec4($r,$g,$b,$a)'],
  one3: ['같은 숫자 3개', 'vec3', 'v', [n('a', '숫자')], 'vec3($a)'], rgb1: ['색 3개 + 불투명', 'vec4', 'c', [q9('v', 'rgb', 'v'), n('a', '불투명', 1, 0, 1)], 'vec4($v,$a)'],
  sx: ['x 꺼내기', '.x', 'n', [q9('p', '묶음', 'Q')], '$p.x'], sy: ['y 꺼내기', '.y', 'n', [q9('p', '묶음', 'Q')], '$p.y'], sr: ['빨강 꺼내기', '.r', 'n', [q9('p', '색', 'W')], '$p.r'], sg: ['초록 꺼내기', '.g', 'n', [q9('p', '색', 'W')], '$p.g'], sb: ['파랑 꺼내기', '.b', 'n', [q9('p', '색', 'W')], '$p.b'], sa: ['불투명 꺼내기', '.a', 'n', [q9('p', '색', 'c')], '$p.a'], srgb: ['색 3개 꺼내기', '.rgb', 'v', [q9('p', '색', 'W')], '$p.rgb'] });
grp('trig', '각도 · 물결', {
  sin: f1('물결', 'sin'), cos: f1('물결', 'cos'), tan: f1('탄젠트', 'tan'), asin: f1('sin 거꾸로', 'asin'), acos: f1('cos 거꾸로', 'acos'), atan: ['방향', 'atan', 'n', [n('y', '세로', 0, -1, 1), n('x', '가로', 1, -1, 1)], 'atan($y,$x)'], radians: f1('도 → 라디안', 'radians'), degrees: f1('라디안 → 도', 'degrees') });
grp('fn', '숫자 바꾸기', {
  abs: f1('절댓값', 'abs'), sign: f1('부호', 'sign'), floor: f1('내림', 'floor'), ceil: f1('올림', 'ceil'), round: f1('반올림', 'round'), trunc: f1('소수 버리기', 'trunc'), fract: f1('소수만', 'fract'),
  mod: ['나머지', 'mod', 'G', [V1, lit9('b', '나눌 수', 1, .05, 4)], 'mod($a,$b)'], min: ['작은 쪽', 'min', 'G', [V1, lit9('b', '값 2', .5, -1, 1)], 'min($a,$b)'], max: ['큰 쪽', 'max', 'G', [V1, lit9('b', '값 2', .5, -1, 1)], 'max($a,$b)'], clamp: ['자르기', 'clamp', 'G', [V1, lit9('b', '최소', 0, -1, 1), lit9('c', '최대', 1, -1, 2)], 'clamp($a,$b,$c)'],
  mix: ['섞기', 'mix', 'G', [V1, q9('b', '값 2', 'G'), lit9('t', '얼마나', .5, 0, 1)], 'mix($a,$b,$t)'], step: ['계단', 'step', 'G', [lit9('b', '기준', .5, -1, 1), V1], 'step($b,$a)', { main: 'a' }], smoothstep: ['부드러운 계단', 'smoothstep', 'G', [lit9('b', '시작', 0, -1, 1), lit9('c', '끝', 1, -1, 1), V1], 'smoothstep($b,$c,$a)', { main: 'a' }],
  pow: ['거듭제곱', 'pow', 'G', [V1, lit9('b', '제곱', 2, .1, 8)], 'pow($a,$b)'], sqrt: f1('제곱근', 'sqrt'), inversesqrt: f1('1 ÷ 제곱근', 'inversesqrt'), exp: f1('지수', 'exp'), log: f1('로그', 'log'), exp2: f1('2의 거듭제곱', 'exp2'), log2: f1('2의 로그', 'log2') });
grp('geo', '길이 · 방향', {
  length: ['길이', 'length', 'n', [q9('a', '묶음', 'G')], 'length($a)'], distance: ['거리', 'distance', 'n', [q9('a', '묶음', 'G'), q9('b', '묶음 2', 'G')], 'distance($a,$b)'], dot: ['내적', 'dot', 'n', [q9('a', '묶음', 'G'), q9('b', '묶음 2', 'G')], 'dot($a,$b)'], cross: ['외적', 'cross', 'v', [q9('a', '묶음', 'v'), q9('b', '묶음 2', 'v')], 'cross($a,$b)'], normalize: ['길이 1로', 'normalize', 'G', [q9('a', '묶음', 'G')], 'normalize($a)'], reflect: ['튕기기', 'reflect', 'G', [q9('a', '묶음', 'G'), q9('b', '벽 방향', 'G')], 'reflect($a,$b)'],
  dFdx: f1('옆 점과 차이', 'dFdx'), dFdy: f1('위 점과 차이', 'dFdy'), fwidth: f1('이웃과 차이', 'fwidth') });
grp('ctl', '비교 · 조건 · 되풀이', {
  lt: cmp('작다', '<'), gt: cmp('크다', '>'), le: cmp('작거나 같다', '<='), ge: cmp('크거나 같다', '>='), eq: cmp('같다', '=='), ne: cmp('다르다', '!='), and: cmp('그리고', '&&', 'b'), or: cmp('또는', '||', 'b'), not: ['아니다', '!', 'b', [q9('a', '조건', 'b')], '(!$a)'], tof: ['조건 → 0 · 1', 'float', 'n', [q9('a', '조건', 'b')], 'float($a)'],
  sel: ['조건이 맞으면', '? :', 'G', [q9('q', '조건', 'b'), q9('a', '맞으면', 'G'), q9('b', '아니면', 'G')], '($q?$a:$b)', { main: 'a' }], loop: ['되풀이', 'for', 'G', [n('n', '횟수', 8, 1, 64), lit9('z', '처음 값', 0, -1, 1), q9('a', '매번', 'G'), ['q', '그만둘 때', 'b', null, null, null, 1]], '', { main: 'a' }], i: ['몇 번째', 'i', 'n', [], 'i'], acc: ['지금까지', 's', 'G', [], ''] });
grp('pic', '그림', { img: ['그림', 'img', 's', [], ''], under: ['아래 층', 'under', 's', [], ''], pic: ['내 그림', 'pic', 's', [], ''], txt: ['글자', 'txt', 's', [], ''], dist: ['둘레 거리', 'dist', 's', [], ''], texture: ['그림에서 색 꺼내기', 'texture', 'c', [q9('g', '그림', 's'), q9('u', '좌표', 'p')], 'T$g($u)', { main: 'u', df: { g: 'img', u: 'uv' } }], buffer: ['먼저 그려 두기', 'buffer', 's', [q9('c', '색', 'c')], ''] });
grp('end', '화면', { ret: ['결과', 'return', 'G', [q9('c', '결과', 'G')], '$c'], out: ['화면', 'fragColor', 'c', [q9('c', '색', 'c')], '$c'], shp: ['모양', 'shape', 'c', [q9('c', '둘레까지 거리', 'n')], 'shp9($c)'] });
/* 함수 속의 넣는 칸 : 밖에 남긴 줄이 들어오는 곳. v = { k 어느 줄, t 종류, f 좌표와 상관없는 값인가 (미리보기용) } */
D.arg = { g: 'var', nm: '넣는 칸', en: 'arg', out: 'G', in: [], x: '' };
/* 계산 빈칸 : 계산 카드만 뺀 곳 (끝 숫자 = 계산 순서) */
for (let q = 0; q < 6; q++) D['gp' + q] = { g: 'op', nm: '계산 빈칸', en: '□', out: 'G', in: [q9('a', '', 'G'), q9('b', '', 'G')], x: '' };
const INL = { my: 1, fore: 1, var: 1, op: 1, make: 1, trig: 1, fn: 1, geo: 1, ctl: 1, pic: 1 }, TY = { n: 'float', p: 'vec2', v: 'vec3', c: 'vec4', s: 'sampler2D', b: 'bool' }, RK = 'npvc';
/* 칸이 받는 종류 : G 아무 수 · Q 묶음 (2~4개) · W 색 (3~4개) · K 색이나 숫자 하나 (vec4(0.5) = 네 칸이 모두 0.5) */
const takes = (slot, t) => slot === 'G' ? RK.includes(t) : slot === 'Q' ? 'pvc'.includes(t) : slot === 'W' ? 'vc'.includes(t) : slot === 'K' ? 'nc'.includes(t) : slot === t;
const link = (P, id, k) => P.ls.find(l => l.b === id && l.p === k), node = (P, id) => P.ns.find(m => m.id === id);
/* 답의 종류 : G 는 넣은 것 가운데 가장 큰 종류 */
function big(P, id, M = new Map(), but) { const m = node(P, id); if (m.t === 'loop' && !but) return loopTy(P, m, M); let r = 'n'; D[m.t].in.forEach(i => { if (i[2] !== 'G' || i[0] === but) return; const l = link(P, id, i[0]), t = l && ty(P, l.a, M); if (t && RK.indexOf(t) > RK.indexOf(r)) r = t; }); return r; }
/* s 카드가 속한 for : 그 for 의 '매번' 안에 있는 것 (안쪽 for 의 것은 빼고) */
const inLoop = (P, id, to, S = new Set()) => { if (id === to) return true; if (S.has(id)) return false; S.add(id); const lp = node(P, id).t === 'loop'; return P.ls.some(l => l.b === id && !(lp && 'aq'.includes(l.p)) && inLoop(P, l.a, to, S)); };
const loopOf = (P, id) => P.ns.find(m => m.t === 'loop' && ['a', 'q'].some(k => { const l = link(P, m.id, k); return l && inLoop(P, l.a, id); }));
/* for 의 종류 : 처음 값이 카드면 그 종류, 숫자면 매번 나오는 것 가운데 큰 종류 */
function loopTy(P, m, M = new Map()) { const z = link(P, m.id, 'z'), a = link(P, m.id, 'a'), t = z ? ty(P, z.a, M) : 'n'; if (t !== 'n' || !a) return t; const M2 = new Map(M); P.ns.forEach(q => { if (q.t === 'acc' && loopOf(P, q.id) === m) M2.set(q.id, 'n'); }); return ty(P, a.a, M2); }
function ty(P, id, M = new Map()) { const t9 = node(P, id).t; if (!M.has(id) && t9 === 'arg') M.set(id, node(P, id).v.t); if (!M.has(id) && t9 === 'loop') M.set(id, loopTy(P, node(P, id), M)); if (!M.has(id) && t9 === 'acc') { const L = loopOf(P, id); M.set(id, L ? loopTy(P, L, M) : 'n'); } if (!M.has(id)) { const o = D[node(P, id).t].out; M.set(id, o === 'G' ? big(P, id, M) : o); } return M.get(id); }
/* 빈칸도 없고 종류도 다 맞나 : '' 괜찮음 · 'e' 빈칸이 있음 · 't' 종류가 안 맞음 */
function why(P, id, M = new Map()) { if (M.has(id)) return M.get(id); const m = node(P, id), d = D[m.t], R = big(P, id); let r = m.t.slice(0, 2) === 'gp' || d.my && bad9(d.my) ? 'e' : ''; d.in.forEach(i => { const l = link(P, id, i[0]); if (!l) { if (i[3] == null && !i[6]) r = r || 'e'; return; } const t = ty(P, l.a); r = r || why(P, l.a, M) || (!takes(i[2], t) || i[2] === 'G' && t !== 'n' && t !== R ? 't' : ''); }); if (!r && d.g === 'end' && loose(P, id)) r = 'i'; M.set(id, r); return r; }
/* for 바깥에서 i 나 s 를 쓰나 */
const loose = (P, id, S = new Set()) => { if (S.has(id)) return false; S.add(id); const t = node(P, id).t; return t === 'i' || t === 'acc' || P.ls.some(l => l.b === id && !(t === 'loop' && 'aq'.includes(l.p)) && loose(P, l.a, S)); };
/* 함수 안에 float 과 vec 이 섞이면 vec2(…) 로 감싸야 하는 칸 (계산은 섞어도 됨) */
const cast = (P, id, k) => { const m = node(P, id), d = D[m.t], i = d.in.find(q => q[0] === k); if (d.g === 'op' || i[2] !== 'G' || d.en === 'length') return null; const R = big(P, id), l = link(P, id, k); return R !== 'n' && (l ? ty(P, l.a) : 'n') === 'n' ? TY[R] : null; };
/* ── 내 함수 : f = { id, nm 이름, P 속 }. 속은 보통 부품과 같고 끝이 '결과'. 넣는 칸 = 속에서 쓴 uv · img · 밖에 꺼낸 숫자 ── */
const MY = new Map(), bad9 = id => !MY.has(id) || !!why(MY.get(id).P, out9(MY.get(id).P).id);
const reach = (P, id, S = new Set()) => { if (!S.has(id)) { S.add(id); P.ls.forEach(l => { if (l.b === id) reach(P, l.a, S); }); } return S; };
function reg(f) { const P = f.P, r = out9(P), S = reach(P, r.id), T = [...S].map(i => node(P, i).t), ins = []; if (T.some(t => t === 'uv' || t === 'x' || t === 'y')) ins.push(q9('uv', '좌표', 'p')); if (T.includes('img')) ins.push(q9('img', '그림', 's')); [...S].map(i => node(P, i)).forEach(m => { if (m.t === 'arg' && !ins.some(z => z[0] === 'a' + m.v.k)) ins.push(q9('a' + m.v.k, 'p' + (ins.filter(z => z[0][0] === 'a').length + 1), m.v.t)); });
  P.pn.forEach(q => { const [i, k] = q.k.split(':'), m = node(P, +i); if (!m || !S.has(+i)) return; const d = D[m.t].in.find(z => z[0] === k); if (m.t !== 'num' && !d) return; ins.push(m.t === 'num' ? n('k' + i + '_val', q.nm, m.v.val, m.lo, m.hi) : n('k' + i + '_' + k, q.nm, m.v[k] == null ? d[3] : m.v[k], d[4], d[5])); });
  MY.set(f.id, f); D['my' + f.id] = { g: 'my', nm: f.nm, en: f.nm, out: ty(P, r.id), in: ins, x: '', my: String(f.id), main: (ins[0] || [])[0], df: { uv: 'uv', img: 'img' } }; }
/* 이 함수 속에서 저 함수를 쓰나 */
const uses = (id, to) => id === to || MY.has(id) && MY.get(id).P.ns.some(m => D[m.t] && D[m.t].my && uses(D[m.t].my, to));
/* 그리기 전에 내 함수를 속으로 펼침 (답 노드 번호는 그대로라 들여다보기도 그대로) */
function expand(P) { if (!P.ns.some(m => D[m.t].my)) return P; P = { ...P, ns: P.ns.slice(), ls: P.ls.slice() }; let c = Math.max(100000, ...P.ns.map(m => m.id)) + 1;
  for (let g = 0; g < 400; g++) { const m = P.ns.find(q => D[q.t].my); if (!m) break; const F = MY.get(D[m.t].my).P, r = out9(F), S = reach(F, r.id), top = link(F, r.id, 'c'), G = new Map(), A = k => link(P, m.id, k), def = k => (D[m.t].in.find(z => z[0] === k) || [])[3], pin = new Set(F.pn.map(q => q.k)), val = k => ({ get: () => m.v[k] == null ? def(k) : m.v[k], enumerable: true });
    P.ns = P.ns.filter(q => q !== m); const add = [], arg = (k, l) => { const a = A(k); if (a) add.push({ ...l, a: a.a }); };
    F.ns.forEach(q => { if (!S.has(q.id) || q.id === r.id || q.t === 'uv' || q.t === 'img' || q.t === 'arg') return; if (q.t === 'num' && pin.has(q.id + ':val') && A('k' + q.id + '_val')) return; const id = top && top.a === q.id ? m.id : c++, w = { ...q, id, x9: 1 }; G.set(q.id, id);
      if (q.t === 'x' || q.t === 'y') { w.t = 's' + q.t; arg('uv', { b: id, p: 'p' }); } else { const P9 = {}; D[q.t].in.concat([['val']]).forEach(z => { if (pin.has(q.id + ':' + z[0])) { const k = 'k' + q.id + '_' + z[0]; if (z[0] !== 'val' && A(k)) arg(k, { b: id, p: z[0] }); else P9[z[0]] = val(k); } }); if (Object.keys(P9).length) w.v = Object.create(q.v, P9); } P.ns.push(w); });
    F.ls.forEach(l => { if (l.b === r.id || !G.has(l.b)) return; const s = node(F, l.a), t = { b: G.get(l.b), p: l.p, o: 0 }; if (s.t === 'uv' || s.t === 'img') arg(s.t, t); else if (s.t === 'arg') arg('a' + s.v.k, t); else if (!G.has(l.a)) arg('k' + l.a + '_val', t); else add.push({ ...t, a: G.get(l.a) }); });
    if (top && !G.has(top.a)) { const s = node(F, top.a), a = A(s.t === 'num' ? 'k' + s.id + '_val' : s.t === 'arg' ? 'a' + s.v.k : s.t); P.ls.forEach((l, i) => { if (l.a === m.id && a) P.ls[i] = { ...l, a: a.a }; }); }
    P.ls = P.ls.filter(l => l.b !== m.id).concat(add); } return P; }
const HEAD = `#version 300 es
precision highp float;uniform sampler2D img,dist,ex0,ex1,ex2,ex3,ex4,buf0,buf1,buf2,buf3,buf4,buf5,buf6,buf7;uniform vec4 N[200],IM,PM;uniform float time,Z,LB;uniform vec2 QS,O9,R2;uniform int S,K,UN;out vec4 o;float i;
/* 그림 읽기 (u = 부품 좌표 0 ~ 1) : IM 내 그림이 놓인 자리 · PM 지금 그리는 판이 덮는 자리 (먼저 그려 둔 그림 · 아래 층) · UN 아래 층이 든 칸 */
vec4 Timg(vec2 u){u=(u-IM.xy)*IM.zw;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)return vec4(0);return textureLod(img,u,LB);}
vec4 Tdist(vec2 u){return textureLod(dist,u,0.);}vec2 pm(vec2 u){return (u-PM.xy)*PM.zw;}vec2 xm(int k,vec2 u){return k==UN?pm(u):u;}
vec4 Tex0(vec2 u){return textureLod(ex0,xm(0,u),0.);}vec4 Tex1(vec2 u){return textureLod(ex1,xm(1,u),0.);}vec4 Tex2(vec2 u){return textureLod(ex2,xm(2,u),0.);}vec4 Tex3(vec2 u){return textureLod(ex3,xm(3,u),0.);}vec4 Tex4(vec2 u){return textureLod(ex4,xm(4,u),0.);}
vec4 Tbuf0(vec2 u){return textureLod(buf0,pm(u),0.);}vec4 Tbuf1(vec2 u){return textureLod(buf1,pm(u),0.);}vec4 Tbuf2(vec2 u){return textureLod(buf2,pm(u),0.);}vec4 Tbuf3(vec2 u){return textureLod(buf3,pm(u),0.);}vec4 Tbuf4(vec2 u){return textureLod(buf4,pm(u),0.);}vec4 Tbuf5(vec2 u){return textureLod(buf5,pm(u),0.);}vec4 Tbuf6(vec2 u){return textureLod(buf6,pm(u),0.);}vec4 Tbuf7(vec2 u){return textureLod(buf7,pm(u),0.);}
/*B*/float base9(vec2 u){vec2 q=(u-.5)*1.9643;q=vec2(abs(q.x),q.y+.52);if(q.y+q.x>1.)return(length(q-vec2(.25,.75))-.35355)/1.9643;float m=.5*max(q.x+q.y,0.);return min(length(q-vec2(0,1)),length(q-vec2(m)))*sign(q.x-q.y)/1.9643;}/*B*/
vec2 at9(){return PM.xy+(gl_FragCoord.xy-O9)/(R2*PM.zw);}
/* 모양 만들기의 끝 카드 : 0 보다 작은 곳 = 모양 안 · 바깥 옅은 줄 = 같은 거리 (S 99 = 줄 없이) */
vec4 shp9(float d){float w=max(fwidth(d),1e-5),a=clamp(.5-d/w,0.,1.),l=S==99?0.:clamp(1.2-abs(fract(d*10.+.5)-.5)/(w*10.),0.,1.)*.4*(1.-a)*step(w,.04);return vec4(1.,.561,.722,1.)*a+vec4(.9,.48,.63,1.)*l;}
vec4 fin(vec4 c){c=clamp(c,0.,1.);return vec4(min(c.rgb,vec3(c.a)),c.a);}
/* 슬라이더로 훑을 때: 이미 지나간 좌표인가 (QS = 무엇으로 훑나 1 y · 2 x, 어디까지) */
bool rg(vec2 u){return QS.x<.5||(QS.x<1.5?u.y<=QS.y:u.x<=QS.y);}
/* 좌표마다의 숫자를 길이로: s = 자(축)를 따라 간 곳, w = 축에서 벗어난 만큼, v = 거기서의 숫자, dv = 기울기 */
vec4 bar(float s,float w,float v,float dv,float q,float vq){float px=2./Z;vec3 c=vec3(1.,.985,.96);float gl=1.-smoothstep(px,px*2.,abs(fract(w*4.+.5)-.5)/4.);c=mix(c,vec3(.93,.88,.90),gl*.6);bool on=v>0.?w>0.&&w<v:w<0.&&w>v,ps=q<-5.||s<=q;vec3 k=v>0.?vec3(.98,.55,.70):vec3(.68,.62,.93);if(on){float f=abs(fract(s*8.+.5)-.5)/8.;c=mix(c,k,ps?mix(.38,.95,1.-smoothstep(px*1.2,px*2.4,f)):.12);}
float ax=max(1.-smoothstep(px*1.2,px*2.2,abs(w)),s>.84&&abs(w)<(.99-s)*.62?1.:0.);c=mix(c,vec3(.42,.30,.36),ax);float d=abs(w-v)/sqrt(1.+dv*dv);c=mix(c,vec3(.80,.18,.42),(1.-smoothstep(px*2.,px*3.4,d))*(ps?1.:.25));
if(q>-5.){float a=vq,m=abs(s-q);if((a>0.?w>0.&&w<a:w<0.&&w>a)&&m<px*4.)c=vec3(.80,.18,.42);float r=length(vec2(w-clamp(a,-.92,.92),s-q));c=r<.075?vec3(.84,.20,.43):r<.105?vec3(1):c;}return vec4(c,1.);}
/* 모든 좌표가 같은 숫자일 때: 가로 눈금 위의 점 하나 */
vec4 gauge(vec2 p,float v){float px=2./Z,y=p.y;vec3 c=vec3(1.,.985,.96),k=v>0.?vec3(.98,.55,.70):vec3(.68,.62,.93);float a=clamp(v,-1.,1.)*.8;if(abs(y)<.13&&(a>0.?p.x>0.&&p.x<a:p.x<0.&&p.x>a))c=k;if(abs(y)<px*1.6&&abs(p.x)<.84)c=vec3(.42,.30,.36);float t=abs(fract(p.x/.4+.5)-.5)*.4;if(abs(p.x)<.82&&t<px*1.3&&abs(y)<(abs(p.x)<.1?.24:.12))c=vec3(.42,.30,.36);float r=length(vec2(p.x-a,y));c=r<.12?vec3(.84,.20,.43):r<.16?vec3(1):c;return vec4(c,1.);}
/* 숫자 그림: 크림(0) → 분홍(1), 0보다 작으면 연보라. 선 = 같은 숫자인 좌표끼리 이은 줄 (0.25 마다, 0 은 굵게) */
vec4 lv(float v){float w=fwidth(v),a=pow(min(abs(v),1.),.6);vec3 c=mix(vec3(1.,.977,.945),v<0.?vec3(.80,.75,.97):vec3(.99,.60,.73),a);if(w>1e-5){float n=abs(fract(v*4.+.5)-.5)/4./w,m=abs(fract(v+.5)-.5)/w,z=abs(v)/w,k=max((1.-smoothstep(.5,1.3,n))*smoothstep(4.,9.,.25/w)*.55,(1.-smoothstep(.6,1.4,m))*smoothstep(2.,6.,1./w)*.6);k=max(k,(1.-smoothstep(1.,1.9,z))*smoothstep(2.,6.,1./w)*.85);c=mix(c,vec3(.80,.22,.44),k*(1.-smoothstep(.05,.1,w)));}return vec4(c,1.);}
vec4 gd(vec4 c,vec2 v){vec2 w=max(fwidth(v),vec2(1e-4)),g=abs(fract(v*4.+.5)-.5)/4.;float a=max(1.-smoothstep(.6,1.4,g.x/w.x),1.-smoothstep(.6,1.4,g.y/w.y))*.42,m=max(1.-smoothstep(1.2,2.2,abs(v.x)/w.x),1.-smoothstep(1.2,2.2,abs(v.y)/w.y))*.95;vec2 e=1.-abs(v);float in1=step(-.004,min(e.x,e.y));a=max(a,m)*in1*(1.-smoothstep(.2,.5,max(w.x,w.y)*4.));return vec4(mix(c.rgb,vec3(.16,.45,.8),a),max(c.a,a));}
/* 그림 좌표의 모눈이 함께 움직인 모습 (바깥은 비워요) */
vec4 sh(vec2 v){v=v*2.-1.;vec2 q=1.-abs(v);if(min(q.x,q.y)<0.)return vec4(0);if(K==-4)return vec4(.80,.90,1.,1.)*.85;vec4 o=gd(vec4(.16,.45,.8,0),v);o.a=min(1.,o.a*1.5)*.85;o.rgb*=o.a;return o;}
`;
/* 그림 카드가 가리키는 그림 : 화면이 { key(노드) 이름표, cv(이름표) 캔버스 } 를 알려 줌 */
const isPic = t => t === 'under' || t === 'pic' || t === 'txt', src = { key: m => m.t, cv: () => null };
/* 부품 하나 → 셰이더 함수들 · ctx = {s 글, v 값 읽는 법, ps 먼저 그릴 그림} */
function comp(ctx, P, pre, img) {
  const F = new Map(), lit = f => { if (ctx.lit) return ctx.lit(f()); const i = ctx.v.length; ctx.v.push(f); return `N[${i >> 2}].${'xyzw'[i & 3]}`; }, vk = new Map();
  const num = (m, k, d) => { const q = m.id + k; if (!vk.has(q)) vk.set(q, lit(() => { const v = m.v[k]; return v == null ? d : v; })); return vk.get(q); };
  const hex = (m, k, d) => { const q = m.id + k; if (!vk.has(q)) { const g = i => () => parseInt((m.v[k] || d).slice(1 + i * 2, 3 + i * 2), 16) / 255; vk.set(q, `vec4(${lit(g(0))},${lit(g(1))},${lit(g(2))},1.)`); } return vk.get(q); };
  const smp = m => m.t === 'img' ? img : m.t === 'dist' ? 'dist' : isPic(m.t) ? ex9(m) : buf9(m);
  /* 그림 카드 : 같은 그림은 한 자리만 (한 번에 5장까지) */
  const ex9 = m => { const k = src.key(m); let i = ctx.im.indexOf(k); if (i < 0) { if (ctx.im.length > 4) return img; i = ctx.im.push(k) - 1; } return 'ex' + i; };
  /* 그림 칸에 넣은 색 : 한 번 먼저 그려 두고 그 그림을 읽음 */
  const buf9 = m => { const key = 'b' + m.id; if (F.has(key)) return F.get(key); const f = fn(node(P, link(P, m.id, 'c').a)), nm = pass(ctx, f); F.set(key, nm); return nm; };
  P.ns.forEach(q => { if (q.t === 'loop') { const t = TY[ty(P, q.id)]; ctx.s.push(`${t} ${pre}s${q.id}=${t}(0.);`); } });
  /* for : 처음 값 s 에서 시작해 i 를 바꿔 가며 s 를 매번 새로 셈. 그만둘 때가 맞으면 멈춤 */
  const loop9 = q => { const key = 'l' + q.id; if (F.has(key)) return F.get(key); const nm = pre + key, t = TY[ty(P, q.id)], G = `${pre}s${q.id}`, n9 = link(P, q.id, 'a').a, b = link(P, q.id, 'q'); F.set(key, nm); const f = fn(node(P, n9)), g = b && fn(node(P, b.a)), up = ty(P, n9) === 'n' && t !== 'float' ? t : '';
    ctx.s.push(`${t} ${nm}(vec2 uv,float n,${t} z){float k0=i;${t} s0=${G};${G}=z;for(float k=0.;k<n;k++){if(k>255.)break;i=k;${g ? `if(${g}(uv))break;` : ''}${G}=${up}(${f}(uv));}i=k0;${t} r=${G};${G}=s0;return r;}`); return nm; };
  const fn = m => { const key = m.id; if (F.has(key)) return F.get(key); const nm = `${pre}f${key}`; F.set(key, nm); const L = new Map(), loc = [];
    const val = q => { if (D[q.t].out === 's') return smp(q); if (!L.has(q.id)) { const d = D[q.t], A = {}; d.in.forEach(i => { if (q.t === 'loop' && 'aq'.includes(i[0]) || i[6]) return; const l = link(P, q.id, i[0]), c = cast(P, q.id, i[0]), e = l ? val(node(P, l.a))  : num(q, i[0], i[3]); A[i[0]] = c ? `${c}(${e})` : e; });
        const e = q.t === 'num' ? num(q, 'val', 0) : q.t === 'tint' ? hex(q, 'c', '#ff5f93') : q.t === 'color' ? `vec4(${A.c})` : q.t === 'loop' ? `${loop9(q)}(uv,${A.n},${A.z})` : q.t === 'arg' ? { n: '.5', p: q.v.f ? 'vec2(.5)' : 'uv', v: 'vec3(uv,.5)', c: `T${img}(uv)` }[q.v.t] : q.t === 'acc' ? (L9 => L9 ? pre + 's' + L9.id : '0.')(loopOf(P, q.id)) : d.x.replace(/\$(\w+)/g, (_, k) => A[k]), v = 'v' + q.id; loc.push(`${TY[ty(P, q.id)]} ${v}=${e};`); L.set(q.id, v); } return L.get(q.id); };
    const r = val(m); ctx.s.push(`${TY[ty(P, m.id)]} ${nm}(vec2 uv){${loc.join('')}return ${r};}`); return nm; };
  return { fn };
}
const pass = (ctx, f) => { const k = ctx.ps.length; ctx.ps.push(HEAD + ctx.s.join('\n') + `\nvoid main(){o=fin(${f}(at9()));}`); return 'buf' + k; };
const fresh = () => ({ s: [], v: [], ps: [], im: [] }), pack = (c, main) => ({ src: HEAD + c.s.join('\n') + `\nvoid main(){vec2 uv=at9();o=vec4(0);${main}}`, v: c.v, ps: c.ps, im: c.im });
const out9 = P => P.ns.find(m => D[m.t].g === 'end');
/* 부품을 차례로 쌓은 결과 : 앞 부품의 결과가 다음 부품의 img */
function chain(parts) { const c = fresh(); let img = 'img', f = ''; parts.filter(P => !why(P, out9(P).id)).map(expand).forEach((P, i) => { if (f) img = pass(c, f); f = comp(c, P, 'q' + i, img).fn(out9(P)); }); return pack(c, f ? `o=fin(${f}(uv));` : 'o=Timg(uv);'); }
/* 부품 하나의 결과 그림과, 그 그림이 붙은 좌표(q = 노드 번호) */
function step(P, q) { if (why(P, out9(P).id)) return null; P = expand(P); const c = fresh(), g = comp(c, P, 'q', 'img'), f = g.fn(out9(P)), h = q && g.fn(node(P, q)); return pack(c, `${h ? `if(K<-2){vec2 v=${h}(uv);o=sh(rg(uv)?v:uv);}else ` : ''}o=rg(uv)?fin(${f}(uv)):Timg(uv);`); }
/* 조각마다 들여다보기 : S = 조각 */
/* 모양 = 끝 카드에 들어온 거리를 색 칸 셋에 나눠 담아 그려요 (−2 ~ 2) → js 가 읽어 숫자로 */
function dist9(P) { const e = out9(P); if (why(P, e.id)) return null; P = expand(P); const c = fresh(), g = comp(c, P, 'q', 'img'), f = g.fn(node(P, link(P, out9(P).id, 'c').a)); return pack(c, `float d=clamp((${f}(uv)+2.)/4.,0.,.999999);vec3 e=fract(d*vec3(1.,255.,65025.));o=vec4(e.x-e.y/255.,e.y-e.z/255.,e.z,1.);`); }
/* 앞의 모양을 재 둔 판 (img 자리 · BR = 판의 반쪽) 에서 읽는 것으로 */
const onGrid = g => g && Object.assign(g, { src: g.src.replace(/\/\*B\*\/[^]*?\/\*B\*\//, 'uniform float BR;float base9(vec2 u){vec2 q=(u-.5)/(2.*BR)+.5,c=clamp(q,0.,1.);return texture(img,c).r+length(q-c)*2.*BR;}') });
/* 셰이더 글로 (💠 모양 엔진 js/glshape.js 에 끼워요) : nd 확인한 P · pre 이름 앞머리 · u(숫자) → 그쪽의 값 칸 · base 앞 모양 함수 이름 · t 초 → { src, fn } */
function embed(P, pre, u, base, t) { P = expand(P); const c = fresh(); c.lit = u; const f = comp(c, P, pre, 'img').fn(node(P, link(P, out9(P).id, 'c').a)); let s = c.s.join('\n'); if (/\btime\b/.test(s)) s = s.replace(/\btime\b/g, u(t)); return { src: `float ${pre}I;\n` + s.replace(/\bi\b/g, pre + 'I').replace(/\bbase9\b/g, base || 'base9') + '\n', fn: f }; }
function peek(P) { const ok = new Set(P.ns.map(q => q.id).filter(i => !why(P, i))); P = expand(P); const c = fresh(), g = comp(c, P, 'q', 'img'), L = [], m = [], M = new Map(); P.ns.forEach(q => { if (q.t === 'loop' && ok.has(q.id)) g.fn(q); }); P.ns.forEach(q => { if (!ok.has(q.id)) return; const t = D[q.t].out === 's' ? 's' : ty(P, q.id); if (t === 's' || why(P, q.id, M) || q.t === 'acc' && !loopOf(P, q.id)) return; const f = t === 'b' ? `float(${g.fn(q)}` : g.fn(q), k = L.length, E = t === 'b' ? ')' : ''; L.push(q.id);
  m.push(`if(S==${k}){${t === 'n' || t === 'b' ? `if(K==1||K==2){vec2 p=uv*2.-1.;float s=K==1?p.y:p.x,w=K==1?p.x:p.y,q=(K==1?QS.x>.5&&QS.x<1.5:QS.x>1.5&&QS.x<2.5)?QS.y:-9.,a=s*.5+.5;float v=K==1?${f}(vec2(.5,a))${E}:${f}(vec2(a,.5))${E},v2=K==1?${f}(vec2(.5,a+.005))${E}:${f}(vec2(a+.005,.5))${E},vq=K==1?${f}(vec2(.5,q))${E}:${f}(vec2(q,.5))${E};o=bar(s,w,v,(v2-v)/.01,q*2.-1.,vq);}else if(K==3)o=gauge(uv*2.-1.,${f}(vec2(.5))${E});else{o=lv(${f}(uv)${E});if(!rg(uv))o.rgb=mix(o.rgb,vec3(1.,.985,.96),.75);}` : t === 'p' ? `vec2 v=${f}(uv);o=sh(rg(uv)?v:uv);` : t === 'v' ? `o=rg(uv)?fin(vec4(${f}(uv),1.)):Timg(uv);` : `o=rg(uv)?fin(${f}(uv)):Timg(uv);`}}`); }); return Object.assign(pack(c, m.join('else ')), { L }); }
/* 둘레 거리 : 점마다 그림 테두리까지 거리 (안쪽 − · 바깥 + · 그림 한 변 = 1). 앱의 js/envfxmore.js field 와 같은 셈 */
function field(im) { const n = 300, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d', { willReadFrequently: true }); x.translate(0, n); x.scale(1, -1); x.drawImage(im, 0, 0, n, n); const D0 = x.getImageData(0, 0, n, n).data, A = new Float32Array(n * n); for (let i = 0; i < n * n; i++) A[i] = D0[i * 4 + 3] / 255;
  const edt = ins => { const f = new Float32Array(n * n), g = new Float32Array(n), v = new Int32Array(n), z = new Float32Array(n + 1); for (let i = 0; i < n * n; i++) { const a = ins ? A[i] : 1 - A[i]; f[i] = a > .5 ? (a >= 1 ? 0 : Math.max(0, .5 - (a - .5)) ** 2) : 1e6; }
    const one = (o, s) => { for (let q = 0; q < n; q++) g[q] = f[o + q * s]; let k = 0; v[0] = 0; z[0] = -1e9; z[1] = 1e9; for (let q = 1; q < n; q++) { let t; do { const r = v[k]; t = (g[q] + q * q - g[r] - r * r) / (2 * q - 2 * r); } while (t <= z[k] && --k > -1); k++; v[k] = q; z[k] = t; z[k + 1] = 1e9; } k = 0; for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; f[o + q * s] = (q - v[k]) ** 2 + g[v[k]]; } };
    for (let i = 0; i < n; i++) one(i, n); for (let i = 0; i < n; i++) one(i * n, 1); return f; }, a = edt(true), b = edt(false); let s = new Float32Array(n * n); for (let i = 0; i < n * n; i++) s[i] = (Math.sqrt(a[i]) - Math.sqrt(b[i])) / n;
  for (let p = 0; p < 3; p++) for (const [st, ot] of [[1, n], [n, 1]]) { const t = new Float32Array(n * n), at = (j, k) => s[j * ot + Math.max(0, Math.min(n - 1, k)) * st]; for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) t[j * ot + k * st] = (at(j, k - 1) + at(j, k) + at(j, k + 1)) / 3; s = t; } return s; }
/* ───── 그리는 판 (만들기 창 하나 · 앱에서 쓰는 것 하나) ───── */
function board() {
let gl, gc, bt, dt, un = null; const PG = new Map();
const VI = [0, 0, 1, 1]; let IM = VI, PM = VI, LB = 0;
function open(w, h) { gc = document.createElement('canvas'); gc.width = w; gc.height = h; gl = gc.getContext('webgl2', { premultipliedAlpha: true, preserveDrawingBuffer: true }); if (!gl) return false; gl.enable(gl.SCISSOR_TEST);
  const u = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, u); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); return true; }
const tex = (u, f, m) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t); [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, m || f], [gl.TEXTURE_MAG_FILTER, f]].forEach(q => gl.texParameteri(gl.TEXTURE_2D, q[0], q[1])); return t; };
const up = c => { gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); };
const upD = f => gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, 300, 300, 0, gl.RED, gl.FLOAT, f);
/* 만들기 창 : 내 그림 = 부품 좌표를 꽉 채운 네모 한 장 (c) */
function init(c) { if (!gl && !open(1024, 800)) return false; if (bt) gl.deleteTexture(bt); if (dt) gl.deleteTexture(dt); bt = tex(0, gl.LINEAR); up(c); dt = tex(1, gl.LINEAR); upD(field(c)); return true; }
function prog(src) { if (PG.has(src)) return PG.get(src); let p = null; try { const mk = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; }; p = gl.createProgram(); gl.attachShader(p, mk(gl.VERTEX_SHADER, '#version 300 es\nlayout(location=0) in vec2 a;void main(){gl_Position=vec4(a,0,1);}')); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, src)); gl.linkProgram(p); p.u = {}; ['img', 'dist', 'ex0', 'ex1', 'ex2', 'ex3', 'ex4', 'N', 'time', 'Z', 'IM', 'PM', 'LB', 'R2', 'UN', 'QS', 'O9', 'S', 'K', 'buf0', 'buf1', 'buf2', 'buf3', 'buf4', 'buf5', 'buf6', 'buf7', 'BR'].forEach(k => { p.u[k] = gl.getUniformLocation(p, k); }); } catch (e) { console.warn('🧩 부품 셰이더', e.message); p = null; } PG.set(src, p); if (PG.size > 120) PG.delete(PG.keys().next().value); return p; }
const V = new Float32Array(800);
const FB = new Map(), EX = new Map();
/* 그림 카드의 텍스처 (한 번만 올림) */
function pict(k) { if (k === 'under' && un) return un.t; if (!EX.has(k)) { const c = src.cv(k); if (!c) return null; const t = tex(2, gl.LINEAR); up(c); EX.set(k, t); if (EX.size > 24) { const o = EX.keys().next().value; gl.deleteTexture(EX.get(o)); EX.delete(o); } } return EX.get(k); }
function buf(z, k, h = z) { const key = z + 'x' + h; if (!FB.has(key)) { if (FB.size > 5) { const o = FB.keys().next().value; FB.get(o).forEach(b => { gl.deleteTexture(b.t); gl.deleteFramebuffer(b.f); }); FB.delete(o); } FB.set(key, []); } const L = FB.get(key); while (L.length <= k) { const t = gl.createTexture(), f = gl.createFramebuffer(); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, z, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(q => gl.texParameteri(gl.TEXTURE_2D, q[0], q[1])); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null); L.push({ t, f }); } return L[k]; }
/* 값 넣고 그릴 준비 · z = 먼저 그려 둘 그림 크기 */
function use(g, t, z = 256, h = z) { V.fill(0); g.v.slice(0, 800).forEach((f, i) => { V[i] = f(); }); [[0, bt], [1, dt], ...g.im.map((k, i) => [11 + i, pict(k)])].forEach(q => { gl.activeTexture(gl.TEXTURE0 + q[0]); gl.bindTexture(gl.TEXTURE_2D, q[1]); });
  const set = (src, n) => { const p = prog(src); if (!p) return null; gl.useProgram(p); gl.uniform1i(p.u.img, 0); gl.uniform1i(p.u.dist, 1); for (let i = 0; i < 5; i++) gl.uniform1i(p.u['ex' + i], 11 + i); for (let i = 0; i < 8; i++) { gl.uniform1i(p.u['buf' + i], 3 + i); gl.activeTexture(gl.TEXTURE3 + i); gl.bindTexture(gl.TEXTURE_2D, i < n ? buf(z, i, h).t : null); } gl.uniform4fv(p.u.N, V); gl.uniform1f(p.u.time, t); gl.uniform4fv(p.u.IM, IM); gl.uniform4fv(p.u.PM, PM); gl.uniform1f(p.u.LB, LB); gl.uniform1i(p.u.UN, un ? g.im.indexOf('under') : -1); gl.uniform1i(p.u.S, 0); gl.uniform1i(p.u.K, 0); gl.uniform2f(p.u.QS, 0, 0); gl.uniform2f(p.u.O9, 0, 0); return p; };
  for (let i = 0; i < g.ps.length; i++) { const b = buf(z, i, h), p = set(g.ps[i], i); if (!p) return null; gl.bindFramebuffer(gl.FRAMEBUFFER, b.f); gl.viewport(0, 0, z, h); gl.scissor(0, 0, z, h); gl.uniform1f(p.u.Z, z); gl.uniform2f(p.u.R2, z, h); gl.drawArrays(gl.TRIANGLES, 0, 3); } gl.bindFramebuffer(gl.FRAMEBUFFER, null); return set(g.src, g.ps.length); }
function draw(p, cvs, s, k) { const z = cvs.width, h = cvs.height, m = Math.max(z, h); gl.viewport(0, 0, m, m); gl.scissor(0, 0, m, m); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform1f(p.u.Z, m); gl.uniform2f(p.u.R2, m, m); gl.uniform2f(p.u.O9, 0, 0); gl.uniform1i(p.u.S, s || 0); gl.uniform1i(p.u.K, k || 0); gl.drawArrays(gl.TRIANGLES, 0, 3); const x = cvs.getContext('2d'); x.clearRect(0, 0, z, h); x.drawImage(gc, 0, 800 - m, m, m, 0, 0, m, m); }
/* 여러 장을 한 판 (gc) 의 (x, y) 자리에 : 그래픽 칩에서 다 겹쳐 그린 뒤 한 번만 꺼내야 빠름
   q = 겹쳐 보일 좌표 (null 이면 바탕 없이 그것만 · -1 이면 종이만) */
const PAP = [246 / 255, 168 / 255, 104 / 255];
function tile(p, x, y, z, s, k, q) { const Y = gc.height - y - z, put = (S, K) => { gl.uniform1i(p.u.S, S); gl.uniform1i(p.u.K, K); gl.drawArrays(gl.TRIANGLES, 0, 3); }, box = (a, b, w, h) => { gl.scissor(x + a, Y + b, w, h); gl.clear(gl.COLOR_BUFFER_BIT); };
  gl.viewport(x, Y, z, z); gl.uniform1f(p.u.Z, z); gl.uniform2f(p.u.R2, z, z); gl.uniform2f(p.u.O9, x, Y); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  if (q == null) { gl.clearColor(0, 0, 0, 0); box(0, 0, z, z); put(s, k || 0); }
  else { gl.clearColor(1, 241 / 255, 226 / 255, 1); box(0, 0, z, z); if (q >= 0) put(q, -4); gl.clearColor(...PAP, 1); for (let i = 0; i <= 8; i++) { const w = Math.round(Math.max(i === 4 ? 3 : 1, (i === 4 ? 8 : 4) * z / 560)), a = Math.max(0, Math.min(z - w, Math.round(i * z / 8 - w / 2))); box(a, 0, w, z); box(0, a, z, w); } gl.scissor(x, Y, z, z); if (s >= 0) put(s, 0); if (q >= 0) put(q, -3); }
  gl.disable(gl.BLEND); }
/* 어디까지 따라갔나 (k 0 이면 전부 적용) */
function look(p, k, v) { gl.uniform2f(p.u.QS, k, v); }
/* 앱에서 한 장 : g 엮은 부품들 · o = { c 내 그림, im 놓인 자리, pm 판이 덮는 자리, lb 줄여 읽기, d 둘레 거리 (쓸 때만), un 아래 층 그림, t 초, W, H } → 판 (캔버스) */
function run(g, o) { if (!gl && !open(o.W, o.H)) return null; if (gc.width !== o.W || gc.height !== o.H) { gc.width = o.W; gc.height = o.H; }
  if (!bt) { bt = tex(0, gl.LINEAR, gl.LINEAR_MIPMAP_LINEAR); dt = tex(1, gl.LINEAR); } gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, bt); up(o.c); gl.generateMipmap(gl.TEXTURE_2D); if (o.d) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, dt); upD(o.d); }
  if (g.im.includes('under')) { if (!un) un = { t: tex(2, gl.LINEAR) }; gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, un.t); up(o.un); } IM = o.im; PM = o.pm; LB = o.lb;
  const p = use(g, o.t, o.W, o.H); if (!p) return null; gl.viewport(0, 0, o.W, o.H); gl.scissor(0, 0, o.W, o.H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform1f(p.u.Z, o.W); gl.uniform2f(p.u.R2, o.W, o.H); gl.uniform2f(p.u.O9, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); return gl.isContextLost() ? null : gc; }
/* 거리 그림 한 장 (z × z · 맨 아래 줄부터) → 숫자들 */
/* o = { H 판의 반쪽 (부품 좌표), base 앞 모양을 잰 판 z × z } = 네모 밖까지 넓게 */
let bg = null;
function dist(g, t, z, o) { if (!gl && !open(16, 16)) return null; if (!bt) { bt = tex(0, gl.LINEAR); dt = tex(1, gl.LINEAR); } IM = PM = VI; if (o) PM = [.5 - o.H, .5 - o.H, .5 / o.H, .5 / o.H]; LB = 0; const p = use(g, t, 16); if (!p) return null; const b = buf(z, 0); if (o && o.base) { if (!bg) bg = tex(0, gl.LINEAR); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, bg); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, z, z, 0, gl.RED, gl.FLOAT, o.base); gl.uniform1f(p.u.BR, o.H); } gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, null); gl.bindFramebuffer(gl.FRAMEBUFFER, b.f); gl.viewport(0, 0, z, z); gl.scissor(0, 0, z, z); gl.uniform1f(p.u.Z, z); gl.uniform2f(p.u.R2, z, z); gl.uniform2f(p.u.O9, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
  const A = new Uint8Array(z * z * 4), D = new Float32Array(z * z); gl.readPixels(0, 0, z, z, gl.RGBA, gl.UNSIGNED_BYTE, A); gl.bindFramebuffer(gl.FRAMEBUFFER, null); if (gl.isContextLost()) return null; for (let i = 0; i < z * z; i++) D[i] = (A[i * 4] / 255 + A[i * 4 + 1] / 65025 + A[i * 4 + 2] / 16581375) * 4 - 2; return D; }
return { init, use, draw, tile, look, run, dist, sheet: () => gc, lost: () => !gl || gl.isContextLost() };
}
return { D, GR, INL, TY, takes, loose, loopOf, isPic, src, reg, uses, reach, out9, MY, chain, step, peek, dist9, onGrid, embed, board, field, link, node, ty, big, why, cast };
})();

/* ───── 그림 카드 : 그림 (고른 파일) · 글자 · 아래 층 ───── */
const { D, MY } = NX, cp = o => JSON.parse(JSON.stringify(o)), hash = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36) + s.length.toString(36); };
const Z = 1024, PICS = new Map(), WAIT = new Map(), mk = f => { const c = document.createElement('canvas'); c.width = c.height = Z; f(c.getContext('2d'), Z); return c; };
const FONT = '"Pretendard","Apple SD Gothic Neo","Malgun Gothic",sans-serif', TX = n => 'txt:' + (n.v.s == null ? '안녕' : n.v.s);
function txt(k) { if (!PICS.has(k)) PICS.set(k, mk((x, z) => { const s = k.slice(4), f = q => `800 ${q}px ${FONT}`; let q = 420; x.font = f(q); q = Math.min(q, q * z * .84 / Math.max(1, x.measureText(s).width)); x.font = f(q); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ff5f93'; x.fillText(s, z / 2, z / 2); })); return PICS.get(k); }
/* 아직 안 고른 그림 = 꽃 */
function pic0() { if (!PICS.has('pic0')) PICS.set('pic0', mk((x, z) => { x.translate(z / 2, z / 2); for (let i = 0; i < 5; i++) { x.save(); x.rotate(i * Math.PI * .4); x.fillStyle = '#ffc2d6'; x.strokeStyle = '#e88aa9'; x.lineWidth = 14; x.beginPath(); x.ellipse(0, -230, 130, 175, 0, 0, 7); x.fill(); x.stroke(); x.restore(); } x.fillStyle = '#ffe08a'; x.beginPath(); x.arc(0, 0, 115, 0, 7); x.fill(); x.strokeStyle = '#e5b84a'; x.stroke(); })); return PICS.get('pic0'); }
NX.src.key = n => n.t === 'under' ? 'under' : n.t === 'txt' ? TX(n) : PICS.has(n.v.k) ? n.v.k : 'pic0';
NX.src.cv = k => k === 'pic0' ? pic0() : k.startsWith('txt:') ? txt(k) : PICS.get(k) || null;
/* 고른 그림 = 주소 (webp · 가장 긴 쪽 512) 를 부품 안에 담아요 · 이름표 = 주소 지문 (같은 그림은 한 번만) */
const IMS = new Map(), RU = /^data:image\/(?:png|webp|jpeg);base64,[A-Za-z0-9+/=]+$/, UMAX = 400000;
function load(k, u) { if (PICS.has(k)) return null; if (!WAIT.has(k)) WAIT.set(k, new Promise(ok => { const i = new Image(); i.onload = () => { PICS.set(k, mk((x, z) => { const s = z / Math.max(i.naturalWidth, i.naturalHeight, 1), w = i.naturalWidth * s, h = i.naturalHeight * s; x.drawImage(i, (z - w) / 2, (z - h) / 2, w, h); })); WAIT.delete(k); ok(true); }; i.onerror = () => { WAIT.delete(k); ok(false); }; i.src = u; })); return WAIT.get(k); }
async function pick(file) { const b = await createImageBitmap(file), s = Math.min(1, 512 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(b.width * s)); c.height = Math.max(1, Math.round(b.height * s)); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(b, 0, 0, c.width, c.height); let u = c.toDataURL('image/webp', .85); if (u.length > UMAX) u = c.toDataURL('image/webp', .5); if (!RU.test(u) || u.length > UMAX) throw new Error('그림'); const k = 'p' + hash(u); await load(k, u); return { k, u }; }
/* ───── 🛡 받은 부품 확인 ───── */
const OK = new WeakSet(), ID = /^[a-z0-9]{1,20}$/i, NM = /^[A-Za-z_][A-Za-z0-9_]{0,15}$/, HX = /^#[0-9a-f]{6}$/i, NMAX = 120, fin = (v, d) => { v = +v; return isFinite(v) ? Math.max(-1e6, Math.min(1e6, v)) : d; }, str = (s, n) => String(s == null ? '' : s).slice(0, n);
/* 노드 한 판 → 새로 적은 것 (모르는 것이 있으면 null) · end = 끝 카드 (out 부품 · ret 함수) */
function cleanP(P, end, has) {
  if (!P || !Array.isArray(P.ns) || !Array.isArray(P.ls) || !P.ns.length || P.ns.length > NMAX || P.ls.length > NMAX * 4) return null; const o = { ns: [], ls: [], lo: [], pn: [], set: 1 }, M = new Map();
  for (const m of P.ns) { const id = Math.round(+(m && m.id)), t = m && m.t; if (!(id > 0 && id < 1e6) || M.has(id) || typeof t !== 'string') return null; const my = /^my([a-z0-9]{1,20})$/i.exec(t); if (my ? !has(my[1]) : !Object.prototype.hasOwnProperty.call(D, t) || D[t].my) return null; if (D[t].g === 'end' && t !== end) return null;
    const v = m.v || {}, w = { id, t, v: {} }; if (t === 'num') { w.v.val = fin(v.val, 0); w.lo = fin(m.lo, 0); w.hi = fin(m.hi, w.lo + 1); if (w.hi <= w.lo) w.hi = w.lo + 1; } else if (t === 'tint') w.v.c = HX.test(v.c) ? v.c : '#ff5f93'; else if (t === 'txt') { if (v.s != null) w.v.s = str(v.s, 12); } else if (t === 'pic') { if (ID.test(v.k || '')) w.v.k = v.k; } else if (t === 'arg') { if (!'npvc'.includes(v.t) || !(+v.k > 0)) return null; w.v = { k: Math.round(+v.k), t: v.t, f: !!v.f }; }
    else D[t].in.forEach(q => { if (q[3] != null && v[q[0]] != null) w.v[q[0]] = fin(v[q[0]], q[3]); }); M.set(id, w); o.ns.push(w); }
  if (o.ns.filter(m => m.t === end).length !== 1) return null; const S = new Set();
  for (const l of P.ls) { const a = M.get(+(l && l.a)), b = M.get(+(l && l.b)), k = b && b.id + ':' + l.p; if (!a || !b || D[a.t].g === 'end' || S.has(k) || !D[b.t].in.some(q => q[0] === l.p)) return null; S.add(k); o.ls.push(Object.assign({ a: a.id, o: 0, b: b.id, p: String(l.p) }, l.w ? { w: 1 } : {})); }
  const go = new Map(), dag = i => { if (go.has(i)) return go.get(i); go.set(i, false); const r = o.ls.every(l => l.b !== i || dag(l.a)); go.set(i, r); return r; }; if (!o.ns.every(m => dag(m.id))) return null;   // 빙글 도는 선은 안 돼요
  const L = new Set(); (Array.isArray(P.lo) ? P.lo : []).forEach(l => { if (l && M.has(+l.a) && !L.has(+l.a)) { L.add(+l.a); o.lo.push({ a: +l.a, x: Math.round(fin(l.x, 0)), y: Math.round(fin(l.y, 0)) }); } });
  /* 선으로 보기의 자리 (손으로 옮긴 것만 있어요) : 카드 wp { 번호: [x, y] } · 긴 선이 지나는 곳 wr { 칸: [[x, y] …] } */
  const xy = q => Array.isArray(q) ? [Math.round(fin(q[0], 0)), Math.round(fin(q[1], 0))] : null, wp = {}, wr = {}; if (P.wp && typeof P.wp === 'object') { M.forEach((m, i) => { const q = xy(P.wp[i]); if (q) wp[i] = q; }); if (Object.keys(wp).length) { o.wp = wp; S.forEach(k => { const q = P.wr && Array.isArray(P.wr[k]) && P.wr[k].slice(0, 40).map(xy); if (q && q.length && q.every(Boolean)) wr[k] = q; }); if (Object.keys(wr).length) o.wr = wr; } }
  (Array.isArray(P.pn) ? P.pn : []).slice(0, 40).forEach(q => { const [i, k] = String(q && q.k).split(':'), m = M.get(+i); if (m && (m.t === 'num' ? k === 'val' : D[m.t].in.some(z => z[0] === k && z[4] != null))) o.pn.push({ k: +i + ':' + k, nm: str(q.nm, 8) }); });
  return o; }
/* 함수들을 쓰는 차례로 (속 함수 먼저) */
function order(F) { const M = new Map((Array.isArray(F) ? F : []).slice(0, 40).filter(f => f && ID.test(f.id || '') && NM.test(f.nm || '') && f.P && Array.isArray(f.P.ns)).map(f => [String(f.id), f])), O = [], S = new Map(); let ok = true;
  const go = i => { if (S.has(i)) { if (S.get(i) === 1) ok = false; return; } const f = M.get(i); if (!f) return; S.set(i, 1); f.P.ns.forEach(m => { const q = m && typeof m.t === 'string' && /^my([a-z0-9]{1,20})$/i.exec(m.t); if (q) go(q[1]); }); S.set(i, 2); O.push(f); }; [...M.keys()].forEach(go); return ok ? O : null; }
/* 되풀이 안의 되풀이가 몇 번이나 도나 (그래픽 칩이 멈추지 않게) */
const KIND = { '': ['내 부품', 'out'], flt: ['내 필터', 'out'], shp: ['내 부품', 'shp'], pat: ['내 부품', 'shp'], mod: ['내 부품', 'shp'] }, fam = k => k === 'pat' || k === 'mod' ? 'shp' : k, kdOf = k => KIND[k] ? k : '';   // 어디서 만들었나 ('' 부품 · flt 필터 · 💠 모양의 부품 = shp 모양 · pat 무늬 · mod 앞의 모양을 바꾸는 부품) = 그 칸에만 보여요 · fam = 같은 칸 · 같은 내 함수
const TURN = 4096; function turns(P, G) { const V = new Map(), go = i => { if (V.has(i)) return V.get(i); V.set(i, 1); const m = NX.node(P, i), k = P.ls.filter(l => l.b === i).map(l => [l.p, go(l.a)]); let r = Math.max(1, ...k.map(q => q[1])); if (m.t === 'loop') r = Math.max(1, ...k.filter(q => 'aq'.includes(q[0])).map(q => q[1])) * (P.ls.some(l => l.b === i && l.p === 'n') || P.pn.some(q => q.k === i + ':n') ? 64 : Math.min(256, Math.max(1, m.v.n == null ? 8 : m.v.n))); const f = /^my(.+)$/.exec(m.t); if (f && G.has(f[1])) r *= G.get(f[1]); V.set(i, r); return r; }; return go(NX.out9(P).id); }
/* 부품 하나 확인 → 아는 것만 적은 nd (이미 확인한 것은 그대로) · 틀리면 null */
function clean(x) {
  if (!x || typeof x !== 'object') return null; if (OK.has(x)) return x; try {
    const O = order(x.F), kd = kdOf(x.kd); if (!O) return null; const id = ID.test(x.id || '') ? String(x.id) : '', tag = 'x' + hash(JSON.stringify([O.map(f => [f.id, f.nm, f.P]), x.P])), F = [], G = new Map(), un = [];
    /* 확인하는 동안 · 그리는 동안의 함수 이름표 = 지문이 붙은 따로 (같은 함수의 새 모습과 안 섞여요) */
    const ren = (P, to) => Object.assign({}, P, { ns: P.ns.map(m => { const q = m && typeof m.t === 'string' && /^my([a-z0-9]{1,20})$/i.exec(m.t); return q ? Object.assign({}, m, { t: 'my' + to(q[1]) }) : m; }) }), seen = new Map(), into = i => seen.get(String(i)) || '0';
    for (const f of O) { const q = tag + hash(String(f.id)), P = cleanP(ren(f.P, into), 'ret', i => MY.has(i)); if (!P) return null; NX.reg({ id: q, nm: f.nm, P }); un.push(q); seen.set(String(f.id), q); G.set(q, turns(P, G)); F.push({ id: String(f.id), nm: f.nm, P }); }
    const P = cleanP(ren(x.P, into), KIND[kd][1], i => MY.has(i)); if (!P || [P, ...F.map(f => f.P)].some(Q => Q.ns.some(m => fam(kd) === 'shp' && D[m.t].g === 'pic' || kd !== 'mod' && m.t === 'sdf'))) return null;   // 모양 = 그림 카드는 못 써요 · 앞의 모양 = 부품에서만
    const back = new Map([...seen].map(q => [q[1], q[0]])), unre = Q => ren(Q, i => back.get(i) || i), im = {};
    const keys = new Set([P, ...F.map(f => f.P)].flatMap(Q => Q.ns.filter(m => m.t === 'pic' && m.v.k).map(m => m.v.k))); keys.forEach(k => { const u = x.im && x.im[k]; if (typeof u === 'string' && u.length <= UMAX && RU.test(u)) { im[k] = u; IMS.set(k, u); } });
    const nd = { id, ...(kd ? { kd } : {}), n: str(x.n, 20) || KIND[kd][0], P: unre(P), F: F.map(f => ({ id: f.id, nm: f.nm, P: unre(f.P) })), im }; OK.add(nd); INF.set(nd, { P, bad: (w => w === 'e' ? '🧩 빈칸이 있는 부품이 있어요' : w ? '🧩 종류가 안 맞는 칸이 있어요' : '')(NX.why(P, NX.out9(P).id)) || (turns(P, G) > TURN ? '너무 무거워요 (for 안의 for 를 줄여 주세요)' : ''), tag }); return nd;
  } catch (e) { console.warn('🧩 부품', e); return null; } }
const INF = new WeakMap(), inf = nd => INF.get(clean(nd));
/* 필터 부품으로 : 밖에 꺼낸 값 = 막대 (이름표 = 노드번호_칸) */
const DEF = new WeakMap(), pinKey = k => 'n' + k.replace(':', '_');
function def(nd) { const q = clean(nd); if (!q) return null; if (!DEF.has(q)) { const P = INF.get(q).P; const say = s => s.replace(/[<>&"'`]/g, ''); DEF.set(q, { g: 99, n: say(q.n) || KIND[kdOf(q.kd)][0], ic: q.kd === 'flt' ? '🪄' : '🧩', t: 'mod', mo: 1, d: q.kd === 'flt' ? '내가 만든 필터' : '내가 만든 부품', ps: P.pn.map(z => { const [i, k] = z.k.split(':'), m = NX.node(P, +i), d = D[m.t].in.find(y => y[0] === k), lo = m.t === 'num' ? m.lo : d[4], hi = m.t === 'num' ? m.hi : d[5], v = m.v[k] != null ? m.v[k] : d[3]; return [pinKey(z.k), say(z.nm) || '값', Math.max(lo, Math.min(hi, v)), lo, hi, (hi - lo) / 200, z.k]; }) }); } return DEF.get(q); }
const has = (P, t) => P.ns.some(m => m.t === t || D[m.t].my && has(MY.get(D[m.t].my).P, t)), moves = nd => { const I = inf(nd); return !!I && has(I.P, 't'); };
/* ───── 그리기 : steps = [{ nd, v 지금 값 }] 이어서 · cv 내 그림 · tr 놓인 종이 자리 · o = { pg 종이, W, H 판, box 그림 자리, t 초, un 아래 층 (종이 크기), same 내 그림이 앞과 같아요 } → 캔버스 (다음에 그리면 바뀌어요) ───── */
let GB = null; const PC = new Map(), FD = new WeakMap(), BLK = document.createElement('canvas'); BLK.width = BLK.height = 1;
function run(cv, tr, steps, o) {
  const L = steps.map(s => ({ I: inf(s.nd), s })).filter(q => q.I && !q.I.bad); if (!L.length) return cv; if (!GB) GB = NX.board(); const key = L.map(q => q.I.tag).join(); let C = PC.get(key);
  L.forEach(({ s }) => { const q = clean(s.nd); Object.keys(q.im).forEach(k => { const w = load(k, q.im[k]); if (w && api.onpic) w.then(api.onpic); }); });
  const pics = L.map(q => need(q.s.nd)).join();   // 그림이 아직이면 꽃 → 오면 다시 엮어요
  if (!C || C.pics !== pics) { const A = L.map(q => cp(q.I.P)); C = { pics, A, g: NX.chain(A), dist: A.some(P => has(P, 'dist')) }; PC.set(key, C); if (PC.size > 40) PC.delete(PC.keys().next().value); }
  L.forEach(({ s }, i) => def(s.nd).ps.forEach(q => { const [n, k] = q[6].split(':'); NX.node(C.A[i], +n).v[k] = s.v && isFinite(s.v[q[0]]) ? +s.v[q[0]] : q[2]; }));
  const b = o.box, sd = Math.max(b.h, b.w || tr[2], 1) / .6, cx = b.x, cy = b.y - b.h / 2, U = r => [(r[0] - cx) / sd + .5, .5 - (r[1] + r[3] - cy) / sd, sd / r[2], sd / r[3]]; let d = null;
  if (C.dist) { const f = FD.get(cv); if (f && o.same) d = f; else { const c = document.createElement('canvas'); c.width = c.height = 300; c.getContext('2d').drawImage(cv, ((tr[0] - cx) / sd + .5) * 300, ((tr[1] - cy) / sd + .5) * 300, tr[2] / sd * 300, tr[3] / sd * 300); d = NX.field(c); FD.set(cv, d); } }
  if (GB.lost && GB.sheet() && GB.lost()) { GB = NX.board(); }
  return GB.run(C.g, { c: cv, im: U(tr), pm: U(o.pg), lb: Math.max(0, Math.log2(cv.width / tr[2] * o.pg[2] / o.W)), d, un: o.un || BLK, t: (o.t || 0) % 2, W: o.W, H: o.H }); }
/* ───── 💠 모양 : 거리 그림 z × z (부품 좌표 0 ~ 1 · 안 = 음수) · v = { nd, 꺼낸 값들, _t 초 } · 앱 모양 엔진이 재료로 써요 (js/shapekit.js P.nd · js/glshape.js) ───── */
const SF = new Map(); function shape(v) { const q = clean(v && v.nd), I = q && INF.get(q); if (!I || q.kd !== 'shp' || I.bad) return null; const ps = def(q).ps, mv = has(I.P, 't'), t = mv ? (+v._t || 0) % 2 : 0, N = ps.map(p => isFinite(v[p[0]]) && v[p[0]] != null ? +v[p[0]] : p[2]), key = I.tag + '|' + N.join() + '|' + t; if (SF.has(key)) return SF.get(key);
  if (!GB || GB.sheet() && GB.lost()) GB = NX.board(); const ck = 'd' + I.tag; let C = PC.get(ck); if (!C) { const A = cp(I.P); C = { A, g: NX.dist9(A) }; PC.set(ck, C); if (PC.size > 40) PC.delete(PC.keys().next().value); } if (!C.g) return null;
  ps.forEach((p, i) => { const [n, k] = p[6].split(':'); NX.node(C.A, +n).v[k] = N[i]; }); const z = mv ? 320 : 512, D = GB.dist(C.g, t, z); if (!D) return null; const o = { D, z, key }; SF.set(key, o); if (SF.size > 70) SF.delete(SF.keys().next().value); return o; }
/* 무늬 · 부품 → 셰이더 글 (js/glshape.js) */
function glsl(v, pre, u, base) { const q = clean(v && v.nd), I = q && INF.get(q); if (!I || I.bad || fam(q.kd) !== 'shp') return null; const P = cp(I.P); def(q).ps.forEach(p => { const [n, k] = p[6].split(':'); NX.node(P, +n).v[k] = isFinite(v[p[0]]) && v[p[0]] != null ? +v[p[0]] : p[2]; }); return NX.embed(P, pre, u, base, (+v._t || 0) % 2); }
/* 무늬 · 부품 → 누르기 · 상자용 거리 판 (넓게 · 성기게) : H 판의 반쪽 · base 앞 모양을 잰 z × z */
function wide(v, H, z, base) { const q = clean(v && v.nd), I = q && INF.get(q); if (!I || I.bad) return null; if (!GB || GB.sheet() && GB.lost()) GB = NX.board(); const ck = 'w' + I.tag; let C = PC.get(ck); if (!C) { const A = cp(I.P); C = { A, g: NX.onGrid(NX.dist9(A)) }; PC.set(ck, C); if (PC.size > 40) PC.delete(PC.keys().next().value); } if (!C.g) return null;
  def(q).ps.forEach(p => { const [n, k] = p[6].split(':'); NX.node(C.A, +n).v[k] = isFinite(v[p[0]]) && v[p[0]] != null ? +v[p[0]] : p[2]; }); return GB.dist(C.g, (+v._t || 0) % 2, z, { H, base }); }
const need = nd => Object.keys(clean(nd).im).filter(k => PICS.has(k)).length;
/* 그림이 다 올 때까지 (다이어리 스티커 · 저장하기 전) */
const ready = st => Promise.all((st && Array.isArray(st.L) ? st.L : []).filter(s => s && s.t === 'my').flatMap(s => { const q = clean(s.nd); return q ? Object.keys(q.im).map(k => load(k, q.im[k])) : []; }));
/* 만들기 창에서 만든 필터인가 = 쌓은 차례가 그 부품 한 칸 → 그 칸 · val = 막대로 바꾼 값을 노드에 넣은 것 */
const own = st => st && Array.isArray(st.L) && st.L.length === 1 && st.L[0].t === 'my' && st.L[0].nd && st.L[0].nd.kd === 'flt' ? st.L[0] : null, val = s => { const nd = cp(s.nd); def(s.nd).ps.forEach(p => { const [n, k] = p[6].split(':'); if (s.v && isFinite(s.v[p[0]])) NX.node(nd.P, +n).v[k] = +s.v[p[0]]; }); return nd; };
/* ───── 저장 = 드라이브 도안 폴더 '부품-<id>.json' · '모양-<id>.json' · '함수-<id>.json' (js/coll.js · 브라우저 사본 · 바뀐 것만 받아요) ─────
   부품 : 원본 = nd · 표 x = { p: 1, nm } · th 작은 그림 / 함수 : 표 x = { g: 1, nm, P } (함수는 작아서 표 한 번에 다 읽어요 = 요청 한 번) · 함수 속 그림은 원본 { nm, im } 에 */
const coll = pre => window.collOf && typeof DIRS !== 'undefined' && typeof dirPath === 'function' ? collOf(dirPath(DIRS.design), pre) : null, tryOn = () => { if (window.shopTryOn && shopTryOn()) throw (window.shopTryErr ? shopTryErr() : new Error('try')); };
const LIB = new Map(), imKeys = Q => Q.ns.filter(m => m.t === 'pic' && m.v.k).map(m => m.v.k), usedIm = nd => { const o = {}; [nd.P, ...nd.F.map(f => f.P)].flatMap(imKeys).forEach(k => { if (IMS.has(k)) o[k] = IMS.get(k); }); return o; }; let libP = null;   // 내 함수 : id → { id, nm, P, c 모음 번호 }
const PRE = { '': '부품-', shp: '모양-' };
const store = {   // 🪄 필터 = 내 필터 모음 그대로 (js/stackfx.js store · '필터-' · 쌓은 차례가 이 부품 한 칸)
  async list(kd = '') { const C = coll(PRE[fam(kd)]); return C ? (await collAll(C)).filter(e => e && e.x && e.x.p).sort((a, b) => (+b.id || 0) - (+a.id || 0)) : []; },
  async get(id, kd = '') { let it; if (kd === 'flt') { const f = await StackFx.store.get(id), s = own(f && f.st); it = s && Object.assign({}, val(s), { n: f.nm || s.nd.n }); } else { const C = coll(PRE[fam(kd)]); it = C && await collItem(C, id); } if (!it) return null; await store.fns(); return fresh(Object.assign({}, it, { id, kd: it.kd || kd })); },
  async save(id, nd, th) { tryOn(); const q = clean(nd); if (!q) throw new Error('ready'); if (q.kd === 'flt') return StackFx.store.save(id || null, { st: { v: 1, L: [{ t: 'my', on: true, v: {}, at: {}, nd: q }] }, nm: q.n }, th); const C = coll(PRE[fam(q.kd || '')]); if (!C) throw new Error('ready'); const it = { n: q.n, P: q.P, F: q.F, im: q.im, ...(q.kd ? { kd: q.kd } : {}) }, x = { p: 1, nm: q.n }; if (id) { await collSet(C, id, it, th, x); return id; } return collAdd(C, it, th, x); },
  async drop(id, kd = '') { tryOn(); const C = coll(PRE[fam(kd)]); if (C) await collRemove(C, id); },
  /* 내 함수 모두 (접속마다 한 번) */
  fns() { return libP || (libP = (async () => { const C = coll('함수-'); if (!C) return LIB; const A = (await collAll(C)).filter(e => e && e.x && e.x.g).map(e => ({ id: e.x.id || e.id, nm: e.x.nm, P: e.x.P, kd: kdOf(e.x.kd), c: e.id })); (order(A) || []).forEach(f => { if (!LIB.has(f.id)) put(f); });
    for (const f of [...LIB.values()]) if (f.c && imKeys(f.P).some(k => !IMS.has(k))) { const it = await collItem(C, f.c); await Promise.all(Object.entries(it && it.im || {}).map(([k, u]) => ID.test(k) && RU.test(u) && u.length <= UMAX ? (IMS.set(k, u), load(k, u)) : 0)); } return LIB; })().catch(e => { libP = null; throw e; })); },
  async saveFn(f) { tryOn(); const C = coll('함수-'); if (!C) throw new Error('ready'); const x = { g: 1, id: String(f.id), nm: f.nm, P: cp(f.P), ...(f.kd ? { kd: f.kd } : {}) }, it = { nm: f.nm, im: usedIm({ P: f.P, F: [] }) }; if (f.c) await collSet(C, f.c, it, '', x); else f.c = await collAdd(C, it, '', x); },
  /* 내 함수 버리기 = 바로 영구 삭제 (만든 것에는 통째로 담겨 있어서 그대로예요) */
  async dropFn(id) { tryOn(); const f = LIB.get(String(id)); if (!f) return; if (f.c) { const C = coll('함수-'); if (!C) throw new Error('ready'); await collRemove(C, f.c); } LIB.delete(f.id); } };
/* 함수 하나를 내 함수로 (속에서 쓰는 함수가 먼저 있어야 해요) */
function put(f) { const P = cleanP(f.P, 'ret', i => LIB.has(i)); if (!P) return null; const q = LIB.get(String(f.id)) || { id: String(f.id) }; q.nm = f.nm; q.P = P; q.kd = kdOf(f.kd); if (f.in) q.in = 1; if (f.c) q.c = f.c; LIB.set(q.id, q); NX.reg(q); return q; }
/* 함수의 넣는 칸이 바뀌었으면 없어진 칸의 선 · 막대를 빼요 */
const fix = P => { P.ls = P.ls.filter(l => { const m = NX.node(P, l.b); return m && D[m.t] && (!D[m.t].my || D[m.t].in.some(z => z[0] === l.p)); }); P.pn = P.pn.filter(q => { const [i, k] = q.k.split(':'), n = NX.node(P, +i); return n && (n.t === 'num' || D[n.t].in.some(z => z[0] === k)); }); return P; };
/* 이 부품이 쓰는 내 함수들 (속 함수까지) */
function usedF(P) { const S = new Map(), go = Q => Q.ns.forEach(m => { const i = D[m.t] && D[m.t].my; if (i && MY.has(i) && !S.has(i)) { go(MY.get(i).P); S.set(i, { id: i, nm: MY.get(i).nm, P: cp(MY.get(i).P) }); } }); go(P); return [...S.values()]; }
/* 저장한 부품 → 함수는 지금 내 함수로 (내 함수에 없으면 = 버린 함수 → 부품에 담긴 것을 그대로 · in = 내 함수 목록에는 안 보이고 따로 저장도 안 해요) */
function fresh(nd) { const q = clean(nd); if (!q) return null; q.F.forEach(f => { if (!LIB.has(f.id)) put(Object.assign({ kd: fam(q.kd || ''), in: 1 }, f)); }); const P = fix(cp(q.P)); return clean({ id: q.id, kd: q.kd, n: q.n, P, F: usedF(P), im: Object.assign({}, usedIm({ P, F: usedF(P) }), q.im) }); }
const api = window.NodeFx = { KIND, fam, has, glsl, wide, shape, own, NX, D, clean, def, moves, tag: nd => { const I = inf(nd); return I ? I.tag : ''; }, uses: (nd, t) => { const I = inf(nd); return !!I && has(I.P, t); }, bad: nd => { const I = inf(nd); return I ? I.bad : '🧩 읽을 수 없는 부품이 있어요'; }, run, ready, pick, PICS, store, LIB, IMS, usedIm, put, fix, usedF, fresh, hash, pinKey, onpic: null };
})();
