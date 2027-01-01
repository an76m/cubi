/* 말랑달콤 다이어리 - js/doll-pose.js
   💃 인형 움직임 : 움직임 표(DOLL_MOVES) · 뼈대 · 자세 · 비율
   쓰는 부품 : doll-body · doll-art */

        /* 💃 움직임 스타일 : 값은 모두 '도(°)' · 배율 · 칸 이동량이고, 시간(T)은 초예요. 속도 v 로 나누고 세기 a 를 곱해서 써요.
             nod 고개 기울기 · hair 머리카락 끝 살랑 · breath 숨쉬기(가로 세로 배율) · rot 몸 전체 기울기(발이 축) · mv 몸 전체 이동 · blink 눈 깜빡(값 · 시간 비율) */
        const DOLL_BLINK = { vals: '1 1;1 1;1 .08;1 1;1 1', kt: '0;.9;.93;.96;1' };
        const DOLL_MOVES = {
            idle:   { nod: [0, 1.6, 0, -1.6, 0], nodT: 7, hair: [0, 2.2, 0, -2.2, 0], hairT: 5.2, breath: [[1, 1], [1.004, 1.012], [1, 1]], breathT: 3.6, blinkT: 4.6, blink: DOLL_BLINK },
            bounce: { nod: [0, 2.6, 0, -2.6, 0], nodT: 1.8, hair: [0, 3.6, 0, -3.6, 0], hairT: 1.8, breath: [[1, 1], [1.014, .982], [1, 1]], breathT: .9, mv: [[0, 0], [0, -10], [0, 0]], mvT: .9, blinkT: 3.8, blink: DOLL_BLINK },
            sway:   { nod: [0, 3, 0, -3, 0], nodT: 4.8, hair: [0, 4.2, 0, -4.2, 0], hairT: 4.8, breath: [[1, 1], [1.004, 1.012], [1, 1]], breathT: 3.6, rot: [0, 2.4, 0, -2.4, 0], rotT: 4.8, blinkT: 4.2, blink: DOLL_BLINK },
            shy:    { nod: [0, 5, 5, 0], nodT: 6, hair: [0, 1.6, 0, -1.6, 0], hairT: 6, breath: [[1, 1], [1.004, 1.012], [1, 1]], breathT: 3.2, rot: [0, -1.6, -1.6, 0], rotT: 6, blinkT: 2.6, blink: DOLL_BLINK },
            dance:  { nod: [0, -4, 0, 4, 0], nodT: 1.6, hair: [0, 5, 0, -5, 0], hairT: 1.6, breath: [[1, 1], [1.01, .99], [1, 1]], breathT: .8, rot: [0, 3.6, 0, -3.6, 0], rotT: 1.6, mv: [[0, 0], [3, -7], [0, 0], [-3, -7], [0, 0]], mvT: 1.6, blinkT: 3.6, blink: DOLL_BLINK },
            sleepy: { nod: [0, 6.5, 6.5, 0], nodT: 6.5, hair: [0, 1.2, 0, -1.2, 0], hairT: 8, breath: [[1, 1], [1.007, 1.02], [1, 1]], breathT: 5, blinkT: 6.5, blink: { vals: '1 1;1 1;1 .08;1 .08;1 1;1 1', kt: '0;.5;.58;.86;.94;1' } }
        };
        const DOLL_MOVE_NAMES = Object.keys(DOLL_MOVES);

        /* ---------- 🦴 직접 만든 움직임(custom) : 움직이는 부위(뼈대)와 축 위치 ----------
           좌표는 300 × 470 칸 · 축(pv) 은 그 부위가 돌고 커지는 중심 · up 은 위 뼈대(위가 움직이면 같이 움직여요)
           side -1 = 화면 왼쪽 · 1 = 화면 오른쪽 (오른쪽 부위는 '바깥쪽이 +'가 되도록 회전 방향을 뒤집어요) */
        const dA2 = (x, y) => [Math.round((DOLL_ART_X + x * DOLL_ART_K) * 10) / 10, Math.round(y * DOLL_ART_K * 10) / 10];
        const dMid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        const DOLL_ELBOW = s => { const e = dArm(s, 0.5), c = dMid(e.i, e.o), arm = s < 0 ? DOLL_FIT.armL : DOLL_FIT.armR, dx = arm.tip[0] - arm.sh[0], dy = arm.tip[1] - arm.sh[1], n = Math.hypot(dx, dy) || 1; return { c, d: [dx / n, dy / n] }; };
        const DOLL_KNEE_Y = 1410, DOLL_HIP_Y = 1040;
        const dLegC = (s, y) => { const l = dLeg(s, y); return (l[0] + l[1]) / 2; };
        const DOLL_BONES = [
            { id: 'root',  name: '🧍 전체',      up: null,    pv: [150, 462] },
            { id: 'upper', name: '👕 상체',      up: 'root',  pv: dA2(426, 960) },
            { id: 'head',  name: '🙂 머리',      up: 'upper', pv: dA2(426, 650) },
            { id: 'hairF', name: '💇 앞머리',    up: 'head',  pv: dA2(426, 250) },
            { id: 'hairB', name: '💇 뒷머리',    up: 'head',  pv: dA2(426, 250) },
            { id: 'acc',   name: '🎀 머리 소품', up: 'head',  pv: dA2(426, 250) },
            { id: 'eyes',  name: '👀 눈',        up: 'head',  pv: dA2(426, 476) },
            { id: 'brow',  name: '🤨 눈썹',      up: 'head',  pv: dA2(426, 360) },
            { id: 'mouth', name: '👄 입',        up: 'head',  pv: dA2(426, 555) },
            { id: 'armL',  name: '💪 왼팔',      up: 'upper', pv: dA2(DOLL_FIT.armL.sh[0], DOLL_FIT.armL.sh[1]), side: -1 },
            { id: 'foreL', name: '🖐 왼 아래팔', up: 'armL',  pv: dA2(DOLL_ELBOW(-1).c[0], DOLL_ELBOW(-1).c[1]), side: -1 },
            { id: 'armR',  name: '💪 오른팔',    up: 'upper', pv: dA2(DOLL_FIT.armR.sh[0], DOLL_FIT.armR.sh[1]), side: 1 },
            { id: 'foreR', name: '🖐 오른 아래팔', up: 'armR', pv: dA2(DOLL_ELBOW(1).c[0], DOLL_ELBOW(1).c[1]), side: 1 },
            { id: 'hip',   name: '🩲 하체(허리)', up: 'root',  pv: dA2(426, 975) },
            { id: 'skirt', name: '👗 치마',      up: 'hip',   pv: dA2(426, 975) },
            { id: 'legL',  name: '🦵 왼다리',    up: 'hip',   pv: dA2(dLegC(-1, DOLL_HIP_Y), DOLL_HIP_Y), side: -1 },
            { id: 'shinL', name: '🦶 왼 종아리·발', up: 'legL', pv: dA2(dLegC(-1, DOLL_KNEE_Y), DOLL_KNEE_Y), side: -1 },
            { id: 'legR',  name: '🦵 오른다리',  up: 'hip',   pv: dA2(dLegC(1, DOLL_HIP_Y), DOLL_HIP_Y), side: 1 },
            { id: 'shinR', name: '🦶 오른 종아리·발', up: 'legR', pv: dA2(dLegC(1, DOLL_KNEE_Y), DOLL_KNEE_Y), side: 1 }
        ];
        const DOLL_BONE = Object.fromEntries(DOLL_BONES.map(b => [b.id, b]));
        /* 📐 비율 = 뼈대마다 배율 (바탕 칸 853 × 1844 기준 축 · 몸통 · 다리는 허리선 1040 이 축) · 그림 (rigBody) 과 ✏️ 내 기본몸 편집기 (dollShapeXf) 가 같이 써요 */
        function dollShapeScales(SH) {
            const o = {}, sc = (id, px, py, sx, sy) => { if (Math.abs(sx - 1) > 1e-4 || Math.abs(sy - 1) > 1e-4) o[id] = { p: [px, py], s: [sx, sy] }; };
            const T = SH.tall, F = SH.fat;                                       // 🍙 체형 = 상체 · 하체를 가운데 기준 가로로 (팔 · 다리 · 옷이 같이 따라와요) · 머리는 그대로
            sc('upper', 426, 1040, F, T);
            sc('hip', 426, 975, F, 1);
            sc('head', 426, 650, SH.head * SH.faceW / F, SH.head / T);
            [-1, 1].forEach(s => {
                const k = s < 0 ? 'L' : 'R', a = DOLL_BONE['arm' + k].pv, l = DOLL_BONE['leg' + k].pv;
                sc('arm' + k, (a[0] - DOLL_ART_X) / DOLL_ART_K, a[1] / DOLL_ART_K, 1, SH.arm);
                sc('leg' + k, (l[0] - DOLL_ART_X) / DOLL_ART_K, l[1] / DOLL_ART_K, 1, T * SH.leg);
            });
            return o;
        }
        const dollShapeFeet = SH => ({ FEET: SH ? 1040 + 762 * SH.tall * SH.leg : 1802, TOPY: SH ? 1040 - 390 * SH.tall - 650 * SH.head : 0 });   // 📐 발 · 머리 끝 (바탕 칸)
        const dollShapeFit = SH => { const { FEET, TOPY } = dollShapeFeet(SH); return { FEET, TOPY, fs: Math.min(1, 1802 / Math.max(1, FEET - TOPY)), dy: 1802 - FEET }; };   // 📐 칸 안에 (발 = 처음 자리 · 넘치면 발을 축으로 줄여요)
        const dollEarXf = (SH, s) => { const cx = s < 0 ? 214 : 638; return [SH.earS, SH.earS, cx + s * SH.earGap - SH.earS * cx, 490 + SH.earY - SH.earS * 490]; };   // 📐 귀 크기 · 위치 · 간격 (귀 가운데가 축)
        /* ✏️ 내 기본몸 편집기 (도련 12-13 dollcraft '벡터 경로로 변환') : 부위마다 [sx, sy, tx, ty] (c = 가운데 · L · R) = 지금 비율로 보이는 모양 그대로 고치고 · 저장할 땐 되돌려요 (비율 슬라이더는 그대로 같이 움직여요) */
        function dollShapeXf(D) {
            const SH = dollShapeOn(D) ? D.shape : null; if (!SH) return null;
            const G = dollShapeScales(SH), { fs, dy } = dollShapeFit(SH);
            const one = q => q ? [q.s[0], q.s[1], q.p[0] - q.s[0] * q.p[0], q.p[1] - q.s[1] * q.p[1]] : [1, 1, 0, 0];
            const cat = (A, B) => [A[0] * B[0], A[1] * B[1], A[0] * B[2] + A[2], A[1] * B[3] + A[3]];   // B 먼저 → A
            const fit = [fs, fs, 426 * (1 - fs), 1802 * (1 - fs) + fs * dy];
            const chain = (...ids) => cat(fit, ids.reduce((m, id) => cat(one(G[id]), m), [1, 1, 0, 0]));   // 안쪽 뼈대부터 → 칸 맞추기
            const hd = chain('head', 'upper');
            return { head: { c: hd }, body: { c: chain('upper') }, ears: { L: cat(hd, dollEarXf(SH, -1)), R: cat(hd, dollEarXf(SH, 1)) },
                arms: { L: chain('armL', 'upper'), R: chain('armR', 'upper') }, legs: { L: chain('legL', 'hip'), R: chain('legR', 'hip') },
                slot: { cloth: chain('upper'), face: hd, hair: hd, back: chain(), top: chain() } };   // 🔥 단계 조각 칸 (layers('…') 를 넣는 뼈대 그대로)
        }
        const DOLL_POSE_DEF = [0, 0, 0, 1, 1];                                  // [회전°, 가로, 세로, 가로배율, 세로배율]
        const DOLL_POSE_LIM = [[-120, 120], [-60, 60], [-60, 60], [0.3, 2], [0.3, 2]];
        const DOLL_MAX_POSES = 12;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['doll-pose'] = true;
