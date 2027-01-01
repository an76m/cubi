/* 말랑달콤 다이어리 - js/doll-parts.js
   👗 인형 부위 그리기 : 머리 · 옷 · 무늬 · 칠한 것
   쓰는 부품 : doll-body · doll-pose */

        const dPt = p => `${dN(p[0])} ${dN(p[1])}`;
        const dMx = p => [852 - p[0], p[1]];
        /* 점들을 부드럽게 잇는 곡선 (지금 위치가 pts[0]) */
        function dCurveTo(pts) {
            let d = '';
            for (let i = 0; i < pts.length - 1; i++) {
                const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
                d += ` C${dPt([p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6])} ${dPt([p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6])} ${dPt(p2)}`;
            }
            return d;
        }
        const dLine = pts => pts.map(p => ' L' + dPt(p)).join('');
        function dOff(p, from, e) { const dx = p[0] - from[0], dy = p[1] - from[1], n = Math.hypot(dx, dy) || 1; return [p[0] + dx / n * e, p[1] + dy / n * e]; }
        function dollPatternDef(id, c, k = 1) {
            const s = Math.round((7 + 8 * c.patSize) * k), h = s / 2, p = c.patColor, base = c.color || c.fill;
            let inner = `<rect width="${s}" height="${s}" fill="${base}"/>`, rot = '';
            switch (c.pat) {
                case 'diag': inner += `<rect width="${h}" height="${s}" fill="${p}"/>`; rot = ' patternTransform="rotate(45)"'; break;
                case 'stripe': inner += `<rect width="${s}" height="${h * 0.8}" fill="${p}"/>`; break;
                case 'dot': inner += [[h, h], [0, 0], [s, 0], [0, s], [s, s]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${s * 0.17}" fill="${p}"/>`).join(''); break;
                case 'check': inner += `<rect width="${h}" height="${s}" fill="${p}" opacity=".55"/><rect width="${s}" height="${h}" fill="${p}" opacity=".55"/>`; break;
                case 'heart': inner += `<path transform="translate(${h} ${h}) scale(${s / 20})" d="M0 5 C-8 -1 -6 -8 0 -4 C6 -8 8 -1 0 5Z" fill="${p}"/>`; break;
                case 'flower': inner += `<g transform="translate(${h} ${h}) scale(${s / 22})" fill="${p}"><circle cy="-4" r="3"/><circle cx="3.8" cy="-1.2" r="3"/><circle cx="2.4" cy="3.3" r="3"/><circle cx="-2.4" cy="3.3" r="3"/><circle cx="-3.8" cy="-1.2" r="3"/><circle r="2" fill="${base}"/></g>`; break;
                case 'star': inner += `<path transform="translate(${h} ${h}) scale(${s / 22})" d="M0 -6 L1.8 -1.8 L6 -1.6 L2.7 1.1 L3.8 5.4 L0 3 L-3.8 5.4 L-2.7 1.1 L-6 -1.6 L-1.8 -1.8Z" fill="${p}"/>`; break;
            }
            return `<pattern id="${id}" width="${s}" height="${s}" patternUnits="userSpaceOnUse"${rot}>${inner}</pattern>`;
        }
        /* 인형 그림 하나 만들기 : 그리는 동안만 쓰는 도우미들을 한데 묶음 (좌표는 바탕 그림 853 × 1844 칸) */
        /* ---------- ✂️ 재단 기준 (그리기 · 인형방 손잡이 공용 · 바탕 그림 칸) ---------- */
        const DOLL_SKIRT = {
            skirt:    { wy: 975, base: 1060, range: 360, flare: 0.42 },
            aline:    { wy: 962, base: 1100, range: 420, flare: 0.5 },
            princess: { wy: 962, base: 1150, range: 380, flare: 0.85, petticoat: true },
            hanbok:   { wy: 850, base: 1500, range: 260, flare: 0.5 }
        };
        const dollTopHem = len => Math.round(880 + len * 220);
        const dollPantsHem = len => Math.min(1770, 1180 + len * 590);
        const DOLL_HAIR_END = { long: 1060, bob: 690, twin: 952, pony: 842, bun: 640, short: 640 };   // 뒷머리 원래 끝
        const DOLL_HAIR_TOP = 470;                                                                   // 이 아래부터 기르기 · 빗질
        const dollHairEnd = D => D.hairBack === 'none' ? 600 : Math.min(D.hairCut, DOLL_HAIR_TOP + (DOLL_HAIR_END[D.hairBack] - DOLL_HAIR_TOP) * D.hairGrow);
        /* ---------- 🖌️ 칠한 것 · 🧷 붙인 것 (300 × 470 칸) ---------- */
        function dollStampPath(k) {
            switch (k) {
                case 'heart': return 'M0 4 C-7 -1 -5.5 -7 0 -3.5 C5.5 -7 7 -1 0 4Z';
                case 'star': return 'M0 -6 L1.8 -1.9 L6 -1.9 L2.6 0.8 L3.8 5 L0 2.5 L-3.8 5 L-2.6 0.8 L-6 -1.9 L-1.8 -1.9Z';
                case 'flower': return 'M0 -2.2 C-1.6 -7 1.6 -7 0 -2.2Z M2.1 -0.7 C6.8 -2.3 7.8 0.8 2.1 -0.7Z M1.3 1.8 C4.2 5.9 1.6 7.8 1.3 1.8Z M-1.3 1.8 C-1.6 7.8 -4.2 5.9 -1.3 1.8Z M-2.1 -0.7 C-7.8 0.8 -6.8 -2.3 -2.1 -0.7Z M0 -1.6 A1.6 1.6 0 1 0 0.01 -1.6Z';
                case 'sparkle': return 'M0 -6 Q0.8 -0.8 6 0 Q0.8 0.8 0 6 Q-0.8 0.8 -6 0 Q-0.8 -0.8 0 -6Z';
                default: return 'M0 -3 A3 3 0 1 0 0.01 -3Z';
            }
        }
        function dollPaintSVG(list) {
            return list.map(q => q.t === 's'
                ? `<path transform="translate(${q.x} ${q.y}) scale(${q.s})" d="${dollStampPath(q.k)}" fill="${q.c}"/>`
                : q.pts.length === 1 ? `<circle cx="${q.pts[0][0]}" cy="${q.pts[0][1]}" r="${q.w / 2}" fill="${q.c}" opacity="${q.op}"/>`
                : `<polyline points="${q.pts.map(p => p.join(',')).join(' ')}" fill="none" stroke="${q.c}" stroke-width="${q.w}" stroke-linecap="round" stroke-linejoin="round" opacity="${q.op}"/>`).join('');
        }
        function dollPatchSVG(q, i) {
            const c = q.c, ln = dDark(c, 0.45), lt = dLight(c, 0.5), w = 'stroke-width="0.9" stroke-linejoin="round"';
            let g = '';
            switch (q.k) {
                case 'button': g = `<circle r="4" fill="${c}" stroke="${ln}" ${w}/><circle r="2.6" fill="none" stroke="${ln}" stroke-width=".5" opacity=".6"/>` + [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, y]) => `<circle cx="${x * 0.9}" cy="${y * 0.9}" r=".45" fill="${ln}"/>`).join(''); break;
                case 'heart': g = `<path d="M0 6 C-10 -1 -8 -10 0 -5 C8 -10 10 -1 0 6Z" fill="${c}" stroke="${ln}" ${w}/><path d="M0 4.6 C-8 -1 -6.6 -8.2 0 -3.9 C6.6 -8.2 8 -1 0 4.6Z" fill="none" stroke="${lt}" stroke-width=".6" stroke-dasharray="1.2 1"/>`; break;
                case 'star': g = `<path d="M0 -8 L2.4 -2.6 L8 -2.5 L3.5 1.1 L5 7 L0 3.6 L-5 7 L-3.5 1.1 L-8 -2.5 L-2.4 -2.6Z" fill="${c}" stroke="${ln}" ${w}/><circle cx="-1.6" cy="-1.6" r="1.1" fill="#fff" opacity=".6"/>`; break;
                case 'bow': g = `<path d="M0 0 C-4 -5 -10 -5 -9 0 C-10 5 -4 5 0 0Z M0 0 C4 -5 10 -5 9 0 C10 5 4 5 0 0Z M-1 0 L-4 8 L-1.5 7.4 L0 1 L1.5 7.4 L4 8 L1 0Z" fill="${c}" stroke="${ln}" ${w}/><circle r="2" fill="${lt}" stroke="${ln}" ${w}/>`; break;
                case 'lace': g = `<path d="M-14 -2 L14 -2 L14 1${[...Array(7)].map((_, j) => ` Q${12 - j * 4} 5 ${10 - j * 4} 1`).join('')} L-14 1Z" fill="${c}" stroke="${ln}" stroke-width=".6"/>` + [...Array(7)].map((_, j) => `<circle cx="${12 - j * 4}" cy="1.6" r=".7" fill="${ln}" opacity=".45"/>`).join(''); break;
                case 'pocket': g = `<path d="M-6 -5 L6 -5 L6 3 Q6 6 3 6 L-3 6 Q-6 6 -6 3Z" fill="${c}" stroke="${ln}" ${w}/><path d="M-6 -2.4 L6 -2.4" stroke="${ln}" stroke-width=".6"/><path d="M-4.8 -1.2 L4.8 -1.2 L4.8 3 Q4.8 4.8 3 4.8 L-3 4.8 Q-4.8 4.8 -4.8 3Z" fill="none" stroke="${lt}" stroke-width=".5" stroke-dasharray="1 .8"/>`; break;
                case 'flower': g = [0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-3.6" rx="2.6" ry="3.6" transform="rotate(${a})" fill="${c}" stroke="${ln}" stroke-width=".6"/>`).join('') + `<circle r="2.2" fill="#ffe08a" stroke="#d9a832" stroke-width=".6"/>`; break;
            }
            return `<g class="dl-patch" data-pi="${i}" transform="translate(${q.x} ${q.y}) rotate(${q.r}) scale(${q.s})">${g}</g>`;
        }
        function dollParts(D, pfx, defs, baseEdit, noShade) {
            const C = 426;
            const cl = part => D.cloth[part];
            const fillOf = part => cl(part).pat === 'none' ? cl(part).color : `url(#${pfx}-pat-${part})`;
            const lineOf = c => dDark(c, 0.45);
            const piece = (d, fill, color, extra = '') => `<path d="${d}" fill="${fill}" stroke="${lineOf(color)}" stroke-width="5" stroke-linejoin="round"${extra}/><path d="${d}" fill="url(#${pfx}-shade)"/>`;
            const clothPiece = (d, part) => piece(d, fillOf(part), cl(part).color);
            const both = f => f(-1) + f(1);

            /* ---------- 바탕 몸 (doll-art.js) ---------- */
            function art(name, map, clip) {
                const L = artOf(name);
                if (!L) return '';
                const cid = `${pfx}-c-${name}`;
                if (!defs.some(x => x.startsWith(`<clipPath id="${cid}">`))) defs.push(`<clipPath id="${cid}"><path d="${L[0][1]}"/></clipPath>`);
                const ln = f => (f === 2 || f === 3) && map === skin;              // ✏️ 피부 바탕의 선 조각
                const out = L.map(([c, d, f, w]) => {
                    const col = ln(f) ? lineCol('#' + c) : map('#' + c);
                    if (f === 3) return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${dN((w || 8) * (ln(f) ? D.lineW / DOLL_MANNEQUIN.lineW : 1))}" stroke-linecap="round" stroke-linejoin="round"/>`;   // 🧸 그린 인형 틀의 선 (12-13) · ✏️ 선 두께 = 굵기 × 비율
                    if (f === 2) return `<path d="${d}" fill="${col}" fill-rule="evenodd"/>`;
                    if (f === 1) return noShade ? '' : `<path d="${d}" fill="${col}" fill-rule="evenodd" filter="url(#${pfx}-soft)" clip-path="url(#${cid})"/>`;   // 🧸 기본몸 단계 = 명암 없이 (12-13)
                    return `<path d="${d}" fill="${col}" stroke="${col}" stroke-width="1" stroke-linejoin="round" fill-rule="evenodd"/>`;
                }).join('');
                return clip ? `<g clip-path="url(#${clip})">${out}</g>` : out;
            }
            const skin = c => dTone(c, D.skin);
            const UB = D.base ? dollBaseArt(D.base) : null;                       // 🧸 내 틀 (없는 부위 = 앱 기본 틀 · 공방에서 틀 그리는 중엔 안 그린 부위는 비워요)
            const artOf = name => (UB && UB[name]) || (baseEdit && D.base && DOLL_BASE_PARTS.includes(name) ? null : DOLL_ART[name]);
            /* ✏️ 선화 (dollcraft 외곽선 색상 · 선 두께) : 처음 값이면 바탕 그림 그대로 */
            const lineCol = c => D.lineColor === DOLL_MANNEQUIN.lineColor ? skin(c) : dToneFrom(c, DOLL_MANNEQUIN.lineColor, D.lineColor);
            const skinArt = name => art(name, skin);
            /* ---------- 얼굴 ---------- */
            const EYE_INK = '#3d1911';
            const arcEye = s => { const P = p => s < 0 ? p : dMx(p); return `<path d="M${dPt(P([262, 488]))} Q${dPt(P([314, 430]))} ${dPt(P([370, 482]))}" fill="none" stroke="${EYE_INK}" stroke-width="10" stroke-linecap="round"/><path d="M${dPt(P([264, 486]))} l${s * 18} -8" stroke="${EYE_INK}" stroke-width="7" stroke-linecap="round"/>`; };
            function eyes() {
                const star = (x, y, r) => `<path d="M${x} ${y - r} Q${x + r * 0.18} ${y - r * 0.18} ${x + r} ${y} Q${x + r * 0.18} ${y + r * 0.18} ${x} ${y + r} Q${x - r * 0.18} ${y + r * 0.18} ${x - r} ${y} Q${x - r * 0.18} ${y - r * 0.18} ${x} ${y - r}Z" fill="#fff"/>`;
                const heart = (x, y, k) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 8 C-14 -2 -11 -14 0 -7 C11 -14 14 -2 0 8Z" fill="#ff5c8a" stroke="#fff" stroke-width=".6"/>`;
                switch (D.eyes) {
                    case 'sparkle': return star(302, 452, 20) + star(526, 452, 20) + `<circle cx="340" cy="500" r="6" fill="#fff"/><circle cx="564" cy="500" r="6" fill="#fff"/>`;
                    case 'heart': return heart(322, 482, 2.4) + heart(530, 482, 2.4);
                    case 'smile': return arcEye(-1) + arcEye(1);
                    case 'wink': return arcEye(-1);
                    case 'sleepy': return both(s => { const P = p => s < 0 ? p : dMx(p); return `<path d="M${dPt(P([254, 466]))} Q${dPt(P([314, 452]))} ${dPt(P([376, 464]))}" fill="none" stroke="${EYE_INK}" stroke-width="10" stroke-linecap="round"/>`; });
                    default: return '';                                                // 기본 눈 = 예전 그림 영구삭제 (도련 12-13 · 새로 그려 넣을 자리)
                }
            }
            function brows() {
                const col = (D.face && D.face.browColor) || '#6e3f36';                    // 👀 눈썹 색 = 고른 색 (도련 12-12 '머리색 따라' 뺌)
                const br = (d, w) => both(s => `<path d="${s < 0 ? d : d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (m, x, y) => `${852 - x} ${y}`)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`);
                switch (D.brows) {
                    case 'none': return '';
                    case 'worried': return br('M288 370 Q322 360 354 342', 9);
                    case 'strong': return br('M284 350 Q322 348 358 370', 12);
                    default: return '';                                                // 기본 눈썹 = 예전 그림 영구삭제 (도련 12-13)
                }
            }
            function mouth() {
                const lipMix = c => D.lipA > 0 ? dMix(c, D.lip, D.lipA * 0.8) : c;
                switch (D.mouth) {
                    case 'smile': return `<path d="M404 546 Q426 572 448 546" fill="none" stroke="${lipMix('#9c4a48')}" stroke-width="6" stroke-linecap="round"/>`;
                    case 'open': return `<path d="M400 543 Q426 550 452 543 Q448 584 426 586 Q404 584 400 543Z" fill="${lipMix('#c84b5c')}" stroke="#9c4a48" stroke-width="4" stroke-linejoin="round"/><path d="M410 570 Q426 560 442 570 Q436 583 426 584 Q416 583 410 570Z" fill="#ff9aae"/>`;
                    case 'o': return `<ellipse cx="426" cy="558" rx="11" ry="14" fill="${lipMix('#c84b5c')}" stroke="#9c4a48" stroke-width="4"/>`;
                    case 'pout': return `<path d="M410 553 Q418 541 426 550 Q434 541 442 553 Q426 568 410 553Z" fill="${lipMix('#e8667e')}" stroke="#b44a5c" stroke-width="3" stroke-linejoin="round"/>`;
                    default: return (D.lipA > 0 ? `<ellipse cx="426" cy="555" rx="15" ry="6" fill="${D.lip}" opacity="${dN(D.lipA * 0.7)}" filter="url(#${pfx}-soft)"/>` : '');   // 기본 입 = 예전 그림 영구삭제 (도련 12-13) · 립 색만
                }
            }
            function eyeMakeup() {                                              // 👀 눈 둘레 화장 (섀도 · 속눈썹) = 눈과 같이 움직여요
                let o = '';
                if (D.shadowA > 0) o += both(s => { const P = p => s < 0 ? p : dMx(p); return `<path d="M${dPt(P([256, 470]))} Q${dPt(P([314, 386]))} ${dPt(P([378, 462]))} Q${dPt(P([316, 418]))} ${dPt(P([256, 470]))}Z" fill="${D.shadow}" opacity="${dN(D.shadowA)}" filter="url(#${pfx}-soft)"/>`; });
                return o + lashes();
            }
            function makeup() {
                let o = '';
                if (D.blushA > 0) o += `<g fill="${D.blush}" opacity="${dN(D.blushA * 0.75)}" filter="url(#${pfx}-blush)"><ellipse cx="304" cy="548" rx="50" ry="25"/><ellipse cx="548" cy="548" rx="50" ry="25"/></g>`;
                if (D.freckles) o += `<g fill="${dTone('#c98d72', D.skin)}" opacity=".7">${both(s => [[286, 520], [306, 532], [324, 520], [298, 546]].map(p => { const q = s < 0 ? p : dMx(p); return `<circle cx="${q[0]}" cy="${q[1]}" r="4"/>`; }).join(''))}</g>`;
                return o;
            }
            function lashes() {
                let o = '';
                if (D.lashes && !['smile'].includes(D.eyes)) o += both(s => { if (D.eyes === 'wink' && s < 0) return ''; const P = p => s < 0 ? p : dMx(p); return `<path d="M${dPt(P([262, 452]))} l${s * 22} -16 M${dPt(P([258, 468]))} l${s * 24} -5 M${dPt(P([270, 440]))} l${s * 14} -20" fill="none" stroke="${EYE_INK}" stroke-width="6" stroke-linecap="round"/>`; });
                return o;
            }

            /* ---------- 머리카락 ---------- */
            const HC = D.hairColor, HL = dDark(HC, 0.5), HD = dDark(HC, 0.22);
            defs.push(`<linearGradient id="${pfx}-hgF" gradientUnits="userSpaceOnUse" x1="0" y1="100" x2="0" y2="440"><stop offset="0" stop-color="${dLight(HC, 0.22)}"/><stop offset=".55" stop-color="${HC}"/><stop offset="1" stop-color="${HD}"/></linearGradient>`);
            defs.push(`<linearGradient id="${pfx}-hgB" gradientUnits="userSpaceOnUse" x1="0" y1="150" x2="0" y2="1060"><stop offset="0" stop-color="${HC}"/><stop offset="1" stop-color="${HD}"/></linearGradient>`);
            const hairSt = g => `fill="url(#${pfx}-${g})" stroke="${HL}" stroke-width="5" stroke-linejoin="round"`;
            const BANGS = {
                blunt: [[632, 382], [606, 350], [572, 338], [548, 346], [516, 336], [484, 344], [452, 334], [426, 342], [400, 334], [368, 344], [336, 336], [304, 346], [280, 338], [246, 350], [220, 382]],
                wispy: [[632, 382], [612, 330], [590, 362], [560, 272], [530, 356], [494, 266], [456, 352], [426, 256], [396, 352], [358, 266], [322, 356], [292, 272], [262, 362], [240, 330], [220, 382]],
                side: [[632, 384], [614, 376], [590, 372], [560, 330], [530, 350], [490, 300], [452, 318], [410, 268], [372, 286], [330, 240], [296, 262], [262, 226], [240, 300], [220, 382]],
                part: [[632, 384], [616, 356], [588, 318], [548, 262], [500, 216], [446, 194], [426, 208], [406, 194], [352, 216], [304, 262], [264, 318], [236, 356], [220, 384]],
                up: [[632, 384], [620, 320], [586, 254], [526, 208], [460, 192], [426, 194], [392, 192], [326, 208], [266, 254], [232, 320], [220, 384]],
                spiky: [[632, 382], [606, 330], [584, 372], [554, 300], [520, 368], [486, 290], [456, 372], [426, 286], [396, 372], [366, 290], [332, 368], [298, 300], [268, 372], [246, 330], [220, 382]]
            };
            function hairFront() {
                if (D.hairFront === 'none') return '';
                const edge = BANGS[D.hairFront], up = D.hairFront === 'up';
                const lockLen = up ? 470 : 600;
                const lockR = [[662, 400], [660, 470], [648, lockLen - 60], [622, lockLen]], lockRi = [[622, lockLen], [630, lockLen - 70], [634, 450], [636, 392]];
                const lockLi = [[216, 392], [218, 450], [222, lockLen - 70], [230, lockLen]], lockL = [[230, lockLen], [204, lockLen - 60], [192, 470], [190, 400]];
                let d = `M${dPt(lockL[0])}${dCurveTo(lockL)} C186 200 290 102 426 102 C562 102 666 200 662 400${dCurveTo(lockR)}${dCurveTo(lockRi)} L${dPt(edge[0])}`;
                d += D.hairFront === 'spiky' ? dLine(edge.slice(1)) : dCurveTo(edge);
                d += ` L${dPt(lockLi[0])}${dCurveTo(lockLi)}Z`;
                defs.push(`<clipPath id="${pfx}-hcF"><path d="${d}"/></clipPath>`);
                const tips = edge.filter((p, i) => i > 0 && i < edge.length - 1 && p[1] > edge[i - 1][1] && p[1] > edge[i + 1][1]);
                const strands = tips.map(p => `M${dPt([C + (p[0] - C) * 0.55, 170])} Q${dPt([C + (p[0] - C) * 0.9, (p[1] + 170) / 2])} ${dPt([p[0], p[1] - 14])}`).join(' ');
                return `<path d="${d}" ${hairSt('hgF')}/>` +
                    `<g clip-path="url(#${pfx}-hcF)"><path d="${strands} M214 420 Q206 500 226 ${lockLen - 20} M638 420 Q646 500 626 ${lockLen - 20}" fill="none" stroke="${HD}" stroke-width="4" stroke-linecap="round" opacity=".55"/>` +
                    `<path d="M262 236 Q426 150 590 236" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-dasharray="46 22" opacity=".28"/></g>`;
            }
            function hairBack() {
                if (D.hairBack === 'none') return '';
                const st = hairSt('hgB');
                const SHORT = 'M196 470 C188 330 260 112 426 110 C592 112 664 330 656 470 C652 560 624 606 586 618 C520 640 332 640 266 618 C228 606 200 560 196 470Z';
                const tie = (x, y) => `<circle cx="${x}" cy="${y}" r="22" fill="${D.accColor}" stroke="${dDark(D.accColor, 0.4)}" stroke-width="4"/><circle cx="${x - 6}" cy="${y - 7}" r="6" fill="#fff" opacity=".6"/>`;
                const strand = d => `<path d="${d}" fill="none" stroke="${HD}" stroke-width="4" stroke-linecap="round" opacity=".55"/>`;
                switch (D.hairBack) {
                    case 'long': return `<path ${st} d="M184 430 C180 290 252 102 426 100 C600 102 672 290 668 430 C676 560 700 660 704 780 C708 880 728 950 700 1010 C680 1050 640 1030 620 1050 C600 1070 560 1050 540 1060 L312 1060 C292 1050 252 1070 232 1050 C212 1030 172 1050 152 1010 C124 950 144 880 148 780 C152 660 176 560 184 430Z"/>` +
                        strand('M180 620 C170 760 180 880 160 980 M672 620 C682 760 672 880 692 980 M200 700 C200 820 220 920 210 1030 M652 700 C652 820 632 920 642 1030');
                    case 'bob': return `<path ${st} d="M184 440 C180 300 252 104 426 102 C600 104 672 300 668 440 C672 540 690 610 662 660 C640 696 590 688 560 664 C500 676 352 676 292 664 C262 688 212 696 190 660 C162 610 180 540 184 440Z"/>` +
                        strand('M196 520 C192 590 200 640 214 670 M656 520 C660 590 652 640 638 670');
                    case 'twin': return both(s => {
                        const P = d => s < 0 ? d : d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (m, x, y) => `${852 - x} ${y}`);
                        return `<path ${st} d="${P('M214 300 C140 320 116 420 136 520 C152 600 116 680 128 760 C138 840 108 900 150 952 C150 900 192 860 188 790 C184 720 216 650 208 570 C200 480 238 400 252 330Z')}"/>` +
                            strand(P('M188 380 C150 470 168 560 150 660 C140 760 150 840 140 900'));
                    }) + `<path ${st} d="${SHORT}"/>` + tie(222, 318) + tie(630, 318);
                    case 'pony': return `<path ${st} d="M560 160 C660 150 760 230 742 360 C730 450 770 540 744 640 C726 720 760 790 720 842 C716 780 690 740 694 680 C700 600 662 520 676 440 C690 340 640 250 560 220Z"/>` +
                        strand('M640 220 C710 300 700 420 712 520 C722 620 716 700 724 790') + `<path ${st} d="${SHORT}"/>` + tie(584, 196);
                    case 'bun': return `<circle cx="426" cy="96" r="84" ${st}/>` + strand('M372 84 Q426 30 478 88 Q456 136 410 116') + `<path ${st} d="${SHORT}"/>`;
                    default: return `<path ${st} d="${SHORT}"/>`;
                }
            }

            /* ---------- 옷 ---------- */
            const sleeveT = { short: 0.42, puff: 0.36, long: 0.78 };
            function sleeve(s, kind, fill, color, len) {
                if (!sleeveT[kind]) return '';
                const t1 = len || sleeveT[kind], N = 12, outer = [], inn = [];
                for (let k = 0; k <= N; k++) {
                    const t = t1 * k / N, a = dArm(s, t), e = kind === 'puff' ? 10 + 30 * Math.sin(Math.PI * Math.min(1, k / N * 1.05)) : 9;
                    outer.push(dOff(a.o, a.i, e));
                    if (t >= Math.min(0.3, t1 * 0.7)) inn.unshift(dOff(a.i, a.o, kind === 'puff' ? e * 0.6 : e));
                }
                const pit = [s < 0 ? 300 : 552, 872], top = [s < 0 ? 318 : 534, 700], cap = [s < 0 ? 318 : 534, 660], cc = [s < 0 ? 272 : 580, 652];
                const d = `M${dPt(cap)} Q${dPt(cc)} ${dPt(outer[0])}${dCurveTo(outer)} L${dPt(inn[0])}${dCurveTo(inn)} L${dPt(pit)} L${dPt(top)}Z`;
                const c1 = dArm(s, t1 - 0.035);
                const cuff = kind === 'puff'
                    ? `<path d="M${dPt(dOff(c1.o, c1.i, 12))} L${dPt(dOff(c1.i, c1.o, 8))}" stroke="${lineOf(color)}" stroke-width="4" fill="none"/>` +
                      [0.3, 0.5, 0.7].map(f => { const a = dArm(s, t1 * 0.84), b = dArm(s, t1 * 0.97); const p = [a.o[0] + (a.i[0] - a.o[0]) * f, a.o[1] + (a.i[1] - a.o[1]) * f], q = [b.o[0] + (b.i[0] - b.o[0]) * f, b.o[1] + (b.i[1] - b.o[1]) * f]; return `<path d="M${dPt(p)} L${dPt(q)}" stroke="${lineOf(color)}" stroke-width="3" opacity=".5"/>`; }).join('')
                    : `<path d="M${dPt(dOff(c1.o, c1.i, 9))} L${dPt(dOff(c1.i, c1.o, 9))}" stroke="${lineOf(color)}" stroke-width="4" fill="none"/>`;
                return piece(d, fill, color) + cuff;
            }
            /* 몸판 : 목 → 어깨 → 옆구리 → 밑단 */
            function bodice(hem, sleeveless, neck) {
                const L = [];
                for (let y = 900; y < hem; y += 25) L.push([dTorso(y)[0] - 8, y]);
                L.push([dTorso(hem)[0] - 8, hem]);
                const sh = sleeveless ? [[330, 672], [318, 700], [306, 790], [300, 880]] : [[296, 690], [290, 730], [296, 810], [300, 880]];
                const left = sh.concat(L), right = left.map(dMx).reverse();
                const nL = [386, 644], nR = [466, 644];
                const nk = neck === 'v' ? ` L426 760 L${dPt(nL)}` : neck === 'square' ? ` L460 700 L392 700 L${dPt(nL)}` : ` Q426 ${neck === 'deep' ? 730 : 704} ${dPt(nL)}`;
                return `M${dPt(nL)} Q${dPt([336, 644])} ${dPt(left[0])}${dCurveTo(left)} Q426 ${hem + 16} ${dPt(right[0])}${dCurveTo(right)} Q${dPt([516, 644])} ${dPt(nR)}${nk}Z`;
            }
            function skirt(part, len, o) {
                const wy = o.wy || 975, hem = (o.base || 1060) + len * (o.range || 360), fl = (o.flare || 0.42) * cl(part).fl;
                const [wl, wr] = dTorso(wy), l = wl - 6, r = wr + 6, hl = l - (hem - wy) * fl, hr = r + (hem - wy) * fl;
                const n = 9, step = (hr - hl) / n;
                let wave = '';
                for (let i = 1; i <= n; i++) wave += ` Q${dN(hr - step * (i - 0.5))} ${dN(hem + 16)} ${dN(hr - step * i)} ${dN(hem)}`;
                const d = `M${dN(l)} ${wy} L${dN(r)} ${wy} Q${dN(r + (hr - r) * 0.3 + 12)} ${dN((wy + hem) / 2)} ${dN(hr)} ${dN(hem)}${wave} Q${dN(l + (hl - l) * 0.3 - 12)} ${dN((wy + hem) / 2)} ${dN(l)} ${wy}Z`;
                const fill = o.fill || fillOf(part), color = o.color || cl(part).color;
                let out = '';
                if (o.petticoat) {
                    const ph = hem + 26, pl = l - (ph - wy) * fl, pr = r + (ph - wy) * fl, ps = (pr - pl) / 12;
                    let pw = ''; for (let i = 1; i <= 12; i++) pw += ` Q${dN(pr - ps * (i - 0.5))} ${dN(ph + 18)} ${dN(pr - ps * i)} ${dN(ph)}`;
                    out += piece(`M${dN(l)} ${wy + 40} L${dN(r)} ${wy + 40} L${dN(pr)} ${dN(ph)}${pw} L${dN(l)} ${wy + 40}Z`, '#ffffff', '#f3d6de');
                }
                out += piece(d, fill, color);
                const pleat = [1, 2, 3, 4].map(k => `M${dN(l + (r - l) * k / 5)} ${wy + 30} Q${dN(l + (r - l) * k / 5 + (hl + (hr - hl) * k / 5 - l - (r - l) * k / 5) * 0.4)} ${dN((wy + hem) / 2)} ${dN(hl + (hr - hl) * k / 5)} ${dN(hem + 6)}`).join(' ');
                out += `<path d="${pleat}" fill="none" stroke="${lineOf(color)}" stroke-width="4" opacity=".35"/>`;
                return { svg: out, hem, wy, l, r };
            }
            function waistband(y, part) {
                const [wl, wr] = dTorso(y);
                return clothPiece(`M${dN(wl - 7)} ${y} L${dN(wr + 7)} ${y} L${dN(wr + 8)} ${y + 28} L${dN(wl - 8)} ${y + 28}Z`, part);
            }
            function pants() {
                const len = cl('bottom').len, hem = dollPantsHem(len), wy = 975;
                const wide = y => Math.max(0, (cl('bottom').fl - 1) * 90 * (y - 1040) / Math.max(1, hem - 1040));   // ✂️ 통 넓히기
                const oL = [[dTorso(wy)[0] - 6, wy]], iL = [], oR = [], iR = [];
                for (let y = 1040; y < hem; y += 30) oL.push([dLeg(-1, y)[0] - 10 - wide(y), y]);
                oL.push([dLeg(-1, hem)[0] - 12 - wide(hem), hem]);
                for (let y = hem; y > 1150; y -= 30) iL.push([dLeg(-1, y)[1] + 6, y]);
                iL.push([dLeg(-1, 1150)[1] + 4, 1150]);
                for (let y = 1150; y < hem; y += 30) iR.push([dLeg(1, y)[0] - 6, y]);
                iR.push([dLeg(1, hem)[0] - 6, hem]);
                for (let y = hem; y > 1040; y -= 30) oR.push([dLeg(1, y)[1] + (y === hem ? 12 : 10) + wide(y), y]);
                oR.push([dTorso(wy)[1] + 6, wy]);
                const d = `M${dPt(oL[0])}${dCurveTo(oL)} L${dPt(iL[0])}${dCurveTo(iL)} L426 1128 L${dPt(iR[0])}${dCurveTo(iR)} L${dPt(oR[0])}${dCurveTo(oR)}Z`;
                const ln = lineOf(cl('bottom').color);
                return clothPiece(d, 'bottom') + waistband(wy, 'bottom') +
                    `<path d="M436 1003 Q438 1060 428 1110 M300 1010 Q330 1040 342 1004 M552 1010 Q522 1040 510 1004" fill="none" stroke="${ln}" stroke-width="4" opacity=".6"/>` +
                    (hem > 1300 ? `<path d="M${dPt(dOff([dLeg(-1, hem)[0] - 12, hem - 24], [dLeg(-1, hem)[1], hem - 24], 0))} L${dPt([dLeg(-1, hem)[1] + 6, hem - 24])} M${dPt([dLeg(1, hem)[0] - 6, hem - 24])} L${dPt([dLeg(1, hem)[1] + 12, hem - 24])}" stroke="${ln}" stroke-width="4" opacity=".6"/>` : '');
            }
            const btn = (x, y, c, r = 9) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${lineOf(c)}" stroke-width="3"/>`;
            function topWear() {
                const t = D.top, color = cl('top').color, ln = lineOf(color), white = color === '#ffffff' ? '#ffeef3' : '#ffffff';
                const hem = dollTopHem(cl('top').len);
                let o = clothPiece(bodice(hem, cl('top').sleeve === 'none', t === 'cardigan' ? 'v' : 'round'), 'top');
                switch (t) {
                    case 'tee': o += `<path d="M396 664 Q426 690 456 664" fill="none" stroke="${ln}" stroke-width="4" opacity=".6"/>`; break;
                    case 'blouse':
                        o += both(s => { const P = p => s < 0 ? p : dMx(p); return piece(`M${dPt(P([426, 690]))} Q${dPt(P([390, 652]))} ${dPt(P([372, 656]))} Q${dPt(P([344, 700]))} ${dPt(P([372, 728]))} Q${dPt(P([406, 736]))} ${dPt(P([426, 690]))}Z`, white, white); });
                        o += `<path d="M426 696 C402 670 384 688 398 702 C408 712 420 704 426 698 C432 704 444 712 454 702 C468 688 450 670 426 696Z" fill="${D.accColor}" stroke="${dDark(D.accColor, 0.4)}" stroke-width="3"/>`;
                        break;
                    case 'shirt':
                        o += `<path d="M426 700 L426 ${hem}" stroke="${ln}" stroke-width="4"/>` + [760, 830, 900, 970].filter(y => y < hem - 20).map(y => btn(440, y, white, 7)).join('');
                        o += both(s => { const P = p => s < 0 ? p : dMx(p); return piece(`M${dPt(P([426, 698]))} L${dPt(P([384, 650]))} L${dPt(P([360, 662]))} L${dPt(P([376, 722]))}Z`, white, white); });
                        break;
                    case 'hoodie':
                        o += `<path d="M406 690 L398 800 M446 690 L454 800" stroke="${white}" stroke-width="6" stroke-linecap="round"/>` + btn(398, 804, white, 6) + btn(454, 804, white, 6);
                        o += clothPiece(`M340 ${hem - 150} L512 ${hem - 150} L548 ${hem - 40} L304 ${hem - 40}Z`, 'top') + `<path d="M296 ${hem - 26} Q426 ${hem - 12} 556 ${hem - 26}" fill="none" stroke="${ln}" stroke-width="4" opacity=".6"/>`;
                        break;
                    case 'cardigan':
                        o += piece(`M392 652 L460 652 L438 760 L438 ${hem} L414 ${hem} L414 760Z`, white, white);
                        o += [790, 860, 930].filter(y => y < hem - 20).map(y => btn(448, y, dLight(color, 0.5), 8)).join('') + `<path d="M298 ${hem - 24} Q426 ${hem - 10} 554 ${hem - 24}" fill="none" stroke="${ln}" stroke-width="4" opacity=".6"/>`;
                        break;
                }
                return o;
            }
            function cuffBand(s, t0, t1, color) {
                const a = dArm(s, t0), b = dArm(s, t1);
                return piece(`M${dPt(dOff(a.o, a.i, 9))} L${dPt(dOff(b.o, b.i, 9))} L${dPt(dOff(b.i, b.o, 9))} L${dPt(dOff(a.i, a.o, 9))}Z`, color, color);
            }
            const sleeves = (kind, fill, color, len) => sleeve(-1, kind, fill, color, len) + sleeve(1, kind, fill, color, len);
            function hood() {
                if (D.dress !== 'none' || D.top !== 'hoodie') return '';
                return clothPiece('M296 676 C292 596 352 572 426 572 C500 572 560 596 556 676 C540 708 500 712 426 712 C352 712 312 708 296 676Z', 'top');
            }
            function bottomWear() {
                const b = D.bottom, c = cl('bottom');
                if (b === 'pants') return pants();
                if (b === 'skirt' || b === 'suspender') { const sk = skirt('bottom', c.len, DOLL_SKIRT.skirt); return sk.svg + waistband(975, 'bottom'); }
                return '';
            }
            function straps() {
                if (D.dress !== 'none' || D.bottom !== 'suspender') return '';
                const c = cl('bottom').color;
                return [[-1, 370], [1, 482]].map(([s, x]) => piece(`M${x - 13} 980 L${x + 13} 980 L${x + 13 - s * 8} 662 L${x - 13 - s * 8} 662Z`, fillOf('bottom'), c) + btn(x, 962, '#ffe08a', 9)).join('');
            }
            function dressWear(stage, bare) {
                const dr = D.dress, c = cl('dress');
                if (dr === 'hanbok') {
                    const jeo = c.patColor, ln = lineOf(jeo);
                    if (stage === 'skirt') {
                        const sk = skirt('dress', c.len, DOLL_SKIRT.hanbok);
                        return sk.svg + piece(`M${dN(sk.l)} 850 L${dN(sk.r)} 850 L${dN(sk.r + 2)} 880 L${dN(sk.l - 2)} 880Z`, '#ffffff', '#ffffff');
                    }
                    return piece(bodice(870, false, 'v'), jeo, jeo) + (bare ? '' : sleeves('long', jeo, jeo) + both(s => cuffBand(s, 0.68, 0.78, c.color))) +
                        `<path d="M462 652 L404 790" stroke="#ffffff" stroke-width="18" stroke-linecap="round"/><path d="M462 652 L404 790" stroke="${ln}" stroke-width="3" opacity=".5"/>` +
                        `<path d="M444 800 C420 770 396 790 410 806 C420 816 436 808 444 802 C452 808 470 816 480 806 C494 790 468 770 444 800Z M440 806 Q430 900 418 990 L436 992 Q446 900 448 806 M448 806 Q462 900 470 960 L488 956 Q472 880 456 806" fill="${D.accColor}" stroke="${dDark(D.accColor, 0.4)}" stroke-width="3" stroke-linejoin="round"/>`;
                }
                const princess = dr === 'princess';
                if (stage === 'skirt') return skirt('dress', c.len, DOLL_SKIRT[dr]).svg;
                let o = clothPiece(bodice(975, c.sleeve === 'none', princess ? 'deep' : 'round'), 'dress') + (bare ? '' : sleeves(c.sleeve, fillOf('dress'), c.color, c.slen));
                if (princess) o += `<path d="M426 972 C384 930 350 954 368 984 C380 1004 412 994 426 980 C440 994 472 1004 484 984 C502 954 468 930 426 972Z M418 984 L396 1050 L414 1046 L426 990 L438 1046 L456 1050 L434 984" fill="${D.accColor}" stroke="${dDark(D.accColor, 0.4)}" stroke-width="3" stroke-linejoin="round"/>`;
                else o += `<path d="M${dN(dTorso(950)[0] - 8)} 950 Q426 962 ${dN(dTorso(950)[1] + 8)} 950" fill="none" stroke="${lineOf(c.color)}" stroke-width="4" opacity=".6"/>`;
                return o;
            }
            /* 🦴 직접 만든 움직임용 : 한쪽 소매 (지금 입은 옷 기준) */
            function outfitSleeve(s) {
                if (D.dress !== 'none') {
                    const c = cl('dress');
                    return D.dress === 'hanbok' ? sleeve(s, 'long', c.patColor, c.patColor) + cuffBand(s, 0.68, 0.78, c.color) : sleeve(s, c.sleeve, fillOf('dress'), c.color, c.slen);
                }
                return D.top !== 'none' ? sleeve(s, cl('top').sleeve, fillOf('top'), cl('top').color, cl('top').slen) : '';
            }
            function shoes(only) {
                const k = D.shoes, c = cl('shoes').color, ln = lineOf(c);
                if (k === 'none') return '';
                return (only ? f => f(only) : both)(s => {
                    const out = y => s < 0 ? dLeg(s, y)[0] - 7 : dLeg(s, y)[1] + 7, inn = y => s < 0 ? dLeg(s, y)[1] + 6 : dLeg(s, y)[0] - 6;
                    const top = k === 'boots' ? 1540 : k === 'sneaker' ? 1688 : 1714;
                    const side = []; for (let y = top; y <= 1770; y += 20) side.push([out(y), y]);
                    const iside = []; for (let y = 1770; y >= top; y -= 20) iside.push([inn(y), y]);
                    const bx0 = side[side.length - 1][0], bx1 = iside[0][0];
                    let d = `M${dPt(side[0])}${dCurveTo(side)} Q${dN(bx0 - s * 2)} 1806 ${dN((bx0 + bx1) / 2)} 1808 Q${dN(bx1 + s * 4)} 1806 ${dPt(iside[0])}${dCurveTo(iside)}Z`;
                    let o = piece(d, c, c);
                    if (k === 'mary') o += piece(`M${dN(out(1694) + s * 2)} 1694 L${dN(inn(1694) - s * 2)} 1694 L${dN(inn(1708))} 1710 L${dN(out(1708))} 1710Z`, c, c) + btn(dN(out(1702) - s * 6), 1702, '#ffe08a', 7);
                    if (k === 'sneaker') o += piece(`M${dN(bx0 - s * 2)} 1784 L${dN(bx1 + s * 2)} 1784 L${dN(bx1 + s * 4)} 1806 Q${dN((bx0 + bx1) / 2)} 1814 ${dN(bx0 - s * 4)} 1806Z`, '#ffffff', '#eeeeee') +
                        `<path d="M${dN(out(1712) - s * 18)} 1716 L${dN(inn(1730) + s * 18)} 1730 M${dN(out(1735) - s * 18)} 1740 L${dN(inn(1752) + s * 18)} 1752" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/>`;
                    if (k === 'boots') o += piece(`M${dN(out(1540) - s * 4)} 1534 L${dN(inn(1540) + s * 4)} 1534 L${dN(inn(1580) + s * 2)} 1580 L${dN(out(1580) - s * 2)} 1580Z`, dLight(c, 0.35), c);
                    o += `<ellipse cx="${dN((bx0 + bx1) / 2 - s * 10)}" cy="1780" rx="14" ry="7" fill="#fff" opacity=".45"/>`;
                    return o;
                });
            }

            /* ---------- 소품 ---------- */
            function accessories() {
                const a = D.acc, c = D.accColor, ln = dDark(c, 0.4);
                let o = '';
                if (a.headband) o += `<path d="M206 330 A232 258 0 0 1 646 330" fill="none" stroke="${ln}" stroke-width="34" stroke-linecap="round"/><path d="M206 330 A232 258 0 0 1 646 330" fill="none" stroke="${c}" stroke-width="26" stroke-linecap="round"/><path d="M250 250 A220 246 0 0 1 400 136" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".5"/>`;
                if (a.beret) o += `<g transform="rotate(-8 440 150)"><ellipse cx="440" cy="150" rx="214" ry="70" fill="${c}" stroke="${ln}" stroke-width="5"/><path d="M440 82 q-6 -26 10 -30" fill="none" stroke="${ln}" stroke-width="10" stroke-linecap="round"/><ellipse cx="380" cy="128" rx="90" ry="20" fill="#fff" opacity=".2"/></g>`;
                if (a.crown) o += `<path d="M356 132 L344 56 L390 92 L426 40 L462 92 L508 56 L496 132Z" fill="#ffd54f" stroke="#c99a2e" stroke-width="5" stroke-linejoin="round"/><circle cx="426" cy="104" r="12" fill="${c}"/><circle cx="380" cy="112" r="8" fill="#b9dcff"/><circle cx="472" cy="112" r="8" fill="#b9dcff"/>`;
                if (a.bow) o += `<g transform="translate(600 182) rotate(18)"><path d="M0 0 C-30 -60 -96 -44 -84 6 C-74 44 -24 24 0 0Z M0 0 C30 -60 96 -44 84 6 C74 44 24 24 0 0Z" fill="${c}" stroke="${ln}" stroke-width="5" stroke-linejoin="round"/><path d="M-6 6 L-30 70 L-10 64 L0 12 L10 64 L30 70 L6 6" fill="${c}" stroke="${ln}" stroke-width="5" stroke-linejoin="round"/><ellipse rx="18" ry="16" fill="${dLight(c, 0.15)}" stroke="${ln}" stroke-width="5"/></g>`;
                if (a.flower) o += `<g transform="translate(262 262)">${[0, 72, 144, 216, 288].map(r => `<circle cx="0" cy="-26" r="22" transform="rotate(${r})" fill="${dLight(c, 0.3)}" stroke="${ln}" stroke-width="4"/>`).join('')}<circle r="15" fill="#ffd54f" stroke="#c99a2e" stroke-width="4"/></g>`;
                return o;
            }
            const glasses = () => D.acc.glasses ? `<g fill="#fff" fill-opacity=".14" stroke="#5a3d3d" stroke-width="7"><circle cx="316" cy="474" r="70"/><circle cx="536" cy="474" r="70"/></g><path d="M386 466 Q426 448 466 466 M246 462 L206 448 M606 462 L646 448" fill="none" stroke="#5a3d3d" stroke-width="7" stroke-linecap="round"/>` : '';
            function tie() {
                if (!D.acc.tie) return '';
                const c = D.accColor, ln = dDark(c, 0.4);
                return `<path d="M410 664 L442 664 L436 690 L416 690Z" fill="${c}" stroke="${ln}" stroke-width="4" stroke-linejoin="round"/><path d="M416 690 L436 690 L452 810 L426 840 L400 810Z" fill="${c}" stroke="${ln}" stroke-width="4" stroke-linejoin="round"/>`;
            }

            return { skinArt, eyes, brows, mouth, makeup, eyeMakeup, hairFront, hairBack, hood, topWear, sleeves, outfitSleeve, bottomWear, straps, dressWear, shoes, accessories, glasses, tie, fillOf };
        }

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['doll-parts'] = true;
