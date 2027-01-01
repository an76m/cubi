/* 말랑달콤 다이어리 - js/doll-render.js
   🖼 인형 한 장 그리기 (dollSVG)
   쓰는 부품 : doll-pose · doll-parts · doll-body · doll-vec */

        /* ---------- 직접 그린 조각 (어려움 버전) ---------- */
        /* ✒ 베지어 노드 (dollcraft_vector_studio.html 그대로 · 노드 = { x, y, inX, inY, outX, outY, smooth } · 인형돌 칸 300 × 470 · 가운데 150) */
        function dollNodesD(nodes, closed = true) {
            if (!nodes || nodes.length === 0) return '';
            let d = `M ${nodes[0].x.toFixed(1)} ${nodes[0].y.toFixed(1)}`;
            for (let i = 1; i < nodes.length; i++) { const p = nodes[i - 1], c = nodes[i]; d += ` C ${p.outX.toFixed(1)} ${p.outY.toFixed(1)}, ${c.inX.toFixed(1)} ${c.inY.toFixed(1)}, ${c.x.toFixed(1)} ${c.y.toFixed(1)}`; }
            if (closed && nodes.length > 1) { const p = nodes[nodes.length - 1], c = nodes[0]; d += ` C ${p.outX.toFixed(1)} ${p.outY.toFixed(1)}, ${c.inX.toFixed(1)} ${c.inY.toFixed(1)}, ${c.x.toFixed(1)} ${c.y.toFixed(1)} Z`; }
            return d;
        }
        function dollLayerSVG(L, i) {
            if (L.hidden) return '';
            return `<g data-li="${i}" transform="translate(${L.tx || 0} ${L.ty || 0})" opacity="${L.op ?? 1}"><path d="${dollNodesD(L.nodes, L.closed)}" fill="${L.nf ? 'none' : L.fill}" stroke="${L.ns ? 'none' : L.stroke}" stroke-width="${L.w}" stroke-linecap="round" stroke-linejoin="round"/></g>`;
        }
        /* ---------- 인형 전체 SVG ----------
           opts.bg    : 배경 그리기 (인형방·자랑 카드) / false면 투명 (일기에 붙일 때)
           opts.crop  : 인형 둘레만 잘라내기 (일기 스티커용)
           opts.pfx   : 무늬 id 앞머리 (한 화면에 인형이 여러 개일 때 겹치지 않게)
           opts.upto  : 다시보기용 (몇 번째 조각까지 그릴지)
           opts.hop   : 💕 콩 한 번 뛰기 (인형방에서 콕 눌렀을 때 · live 와 같이)
           opts.live  : ✨ 살아 움직이기 (숨쉬기 · 눈 깜빡 · 고개 살랑 · 머리카락 살랑 · SVG 안의 SMIL 이라 <img> 로 붙여도 움직여요)
                        '움직임 줄이기'를 켠 기기에서는 가만히 있어요 */
        function dollSVG(D, opts = {}) {
            const pfx = opts.pfx || 'dl', defs = [], P = dollParts(D, pfx, defs, !!opts.baseEdit, !!opts.noShade);
            if (opts.tag) Object.entries(DOLL_EASY_FN).forEach(([k, fs]) => fs.forEach(n => { const f = P[n]; if (f) P[n] = (...a) => { const o = f(...a); return o ? `<g data-easy="${k}">${o}</g>` : o; }; }));   // ✒️ 벡터 경로로 변환 = 쉬움 요소마다 표시 (dollEasyVec)
            const PK = 1 / DOLL_ART_K;
            ['top', 'bottom', 'dress'].forEach(p => defs.push(dollPatternDef(`${pfx}-pat-${p}`, D.cloth[p], PK)));
            defs.push(`<filter id="${pfx}-soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6"/></filter>`,
                `<filter id="${pfx}-blush" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="12"/></filter>`,
                `<linearGradient id="${pfx}-shade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5a3040" stop-opacity=".16"/><stop offset=".22" stop-color="#5a3040" stop-opacity="0"/><stop offset=".78" stop-color="#5a3040" stop-opacity="0"/><stop offset="1" stop-color="#5a3040" stop-opacity=".16"/></linearGradient>`);
            const upto = opts.upto == null ? D.layers.length : opts.upto;
            const layers = slot => `<g class="dl-slot" data-slot="${slot}">${D.layers.map((L, i) => (i < upto && L.slot === slot) ? dollLayerSVG(L, i) : '').join('')}</g>`;
            const A = s => s ? `<g transform="translate(${DOLL_ART_X.toFixed(2)} 0) scale(${DOLL_ART_K.toFixed(5)})">${s}</g>` : '';
            const dress = D.dress !== 'none', tucked = !['hoodie', 'cardigan'].includes(D.top);
            const top = !dress && D.top !== 'none' ? P.topWear() : '';
            const topSleeves = !dress && D.top !== 'none' ? P.sleeves(D.cloth.top.sleeve, P.fillOf('top'), D.cloth.top.color, D.cloth.top.slen) : '';
            /* 칠한 것을 그 모양 안에만 보이게 : 모양을 흰색(보임) · 검은색(가림)으로 바꾼 가리개 */
            defs.push(`<filter id="${pfx}-wh"><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0"/></filter>`,
                `<filter id="${pfx}-bk"><feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"/></filter>`);
            const mask = (id, inner) => { defs.push(`<mask id="${pfx}-${id}" maskUnits="userSpaceOnUse" x="-100" y="-100" width="500" height="700">${A(inner)}</mask>`); return `mask="url(#${pfx}-${id})"`; };
            const wh = s => `<g filter="url(#${pfx}-wh)">${s}</g>`, bk = s => `<g filter="url(#${pfx}-bk)">${s}</g>`;
            /* 💇 머리 : 기르기 · 빗질은 귀 아래(DOLL_HAIR_TOP)부터 · 자르기는 그 높이 아래를 잘라내요 */
            const cutClip = (id, y) => { defs.push(`<clipPath id="${pfx}-${id}"><rect x="-400" y="-400" width="1700" height="${y + 400}"/></clipPath>`); return `clip-path="url(#${pfx}-${id})"`; };
            const HT = DOLL_HAIR_TOP;
            /* ✨ 움직임 : 겉 g 에 animateTransform 만 (같은 시간이라 나눠 그린 조각끼리 맞춰 움직여요) */
            const MO = D.motion || {}, MK = MO.k || [];
            const liveOK = !!opts.live && !(typeof matchMedia === 'function' && calmMotion());
            /* 👀 눈 · 눈썹 · 입 세부 : 왼 · 오른쪽을 따로 (가운데 426 기준 반쪽씩) 옮기고 · 키우고 · 벌려요 (바탕 그림 칸 · 위치 · 간격은 인형돌 px → 바탕 칸) */
            const F = D.face || DOLL_MANNEQUIN.face, PXA = v => v / DOLL_ART_K;
            const fxPair = (key, lc, rc, s, gap, dy, tl = 0) => str => {
                if (!str || (s === 1 && !gap && !dy && !tl)) return str;
                defs.push(`<g id="${pfx}-fx${key}">${str}</g>`, `<clipPath id="${pfx}-fx${key}L"><rect x="-300" y="-300" width="726" height="2400"/></clipPath>`, `<clipPath id="${pfx}-fx${key}R"><rect x="426" y="-300" width="900" height="2400"/></clipPath>`);
                return [[-1, lc], [1, rc]].map(([sd, c]) => `<g transform="translate(${dN(c[0] + sd * PXA(gap))} ${dN(c[1] + PXA(dy))}) ${tl ? ` rotate(${-sd * tl})` : ''} scale(${s}) translate(${-c[0]} ${-c[1]})"><use xlink:href="#${pfx}-fx${key}" clip-path="url(#${pfx}-fx${key}${sd < 0 ? 'L' : 'R'})"/></g>`).join('');
            };
            const fxN = { n: 0 };
            const FX = {
                eye: s => fxPair('e' + (fxN.n++), [316, 474], [536, 474], F.eyeS, F.eyeGap, F.eyeY, F.eyeTilt)(s),   // ↗ 기울기 = 왼쪽 + · 오른쪽 거울 (atelier eyeTilt × dir)
                brow: s => fxPair('b' + (fxN.n++), [321, 355], [531, 355], F.browS, F.browGap, F.browY, F.browTilt)(s),
                mouth: s => (!s || (F.mouthS === 1 && !F.mouthY)) ? s : `<g transform="translate(426 ${dN(555 + PXA(F.mouthY))}) scale(${F.mouthS}) translate(-426 -555)">${s}</g>`
            };
            if (opts.bare) Object.assign(P, { eyes: () => '', brows: () => '', mouth: () => '', makeup: () => '', eyeMakeup: () => '', glasses: () => '' });   // 🧍 체형·피부 단계 = 몸 · 피부만
            const SH = !opts.noShape && dollShapeOn(D) ? D.shape : null;                            // 📐 얼굴 · 몸 비율 (뼈대 배율 · 뼈대 그림 길로)
            const rig = !!opts.pose || !!SH || (MO.s === 'custom' && MK.length >= 2 && liveOK);      // 🦴 직접 만든 움직임 (또는 편집기의 정지 포즈 미리보기 · 📐 비율)
            const rigLive = rig && liveOK && !opts.pose;
            const live = liveOK && !opts.pose && (!rig || MO.i !== 0);                               // 기본 숨쉬기 · 깜빡임 · 머리카락 살랑
            const ease = n => `calcMode="spline" keyTimes="${[...Array(n)].map((_, i) => dN(i / (n - 1))).join(';')}" keySplines="${Array(n - 1).fill('.45 0 .55 1').join(';')}"`;
            const anim = (type, values, dur, extra = ease(values.split(';').length)) => `<animateTransform attributeName="transform" type="${type}" values="${values}" dur="${dur}s" repeatCount="indefinite" ${extra}/>`;
            const around = (x, y, a, s) => live ? `<g transform="translate(${x} ${y})"><g>${a}<g transform="translate(${-x} ${-y})">${s}</g></g></g>` : s;
            /* 💃 움직임 스타일 (D.motion) : 정해진 표(DOLL_MOVES)에서 값을 꺼내 속도 · 세기만 맞춰요 */
            const MV = DOLL_MOVES[MO.s] || DOLL_MOVES.idle, MS = rig ? 1 : (MO.v || 1), MA = rig ? 1 : (MO.a || 1);
            const r2 = v => Math.round(v * 100) / 100, tt = t => r2(t / MS);
            const NX = dN(DOLL_ART_X + 426 * DOLL_ART_K), NY = dN(650 * DOLL_ART_K);
            const nod = s => s && live && !rig ? `<g>${anim('rotate', MV.nod.map(a => `${r2(a * MA)} ${NX} ${NY}`).join(';'), tt(MV.nodT))}${s}</g>` : s;   // 고개 살랑 (목이 축)
            const blink = s => ['basic', 'sparkle', 'heart'].includes(D.eyes) ? around(0, 476, anim('scale', MV.blink.vals, tt(MV.blinkT), `keyTimes="${MV.blink.kt}"`), s) : s;   // 눈 깜빡
            let hb = P.hairBack();
            if (hb) {
                if (D.hairGrow !== 1 || D.hairSway || live) {
                    defs.push(`<clipPath id="${pfx}-hUp"><rect x="-400" y="-400" width="1700" height="${HT + 402}"/></clipPath><clipPath id="${pfx}-hDn"><rect x="-400" y="${HT - 1}" width="1700" height="3000"/></clipPath>`);
                    hb = `<g clip-path="url(#${pfx}-hUp)">${hb}</g><g clip-path="url(#${pfx}-hDn)">${around(426, HT, anim('skewX', MV.hair.map(a => r2(a * MA)).join(';'), tt(MV.hairT)), `<g transform="translate(426 ${HT}) skewX(${dN(-D.hairSway * 16)}) scale(1 ${D.hairGrow}) translate(-426 -${HT})">${hb}</g>`)}</g>`;   // 귀 아래만 살랑
                }
                if (D.hairCut < 1844) hb = `<g ${cutClip('hCut', D.hairCut)}>${hb}</g>`;
            }
            let hf = P.hairFront();
            if (hf && Math.min(D.bangCut, D.hairCut) < 1844) hf = `<g ${cutClip('fCut', Math.min(D.bangCut, D.hairCut))}>${hf}</g>`;
            let tip = '';
            if (D.hairTipA > 0 && (hb || hf)) {
                const y0 = HT * DOLL_ART_K, y1 = dollHairEnd(D) * DOLL_ART_K;
                defs.push(`<linearGradient id="${pfx}-hTip" gradientUnits="userSpaceOnUse" x1="0" y1="${dN(y0 - 30)}" x2="0" y2="${dN(Math.max(y0 + 10, y1))}"><stop offset=".25" stop-color="${D.hairTip}" stop-opacity="0"/><stop offset="1" stop-color="${D.hairTip}" stop-opacity="${D.hairTipA}"/></linearGradient>`);
                tip = `<rect x="-60" y="-60" width="420" height="600" fill="url(#${pfx}-hTip)"/>`;
            }
            const dye = (s, id) => s && (tip || D.hairPaint.length) ? `<g ${mask(id, wh(s))}>${tip}${dollPaintSVG(D.hairPaint)}</g>` : '';
            /* ---------- 🦴 직접 만든 움직임 : 부위(뼈대)마다 따로 움직이게 조각내서 그려요 ----------
               조각마다 '위 뼈대 → 아래 뼈대' 순서로 겉 g 를 겹쳐 싸요 (같은 시간표라 서로 맞춰 움직여요) */
            function rigBody() {
                const DEF = DOLL_POSE_DEF, RV = MO.v || 1, RA = MO.a || 1, T = MO.T || 2.4, DUR = r2(T / RV);
                const f4 = v => Math.round(v * 10000) / 10000;
                const amp = p => [p[0] * RA, p[1] * RA, p[2] * RA, Math.max(0.1, 1 + (p[3] - 1) * RA), Math.max(0.1, 1 + (p[4] - 1) * RA)];
                const isDef = p => p.every((x, i) => x === DEF[i]);
                const boneG = {};
                const kt = rigLive ? [...MK.map(q => f4(q.t / T)), 1].join(';') : '', spl = Array(MK.length).fill('.42 0 .58 1').join(';');
                DOLL_BONES.forEach(b => {
                    const sg = b.side === 1 ? -1 : 1;
                    if (!rigLive) {
                        const p = opts.pose && opts.pose[b.id];
                        if (p && !isDef(p)) boneG[b.id] = { attr: ` transform="translate(${r2(p[1] * sg)} ${r2(p[2])}) rotate(${r2(p[0] * sg)}) scale(${p[3]} ${p[4]})"`, an: '' };
                        return;
                    }
                    const pv = MK.map(q => amp(q.p[b.id] || DEF));
                    if (pv.every(p => p.every((x, i) => Math.abs(x - DEF[i]) < 1e-6))) return;
                    pv.push(pv[0]);
                    const mk = (type, vals) => `<animateTransform attributeName="transform" type="${type}" additive="sum" values="${vals}" keyTimes="${kt}" calcMode="spline" keySplines="${spl}" dur="${DUR}s" repeatCount="indefinite"/>`;
                    let an = '';
                    if (pv.some(p => p[1] || p[2])) an += mk('translate', pv.map(p => `${r2(p[1] * sg)} ${r2(p[2])}`).join(';'));
                    if (pv.some(p => p[0])) an += mk('rotate', pv.map(p => r2(p[0] * sg)).join(';'));
                    if (pv.some(p => p[3] !== 1 || p[4] !== 1)) an += mk('scale', pv.map(p => `${r2(p[3])} ${r2(p[4])}`).join(';'));
                    boneG[b.id] = { attr: '', an };
                });
                /* 📐 비율 = 뼈대마다 배율 (포즈 안쪽 · 아래 뼈대는 위 뼈대 배율을 물려받아서 되돌려요) · 몸통 · 다리는 허리선(바탕 1040)이 축 */
                const shapeG = {};
                if (SH) {
                    const G = dollShapeScales(SH); Object.keys(G).forEach(id => { shapeG[id] = { p: dA2(G[id].p[0], G[id].p[1]), s: G[id].s }; });
                }
                const W = (id, str) => {
                    if (!str) return '';
                    for (let b = DOLL_BONE[id]; b; b = DOLL_BONE[b.up]) {
                        const q = shapeG[b.id];
                        if (q) str = `<g transform="translate(${dPt(q.p)}) scale(${f4(q.s[0])} ${f4(q.s[1])}) translate(${dN(-q.p[0])} ${dN(-q.p[1])})">${str}</g>`;
                        const g = boneG[b.id];
                        if (g) str = `<g transform="translate(${dPt(b.pv)})"><g${g.attr}>${g.an}<g transform="translate(${dN(-b.pv[0])} ${dN(-b.pv[1])})">${str}</g></g></g>`;
                    }
                    return str;
                };
                /* 📐 발 자리 = 다리 길이 · 키를 바꾸면 발이 내려가요 → 그림자도 발 밑으로 · 끝에 전체를 발이 처음 자리(1802)에 오게 · 칸보다 크면 줄여요 */
                const { FEET, fs } = dollShapeFit(SH);
                const Z = [], put = (id, str) => { if (!str) return; const l = Z[Z.length - 1]; if (l && l[0] === id) l[1] += str; else Z.push([id, str]); };
                const use = (id, clip) => `<use xlink:href="#${pfx}-${id}"${clip ? ` clip-path="url(#${pfx}-${clip})"` : ''}/>`;
                const grp = (id, str) => defs.push(`<g id="${pfx}-${id}">${str}</g>`);
                const rect = (id, x0, y0, x1, y1) => { defs.push(`<clipPath id="${pfx}-${id}"><rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}"/></clipPath>`); return id; };
                const poly = (id, pts) => { defs.push(`<clipPath id="${pfx}-${id}"><polygon points="${pts.map(dPt).join(' ')}"/></clipPath>`); return id; };
                const SIDE = s => s < 0 ? [-100, 426] : [426, 1000], K = s => s < 0 ? 'L' : 'R';
                /* 몸통 */
                const lowerStr = dress ? P.dressWear('skirt') : (D.bottom === 'skirt' || D.bottom === 'suspender' ? P.bottomWear() : '');
                const pantsStr = !dress && D.bottom === 'pants' ? P.bottomWear() : '';
                const frontStr = (dress ? P.dressWear('top', true) : (tucked ? '' : top) + P.straps()) + P.tie();
                const sl = P.outfitSleeve(-1) + P.outfitSleeve(1);
                put('root', A(`<ellipse cx="426" cy="${dN(FEET)}" rx="240" ry="30" fill="#000" opacity=".08"/>`) + layers('back'));
                put('hairB', A(hb) + dye(hb, 'mHB'));
                put('head', A(SH && (SH.earS !== 1 || SH.earY || SH.earGap) ? (() => {   // 📐 귀 크기 · 위치 · 간격 (왼 · 오른 귀 따로 · 귀 가운데가 축)
                    grp('eS', P.skinArt('ears'));
                    return [-1, 1].map(s => { const m = dollEarXf(SH, s); return `<g transform="matrix(${m[0]} 0 0 ${m[1]} ${dN(m[2])} ${dN(m[3])})">${use('eS', rect('e' + (s < 0 ? 'L' : 'R'), s < 0 ? -200 : 426, -200, s < 0 ? 426 : 1100, 2100))}</g>`; }).join('');
                })() : P.skinArt('ears')));
                put('upper', A(P.hood() + P.skinArt('body')));
                /* 다리 : 허벅지 · 종아리(무릎 아래) */
                grp('lS', P.skinArt('legs'));
                [-1, 1].forEach(s => {
                    const [x0, x1] = SIDE(s), k = K(s);
                    put('leg' + k, A(use('lS', rect('lu' + k, x0, 1000, x1, 1424))));
                    put('shin' + k, A(use('lS', rect('ls' + k, x0, 1410, x1, 2000)) + P.shoes(s)));
                });
                put('skirt', A(lowerStr.indexOf('<') >= 0 && dress ? lowerStr : ''));
                if (!dress) {
                    put('upper', A(tucked ? top : ''));
                    put('skirt', A(D.bottom === 'skirt' || D.bottom === 'suspender' ? lowerStr : ''));
                    if (pantsStr) {
                        grp('pn', pantsStr);
                        put('hip', A(use('pn', rect('ph', -100, 900, 1000, 1060))));
                        [-1, 1].forEach(s => {
                            const [x0, x1] = SIDE(s), k = K(s);
                            put('leg' + k, A(use('pn', rect('pu' + k, x0, 1040, x1, 1424))));
                            put('shin' + k, A(use('pn', rect('ps' + k, x0, 1410, x1, 2000))));
                        });
                    }
                }
                /* 팔 : 어깨 → 팔꿈치 (소매가 있으면 옷 위에 · 없으면 옷 아래에) */
                grp('aS', P.skinArt('arms'));
                [-1, 1].forEach(s => {
                    const [x0, x1] = SIDE(s), k = K(s);
                    /* 바탕 그림 팔에 붙어 있는 떨어진 가는 조각(겨드랑이 쪽)은 팔이 움직이면 따로 보여서 잘라내요 */
                    const hole = [[270, 912], [330, 912], [330, 1010], [250, 1010]].map(pt => s < 0 ? pt : dMx(pt));
                    defs.push(`<clipPath id="${pfx}-ax${k}"><path clip-rule="evenodd" d="M-200 -200H1200V2200H-200ZM${hole.map(dPt).join('L')}Z"/></clipPath>`);
                    grp('a' + k, `<g clip-path="url(#${pfx}-${rect('as' + k, x0, -100, x1, 2000)})"><g clip-path="url(#${pfx}-ax${k})">${use('aS')}</g></g>` + P.outfitSleeve(s));
                });
                const arms = () => [-1, 1].forEach(s => {
                    const e = DOLL_ELBOW(s), c = e.c, d = e.d, n = [-d[1], d[0]], k = K(s);
                    const q = (a, b) => [c[0] + n[0] * a + d[0] * b, c[1] + n[1] * a + d[1] * b];
                    put('arm' + k, A(use('a' + k, poly('au' + k, [q(-900, 16), q(900, 16), q(900, -2500), q(-900, -2500)]))));
                    put('fore' + k, A(use('a' + k, poly('af' + k, [q(-900, 0), q(900, 0), q(900, 2500), q(-900, 2500)]))));
                });
                if (!sl) arms();
                put('upper', A(frontStr));
                if (sl) arms();
                if (D.paint.length) put('upper', `<g ${mask('mCl', wh(lowerStr + (dress ? '' : (tucked ? top : '') + pantsStr) + frontStr))}${opts.tag ? ' data-easy="deco"' : ''}>${dollPaintSVG(D.paint)}</g>`);
                if (D.patch.length) put('upper', `<g class="dl-patches"${opts.tag ? ' data-easy="deco"' : ''}>${D.patch.map(dollPatchSVG).join('')}</g>`);
                put('upper', layers('cloth') + layers('deco'));
                /* 머리 */
                put('head', A(P.skinArt('head')));   // 👀 눈을 옮기면 눈 둘레 선도 같이
                put('eyes', A(FX.eye(blink(P.eyes()))));
                put('mouth', A(FX.mouth(P.mouth())));
                put('head', A(P.makeup() + FX.eye(P.eyeMakeup())) + layers('face') + A(P.glasses()));
                put('hairF', A(hf) + dye(hf, 'mHF'));
                put('brow', A(FX.brow(P.brows())));
                put('head', layers('hair'));
                put('acc', A(P.accessories()));
                put('root', layers('top'));
                const out = Z.map(([id, str]) => W(id, str)).join('');
                if (!SH) return out;
                const fp = dA2(426, 1802), dy = (1802 - FEET) * DOLL_ART_K;   // 📐 칸 안에 (dollShapeFit)
                return `<g transform="translate(${dPt(fp)}) scale(${f4(fs)}) translate(${dN(-fp[0])} ${dN(-fp[1] + dy)})">${out}</g>`;
            }
            let body;
            if (rig) {
                body = rigBody();
            } else {
            /* 👗 옷 (팔 앞 · 뒤) */
            const clothBack = P.shoes() + (dress ? P.dressWear('skirt') : (tucked ? top : '') + P.bottomWear());
            const clothFront = (dress ? P.dressWear('top') : (tucked ? '' : top) + topSleeves + P.straps()) + P.tie();
            body = A('<ellipse cx="426" cy="1802" rx="240" ry="30" fill="#000" opacity=".08"/>');
            body += layers('back');
            body += nod(A(hb) + dye(hb, 'mHB'));
            body += A(P.hood() + P.skinArt('ears') + P.skinArt('body') + P.skinArt('legs') + clothBack + P.skinArt('arms') + clothFront);
            if (D.paint.length) body += `<g ${mask('mCl', wh(clothBack) + bk(P.skinArt('arms')) + wh(clothFront))}>${dollPaintSVG(D.paint)}</g>`;
            if (D.patch.length) body += `<g class="dl-patches">${D.patch.map(dollPatchSVG).join('')}</g>`;
            body += layers('cloth') + layers('deco');
            body += nod(A(P.skinArt('head') + FX.eye(blink(P.eyes())) + FX.mouth(P.mouth()) + P.makeup() + FX.eye(P.eyeMakeup())) + layers('face') +
                A(P.glasses() + hf) + dye(hf, 'mHF') + A(FX.brow(P.brows())) + layers('hair') + A(P.accessories()));
            body += layers('top');
            }
            if (live) body = around(150, 462, anim('scale', MV.breath.map(([x, y]) => `${r2(1 + (x - 1) * MA)} ${r2(1 + (y - 1) * MA)}`).join(';'), tt(MV.breathT)), body);   // 숨쉬기 (발이 축)
            if (live && MV.rot) body = around(150, 462, anim('rotate', MV.rot.map(a => `${r2(a * MA)} 0 0`).join(';'), tt(MV.rotT)), body);   // 몸 기울이기 (발이 축)
            if (live && MV.mv) body = `<g>${anim('translate', MV.mv.map(([x, y]) => `${r2(x * MA)} ${r2(y * MA)}`).join(';'), tt(MV.mvT))}${body}</g>`;   // 통통 · 춤 (몸 전체 이동)
            if (live && opts.hop) body = `<g>${anim('translate', '0 0;0 -16;0 0;0 -5;0 0', 0.7, 'keyTimes="0;.3;.6;.8;1" repeatCount="1"').replace('repeatCount="indefinite" ', '')}${body}</g>`;   // 💕 콩 뛰기 (한 번)
            if (D.flip) body = `<g transform="translate(${DOLL_W} 0) scale(-1 1)">${body}</g>`;
            const vb = opts.crop ? (rig ? '0 -12 300 482' : '46 0 208 470') : `0 0 ${DOLL_W} ${DOLL_H}`;   // 직접 만든 움직임은 팔다리가 넓게 움직여서 옆을 덜 잘라요
            const bg = opts.bg === false ? '' : `<rect x="-200" y="-200" width="700" height="900" fill="${D.bgColor}"/>`;   // 🎨 배경 색 (12-12)
            return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="${vb}"${opts.attrs ? ' ' + opts.attrs : ''}><defs>${defs.join('')}</defs>${bg}${body}</svg>`;
        }
        function dollDataUrl(D, opts) { return svgData(dollSVG(D, opts)); }

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['doll-render'] = true;
