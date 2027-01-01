/* 말랑달콤 다이어리 - js/doll-panel.js
   🎛 인형 만들기 옆 칸 : 단계마다 고르는 것
   쓰는 부품 : doll-room · doll-body · doll-shelf · doll-check · doll-vec · doll-touch · doll-render */

        /* =====================================================================
           🎛 오른쪽 패널
           ===================================================================== */
        function dGet(path) { return path.split('.').reduce((o, k) => o[k], DR.doll); }
        function dSet(path, v) {
            const ks = path.split('.'), last = ks.pop(), o = ks.reduce((q, k) => q[k], DR.doll);
            if (o[last] !== v) dollPush();                                       // ↩ 쉬움 고르기도 되돌리기 한 칸 (도련 12-19 · 예전 = 기록이 없어서 되돌리기가 안 됐어요)
            o[last] = v;
            if (last === 'sleeve' && SLEEVE_LEN[v]) ks.reduce((o, k) => o[k], DR.doll).slen = SLEEVE_LEN[v];   // 소매 모양을 고르면 길이도 그 모양 기본으로
            dollActive(); dollChanged(); renderDollStage(); renderDollPanel();
            const c = dollCounts(DR.doll);
            document.getElementById('drStats').textContent = `⏱ ${dollTimeText(DR.doll.stats.ms)} · 🧩 조각 ${c.pieces} · 📍 점 ${c.pts}${c.pieces ? ' · 🔥 어려움' : ''}`;
        }
        const grp = (title, inner, note) => `<div class="dr-group"><h4>${title}</h4>${inner}${note ? `<p class="dr-note">${note}</p>` : ''}</div>`;
        function chipsD(path, opts) { const cur = dGet(path); return `<div class="chips">${opts.map(([v, l]) => `<button type="button" class="chip${cur === v ? ' on' : ''}" data-dset="${path}" data-val="${v}">${l}</button>`).join('')}</div>`; }
        function colorsD(path, list) {
            const cur = dGet(path), id = 'dc-' + path.replace(/\./g, '-');
            return `<div class="swatches">${list.map(c => `<button type="button" class="sw${cur === c ? ' on' : ''}" style="background:${c}${/^#fff(fff)?$/i.test(c) ? ';box-shadow:inset 0 0 0 1.5px #e3d4da' : ''}" data-dset="${path}" data-val="${c}" aria-label="${c}"></button>`).join('')}<input type="color" id="${id}" value="${cur}" data-dcolor="${path}" title="직접 고르기"></div>`;
        }
        function rangeD(path, min, max, step, fmt) {
            const v = dGet(path), id = 'dr-' + path.replace(/\./g, '-');
            return `<div class="range"><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${v}" data-drange="${path}" data-fmt="${fmt}"><span>${fmtVal(fmt, v)}</span></div>`;
        }
        function fmtVal(fmt, v) {
            v = +v;
            if (fmt === 'h') return ['아담', '아담', '보통', '키큼', '키큼'][Math.round(v * 4)];
            if (fmt === 'len') return v < 0.3 ? '짧게' : v < 0.7 ? '중간' : '길게';
            if (fmt === 'x') return v.toFixed(2);                                 // 📐 비율 (1.00 = 처음)
            if (fmt === 'ear') return Math.round(v * DOLL_ART_K) + 'px';
            if (fmt === 'px') return (Math.round(v * 10) / 10) + 'px';
            if (fmt === 'deg') return Math.round(v) + '°';
            return Math.round(v * 100) + '%';
        }
        const togglesD = list => `<div class="chips">${list.map(([path, l]) => `<button type="button" class="chip${dGet(path) ? ' on' : ''}" data-dtoggle="${path}">${l}</button>`).join('')}</div>`;
        function renderDollPanel() {
            const st = DOLL_STEPS[DR.step], P = document.getElementById('drPanel');
            let h = '';
            if (st.hard) {
                const m = DR.mode[st.id] || 'easy';
                h += `<div class="dr-mode"><button type="button" class="chip${m === 'easy' ? ' on' : ''}" data-dmode="easy">😊 쉬움 (고르기)</button><button type="button" class="chip${m === 'hard' ? ' on' : ''}" data-dmode="hard">🔥 어려움 (직접 그리기)</button></div>`;
                if (m === 'hard') { P.innerHTML = h + hardPanel(st); return; }
            }
            if (st.id === 'base') { P.innerHTML = bePickPanel(); return; }   // 🧸 기본몸
            switch (st.id) {
                case 'skin':
                    h += `<p class="dr-intro">맨몸 인형돌에서 시작해요. 피부색부터 골라 주세요.</p>`;
                    h += grp('피부색', colorsD('skin', SKIN_SW), '첫 번째 색이 기본 피부색이에요.');
                    h += grp('✏️ 선화', `<b class="dr-sub">외곽선 색상</b>${colorsD('lineColor', ['#764e47', '#4a2e2b', '#2e221f', '#8a5a3c', '#c26a7a'])}<label class="dr-shape"><b>선 두께</b>${rangeD('lineW', 1, 6, 0.2, 'px')}</label>`, '첫 번째 색 · 3.2px = 처음 모습');   // ✏️ dollcraft 선화 (음영은 뺐어요 · 도련 12-12)
                    h += grp('배경 색', colorsD('bgColor', ['#ffffff', '#fff0f5', '#fdf3e7', '#eef7ff', '#effaf3', '#f4efff']), '오른쪽 끝 = 직접 고르기 · 처음 = 흰색');   // 🎨 (도련 12-12 · 무늬 배경 대신 색)
                    {   /* 📐 얼굴 · 몸 비율 (도련 12-12 · js/doll-body.js DOLL_SHAPE 범위 · 1.00 = 처음 모습) */
                        const R = (k, l, f) => `<label class="dr-shape"><b>${l}</b>${rangeD('shape.' + k, DOLL_SHAPE[k][0], DOLL_SHAPE[k][1], k === 'earY' || k === 'earGap' ? 2 : 0.01, f || 'x')}</label>`;
                        h += grp('📐 얼굴 형태', R('head', '머리 크기') + R('faceW', '얼굴 너비') + R('earS', '귀 크기') + R('earY', '귀 위치', 'ear') + R('earGap', '귀 간격', 'ear'));
                        h += grp('📐 몸 비율', R('tall', '키') + R('arm', '팔 길이') + R('leg', '다리 길이') + R('fat', '🍙 체형 (마름 ↔ 통통)')
                            + `<div class="chips" style="margin-top:6px"><button type="button" class="chip" data-dshapereset="1">↺ 처음 비율</button></div>`);
                        h += grp('✒️ 몸 점 고치기', `<p class="dr-note">이 몸은 위 슬라이더로 바뀌어요. 점을 직접 고치려면 아래 단추를 눌러요. 지금 비율로 보이는 모양 그대로 열리고, 고친 뒤에도 슬라이더는 그대로 같이 움직여요.</p>
                            <div class="chips"><button type="button" class="chip on" data-be="open" data-bedirect="1">✒️ 벡터 경로로 변환 (편집 가능)</button></div>`);   // 🧸 dollcraft '쉬움 모드 파츠 → 벡터 경로로 변환' (도련 12-13) = ✏️ 내 기본몸 편집기
                    }
                    break;
                case 'face':
                    {   /* 👀 세부 (도련 12-12 · dollcraft 표정 '세부 커스텀' 참고 · js/doll-body.js DOLL_FACE 범위) · 순서 = 눈썹 → 눈 → 입 (도련 12-13) */
                        const R = (k, l, f) => `<label class="dr-shape"><b>${l}</b>${rangeD('face.' + k, DOLL_FACE[k][0], DOLL_FACE[k][1], f === 'px' ? 0.5 : f === 'deg' ? 1 : 0.01, f || 'x')}</label>`;
                        h += grp('눈썹', chipsD('brows', [['basic', '기본'], ['worried', '시무룩'], ['strong', '씩씩'], ['none', '없음']]));
                        h += grp('🤨 눈썹 세부', `<b class="dr-sub">색</b>${colorsD('face.browColor', ['#6e3f36', '#3a2420', '#8a5a3c', '#c49a6c', '#2e221f'])}`
                            + R('browY', '세로 위치', 'px') + R('browS', '크기') + R('browGap', '좌우 간격', 'px') + R('browTilt', '기울기', 'deg'));
                        h += grp('눈', chipsD('eyes', [['basic', '기본'], ['sparkle', '반짝눈'], ['smile', '웃는눈'], ['wink', '윙크'], ['sleepy', '졸린눈'], ['heart', '하트눈']]));
                        h += grp('눈동자 색', colorsD('eyeColor', EYE_SW));
                        h += grp('👀 눈 세부', R('eyeY', '세로 위치', 'px') + R('eyeS', '크기') + R('eyeGap', '좌우 간격', 'px') + R('eyeTilt', '기울기', 'deg'));   // ↗ atelier_doll_pro 눈 기울기
                        h += grp('입', chipsD('mouth', [['cat', '고양이'], ['smile', '스마일'], ['open', '활짝'], ['o', '오!'], ['pout', '뽀뽀']]));
                        h += grp('👄 입 세부', R('mouthY', '세로 위치', 'px') + R('mouthS', '크기')
                            + `<div class="chips" style="margin-top:6px"><button type="button" class="chip" data-dfacereset="1">↺ 눈썹 · 눈 · 입 처음 자리</button></div>`);
                    }
                    break;
                case 'hair':
                    h += grp('머리 색', colorsD('hairColor', HAIR_SW));
                    h += grp('앞머리', chipsD('hairFront', [['none', '없음'], ['blunt', '일자 뱅'], ['wispy', '시스루'], ['spiky', '삐죽'], ['side', '옆으로'], ['part', '가르마'], ['up', '올림']]));
                    h += grp('뒷머리', chipsD('hairBack', [['none', '없음'], ['short', '짧은 머리'], ['bob', '단발'], ['long', '긴 생머리'], ['twin', '양갈래'], ['pony', '포니테일'], ['bun', '똥머리']]));
                    h += salonPanel();
                    break;
                case 'makeup':
                    h += grp('볼터치 색', colorsD('blush', MAKE_SW));
                    h += grp('볼터치 진하기', rangeD('blushA', 0, 1, 0.05, 'pct'));
                    h += grp('립 색', colorsD('lip', MAKE_SW));
                    h += grp('립 진하기', rangeD('lipA', 0, 1, 0.05, 'pct'));
                    h += grp('아이섀도 색', colorsD('shadow', MAKE_SW));
                    h += grp('아이섀도 진하기', rangeD('shadowA', 0, 0.8, 0.05, 'pct'));
                    h += grp('그 밖에', togglesD([['lashes', '속눈썹'], ['freckles', '주근깨']]));
                    break;
                case 'cloth': {
                    h += grp('원피스', chipsD('dress', [['none', '안 입기'], ['aline', 'A라인'], ['princess', '공주 드레스'], ['hanbok', '한복']]), '원피스를 고르면 상의·하의 대신 원피스를 입어요.');
                    if (DR.doll.dress === 'none') {
                        h += grp('상의', chipsD('top', [['none', '없음'], ['tee', '티셔츠'], ['blouse', '블라우스'], ['shirt', '셔츠'], ['hoodie', '후드티'], ['cardigan', '가디건']]));
                        h += grp('하의', chipsD('bottom', [['none', '없음'], ['skirt', '치마'], ['suspender', '멜빵치마'], ['pants', '바지']]));
                    }
                    h += grp('신발', chipsD('shoes', [['none', '맨발'], ['mary', '메리제인'], ['sneaker', '운동화'], ['boots', '부츠']]));
                    const t = DR.clothTarget;
                    h += `<div class="dr-group"><h4>✂️ 옷 색·무늬 만들기</h4><div class="chips">${[['top', '상의'], ['bottom', '하의'], ['dress', '원피스'], ['shoes', '신발']].map(([k, l]) => `<button type="button" class="chip${t === k ? ' on' : ''}" data-ctarget="${k}">${l}</button>`).join('')}</div></div>`;
                    h += grp('옷 색', colorsD(`cloth.${t}.color`, CLOTH_SW));
                    if (t !== 'shoes') {
                        h += grp('무늬', chipsD(`cloth.${t}.pat`, [['none', '민무늬'], ['diag', '사선'], ['stripe', '가로줄'], ['dot', '도트'], ['check', '체크'], ['heart', '하트'], ['flower', '꽃'], ['star', '별']]));
                        h += grp(t === 'dress' && DR.doll.dress === 'hanbok' ? '저고리 색 (무늬색)' : '무늬 색', colorsD(`cloth.${t}.patColor`, CLOTH_SW));
                        h += grp('무늬 크기', rangeD(`cloth.${t}.patSize`, 0.4, 2, 0.1, 'pct'));
                    }
                    if (t === 'top' || (t === 'dress' && DR.doll.dress !== 'hanbok')) h += grp('소매 모양', chipsD(`cloth.${t}.sleeve`, [['none', '민소매'], ['short', '반팔'], ['puff', '퍼프'], ['long', '긴팔']]));
                    h += grp('✂️ 재단', `<p class="dr-note" style="margin:0">인형돌 위 <b style="color:#ff6b8f">●</b> 손잡이를 끌어 보세요.<br>↕ 기장 · ↔ 치마 퍼짐 · 바지 통 · ✂ 소매 길이</p>
                        <div class="chips" style="margin-top:6px"><button type="button" class="chip" data-dtailor="reset">↺ ${{ top: '상의', bottom: '하의', dress: '원피스', shoes: '신발' }[t]} 처음 모양</button></div>`);
                    break;
                }
                case 'deco': h += decoPanel(); break;
                case 'acc':
                    h += grp('소품 (여러 개 가능)', togglesD([['acc.bow', '🎀 리본'], ['acc.headband', '머리띠'], ['acc.crown', '👑 왕관'], ['acc.beret', '베레모'], ['acc.flower', '🌼 꽃핀'], ['acc.glasses', '👓 안경'], ['acc.tie', '👔 넥타이']]));
                    h += grp('소품 색 (리본·머리끈·넥타이·옷고름)', colorsD('accColor', CLOTH_SW.concat(['#ffd54f'])));
                    break;
                case 'done': h += donePanel(); break;
            }
            if (DOLL_EASY_STEP[st.id]) h += grp('✒️ 쉬움 → 어려움', `<p class="dr-note">이 단계 요소는 위에서 고른 모양으로 만들어져요. 점을 직접 고치려면 아래 단추로 편집 가능한 벡터 조각으로 바꿔요. 바꾼 요소는 🔥 어려움 조각이 되고 쉬움 고르기는 비워져요.</p>
                <div class="chips"><button type="button" class="chip on" data-deasy="vec">✒️ 벡터 경로로 변환 (편집 가능)</button></div>`);   // dollcraft '쉬움 모드 파츠 → 벡터 경로로 변환' (도련 12-13)
            P.innerHTML = h;
            if (st.id === 'done') afterDonePanel();
        }
        const toolChips = (attr, cur, list) => `<div class="chips">${list.map(([k, l]) => `<button type="button" class="chip${cur === k ? ' on' : ''}" data-${attr}="${k}">${l}</button>`).join('')}</div>`;
        const swD = (attr, cur, list) => `<div class="swatches">${list.map(c => `<button type="button" class="sw${cur === c ? ' on' : ''}" style="background:${c}" data-${attr}="${c}" aria-label="${c}"></button>`).join('')}<input type="color" value="${cur}" data-${attr}in="1" title="직접 고르기"></div>`;
        const rangeX = (key, min, max, step, v, txt) => `<div class="range"><input type="range" min="${min}" max="${max}" step="${step}" value="${v}" data-dx="${key}"><span>${txt}</span></div>`;
        const DYE_SW = ['#f5a3c0', '#ff6b8f', '#b49cff', '#a7c7ff', '#8fe0c4', '#ffe08a', '#ffffff', '#2e221f'];
        const PAINT_SW = ['#ffffff', '#ff6b8f', '#ffd1dc', '#ffe08a', '#c9f0d6', '#b9dcff', '#c9b6ff', '#3b3b55', '#f2e3c9', '#e86a5a'];
        /* ---------- 💇 미용실 (③ 헤어) ---------- */
        function salonPanel() {
            const D = DR.doll;
            let h = grp('💇 미용실 <small class="dr-note">고르고 인형돌 머리를 직접 만져요</small>', toolChips('dsalon', DR.salon, [['cut', '✂️ 자르기'], ['grow', '🌱 기르기'], ['comb', '🪮 빗질'], ['dye', '🎨 염색']])
                + `<div class="chips" style="margin-top:6px">${DR.salon ? '<button type="button" class="chip" data-dsalon="off">✋ 손 떼기</button>' : ''}<button type="button" class="chip" data-dsalonreset="1">↺ 처음 머리로</button></div>`,
                D.hairBack === 'none' && D.hairFront === 'none' ? '먼저 위에서 앞머리나 뒷머리를 골라 주세요.' : '');
            if (DR.salon === 'dye') {
                h += grp('염색 색', swD('dhc', DR.hcolor, DYE_SW));
                h += grp('붓 굵기', rangeX('hw', 2, 30, 1, DR.hw, DR.hw));
            }
            h += grp('끝만 물들이기 (옴브레)', colorsD('hairTip', DYE_SW) + rangeD('hairTipA', 0, 1, 0.05, 'pct'));
            return h;
        }
        /* ---------- 🖌️ 옷 꾸미기 (⑥) ---------- */
        const STAMP_NAMES = { heart: '💗 하트', star: '⭐ 별', dot: '⚪ 도트', flower: '🌸 꽃', sparkle: '✨ 반짝' };
        const PATCH_NAMES = { button: '🔘 단추', heart: '💗 하트 와펜', star: '⭐ 별 와펜', bow: '🎀 리본', lace: '🤍 레이스', pocket: '👖 주머니', flower: '🌼 꽃' };
        function decoPanel() {
            const D = DR.doll;
            let h = `<p class="dr-intro">입힌 옷 위에 직접 칠하고, 도장을 찍고, 단추나 와펜을 붙여 나만의 옷을 만들어요.</p>`;
            h += grp('도구', toolChips('ddeco', DR.deco, [['brush', '🖌️ 붓'], ['stamp', '🔖 도장'], ['patch', '🧷 붙이기'], ['erase', '🧽 지우개']]));
            if (DR.deco !== 'erase') h += grp('색', swD('dpc', DR.pcolor, PAINT_SW));
            if (DR.deco === 'brush') h += grp('붓 굵기', rangeX('pw', 1, 24, 1, DR.pw, DR.pw));
            if (DR.deco === 'stamp') {
                h += grp('도장 모양', toolChips('dstamp', DR.stamp, Object.keys(STAMP_NAMES).map(k => [k, STAMP_NAMES[k]])));
                h += grp('도장 크기', rangeX('ps', 0.5, 3, 0.1, DR.ps, Math.round(DR.ps * 100) + '%'));
            }
            if (DR.deco === 'patch') h += grp('붙일 것', toolChips('dpatch', DR.patchKind, Object.keys(PATCH_NAMES).map(k => [k, PATCH_NAMES[k]])));
            const q = DR.psel >= 0 ? D.patch[DR.psel] : null;
            if (q && DR.deco === 'patch') h += grp(`고른 것: ${PATCH_NAMES[q.k]}`, `<span class="dr-note">크기</span>${rangeX('patch-s', 0.4, 3, 0.05, q.s, Math.round(q.s * 100) + '%')}<span class="dr-note">돌리기</span>${rangeX('patch-r', -180, 180, 5, q.r, q.r + '°')}
                <div class="chips" style="margin-top:6px"><button type="button" class="chip" data-dpatchact="del">🗑 떼기</button><button type="button" class="chip" data-dpatchact="dup">📄 하나 더</button></div>`, '위의 색을 누르면 고른 것 색도 바뀌어요.');
            h += grp(`꾸민 것 (칠 ${D.paint.length} · 붙임 ${D.patch.length})`, `<div class="chips"><button type="button" class="chip" data-ddecoclear="paint">🧽 칠한 것 모두 지우기</button><button type="button" class="chip" data-ddecoclear="patch">🧷 붙인 것 모두 떼기</button></div>`,
                D.top === 'none' && D.bottom === 'none' && D.dress === 'none' ? '옷 위에만 칠해져요. ⑥ 옷에서 먼저 옷을 골라 보세요.' : '');
            return h;
        }
        /* ---------- 어려움 패널 ---------- */
        /* 🔥 어려움 (직접 그리기) = ✏️ 벡터 편집기 (도련 12-13 '편집기 하나로' · 🧁 상품공방 · ✏️ 내 기본몸과 같은 편집기 · js/doll-base-edit.js)
           - 이 단계 벡터 조각 (kind vec · 이 단계 칸) 을 바탕 칸 (853 × 1844) 으로 · 📐 비율 그대로 보이게 (dollShapeXf slot) → 💾 저장하면 되돌려서 조각으로
           - 밑에 = 지금 인형돌 (이 단계 조각만 빼고) · 부품 = DOLL_PARTS (추천 색 · 스타일 = 예전 pickPart 그대로) */
        const hardSlots = st => st.id === 'hair' ? ['back', 'hair'] : [st.slot];
        function hardPanel(st) {
            const mine = DR.doll.layers.filter(L => hardSlots(st).includes(L.slot));
            return grp('🔥 직접 그리기', `<p class="dr-note">벡터 편집기에서 그려요 (선택 · 점 수정 · 점 찍기 · 곡선 · 타원 · 사각 · 대칭 · 밑그림 → 벡터). 지금 인형돌이 밑에 깔려요.</p>
                <div class="chips"><button type="button" class="chip on" data-dhard="open">✏️ 벡터 편집기 열기</button></div>`)
                + grp(`이 단계 조각 (${mine.length})`, mine.length ? `<div class="dr-layers">${mine.slice().reverse().map(L => `<div class="dr-layer${L.hidden ? ' off' : ''}"><span class="dr-lname"><i style="background:${L.nf ? L.stroke : L.fill}"></i>${htmlEsc(L.name || '조각')}</span></div>`).join('')}</div>` : '<p class="dr-note">아직 그린 조각이 없어요.</p>');
        }
        function hardStyle(p, c) {                                                // 부품 추천 스타일 (바탕 칸 굵기) · 칠한 조각 = 진한 테두리 · 선 = 그 색 · 붓 = 선 없는 연한 조각
            const K = DOLL_ART_K, r = v => Math.round(v / K * 10) / 10;
            if (p[2] === 'line') return { fill: c, stroke: c, nf: true, ns: false, w: r(p[0] === '하이라이트' ? 3 : 2.2), op: 1 };
            if (p[2] === 'brush') return { fill: c, stroke: c, nf: false, ns: true, w: r(1), op: p[0] === '점·주근깨' ? 0.7 : 0.45 };
            return { fill: c, stroke: dDark(c, 0.38), nf: false, ns: false, w: r(1.8), op: p[0] === '반짝이' ? 0.95 : 1 };
        }
        const dollUnderUrl = D => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(dollSVG(D, { bg: false, pfx: 'dbeu' })
            .replace(/<svg([^>]*?)viewBox="[^"]*"/, (m, a) => `<svg${a} width="853" height="1844" viewBox="${DOLL_ART_X} 0 ${853 * DOLL_ART_K} ${1844 * DOLL_ART_K}"`));   // 🖼 인형돌 → 바탕 칸 그림
        function easyToVec() {                                                    // ✒️ 쉬움 요소 → 🔥 어려움 벡터 조각 (doll-vec.js dollEasyVec) → 벡터 편집기
            const st = DOLL_STEPS[DR.step], list = DOLL_EASY_STEP[st.id] || [], D = DR.doll;
            const add = list.flatMap(([k, slot, name]) => dollEasyVec(D, k, slot, name));
            if (!add.length) { document.getElementById('drHint').textContent = '✒️ 바꿀 요소가 없어요 · 위에서 먼저 골라 보세요'; return; }
            dollPush(); D.layers.push(...add); list.forEach(q => q[3](D));
            DR.mode[st.id] = 'hard'; dollChanged(); renderDollRoom();
            hardOpen();
        }
        function hardOpen() {
            const st = DOLL_STEPS[DR.step], slots = hardSlots(st), D = DR.doll, K = DOLL_ART_K, X0 = DOLL_ART_X, XF = dollShapeXf(D);
            const M = slot => (XF && XF.slot[slot]) || [1, 1, 0, 0], inv = m => [1 / m[0], 1 / m[1], -m[2] / m[0], -m[3] / m[1]], R = v => Math.round(v * 10) / 10;
            let edit = D.layers.filter(L => slots.includes(L.slot));
            const w = wipTake('L:' + st.id), wi = w && Array.isArray(w.data) ? w.data.filter(it => it && Array.isArray(it.nodes)) : null;
            DR.wipK = 'L:' + st.id;
            const toB = L => { const m = M(L.slot), tx = L.tx || 0, ty = L.ty || 0, f = (x, y) => [R(m[0] * ((x + tx - X0) / K) + m[2]), R(m[1] * ((y + ty) / K) + m[3])];
                return { slot: L.slot, name: L.name, closed: L.closed, fill: L.fill, stroke: L.stroke, nf: L.nf, ns: L.ns, w: R(L.w / K), op: L.op ?? 1, hidden: L.hidden, lock: L.lock,
                    nodes: L.nodes.map(n => { const a = f(n.x, n.y), i = f(n.inX, n.inY), o = f(n.outX, n.outY); return { x: a[0], y: a[1], inX: i[0], inY: i[1], outX: o[0], outY: o[1] }; }) }; };
            const fromB = it => { const m = inv(M(it.slot)), f = (x, y) => [R(X0 + (m[0] * x + m[2]) * K), R((m[1] * y + m[3]) * K)];
                const nodes = it.nodes.map(n => { const a = f(n.x, n.y), i = f(n.inX, n.inY), o = f(n.outX, n.outY); return { x: a[0], y: a[1], inX: i[0], inY: i[1], outX: o[0], outY: o[1], smooth: i[0] !== a[0] || i[1] !== a[1] || o[0] !== a[0] || o[1] !== a[1] }; });
                return { slot: slots.includes(it.slot) ? it.slot : st.slot, kind: 'vec', nodes, closed: !!it.closed, fill: it.fill, stroke: it.stroke, nf: !!it.nf, ns: !!it.ns, w: Math.round(it.w * K * 100) / 100, op: it.op ?? 1, tx: 0, ty: 0, name: it.name || '', hidden: !!it.hidden, lock: !!it.lock }; };
            const parts = (DOLL_PARTS[st.id] || []).map(p => { const c = typeof p[3] === 'function' ? p[3](D) : p[3]; return [p[0], p[1], p[2], c, hardStyle(p, c)]; });
            const note = st.id === 'hair' ? '뒷머리는 몸 뒤쪽, 나머지는 얼굴 위쪽에 그려져요.' : st.id === 'face' ? '흰자 → 눈동자 → 동공 → 반짝이 순서로 겹쳐 그리면 예쁜 눈이 돼요.' : '';
            dollBaseEditOpen({ wip: wi ? '1' : '', layers: { step: st.id, title: st.label, slot: st.slot, parts, note, items: wi || edit.map(toB), under: dollUnderUrl(Object.assign({}, D, { layers: D.layers.filter(L => !edit.includes(L)) })), style: parts[0] ? parts[0][4] : null },
                save: items => { const v = (items || []).map(fromB).filter(L => L.nodes.length >= 2); dollPush(); D.layers = D.layers.filter(L => !edit.includes(L)).concat(v); edit = v; dollChanged(); renderDollStage(); wipApplied(); return true; },
                close: wipClosed });
        }
        /* ---------- ⑧ 완성 ---------- */
        function donePanel() {
            const d = DR.doll;
            const nick = d.by || nickGet();                                    // 🪪 만든 사람 = 주민증 닉네임 (고칠 수 없어요 · 불러온 남의 인형은 그 사람 이름 · js/resident.js)
            return `<p class="dr-intro">🎉 인형돌이 완성됐어요!</p>   <!-- 🗑 제작 기록 · 일기에 붙이기 · 사진 · 파일 · 다시보기 · 자랑 카드 영구 삭제 (도련 12-18) -->
                <div class="dr-group"><h4>만든 사람 (닉네임)</h4><p class="dr-record" id="drBy" data-by="${dollText(nick, 12)}">${nick ? dollText(nick, 12) : '닉네임 없음'}</p><p class="dr-note" id="drIdNote">🏛 완성하면 주민센터에서 말랑달콤 주민증 사진으로 사용 할 수 있어요</p></div>
                <div class="dr-end dr-end1"><button type="button" class="dr-go" data-dend="done">✅ 완성</button></div>
                <p class="dr-endt dr-endw">완성 된 인형돌은 고정으로 저장되어 수정불가</p>`;   // ⚠ 눈에 띄게 (도련 12-19 · 예전 두 줄 설명은 뺐어요)   // 그림판처럼 닉네임 아래 (도련 12-18 · 위쪽 저장 단추는 뺐어요 · 💾 임시보관 단추도 뺐어요 = 자동 · 단계 옮길 때 · ✕ · ⏻ 로 저장돼요)
        }
        function afterDonePanel() {
            DR.doll.by = document.getElementById('drBy').dataset.by;        // 🧸 이름 칸 없음 (도련 12-11 · 저장하면 doll-시각-번호)
        }
        function dollStamp() { const d = new Date(), z = n => String(n).padStart(2, '0'); return `${d.getFullYear()}${z(d.getMonth() + 1)}${z(d.getDate())}_${z(d.getHours())}${z(d.getMinutes())}${z(d.getSeconds())}`; }
        function downloadBlob(blob, name) {
            const a = document.createElement('a');
            a.href = URL.createObjectURL(blob); a.download = name;
            document.body.appendChild(a); a.click();
            setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
        }
        /* =====================================================================
           🖱 패널 이벤트 (한 곳에서)
           ===================================================================== */
        document.addEventListener('click', e => {
            const room = document.getElementById('dollRoom');
            if (!room || room.style.display !== 'flex' || !room.contains(e.target)) return;
            const b = e.target.closest('button');
            if (!b) return;
            const ds = b.dataset;
            dollActive();
            if (ds.dend) { if (ds.dend === 'keep') dollKeep(true); else dollFinish(); return; }
            if (ds.be) {                                                          // 🧸 기본몸
                if (ds.be === 'open') { beOpen(!!ds.bedirect); return; }
                if (ds.be === 'new') { beOpen(false, true); return; }
                if (ds.be === 'appbase' || ds.be === 'pickapp') { if (DR.doll.base) { dollPush(); DR.doll.base = null; dollChanged(); } DR.pick = true; renderDollRoom(); return; }
                return;
            }
            if (ds.dset) { dSet(ds.dset, ds.val); return; }
            if (ds.dtoggle) { dSet(ds.dtoggle, !dGet(ds.dtoggle)); return; }
            if (ds.ctarget) { DR.clothTarget = ds.ctarget; renderDollPanel(); return; }
            if (ds.dsalon) { DR.salon = ds.dsalon === 'off' || DR.salon === ds.dsalon ? null : ds.dsalon; renderDollRoom(); return; }
            if (ds.dfacereset) { dollPush(); DR.doll.face = dollClone(DOLL_MANNEQUIN.face); dollChanged(); renderDollRoom(); return; }   // 👀
            if (ds.dshapereset) { dollPush(); DR.doll.shape = dollClone(DOLL_MANNEQUIN.shape); dollChanged(); renderDollRoom(); return; }   // 📐
            if (ds.dsalonreset) { dollPush(); Object.assign(DR.doll, { hairCut: 1844, bangCut: 1844, hairGrow: 1, hairSway: 0, hairTipA: 0, hairPaint: [] }); dollChanged(); renderDollRoom(); return; }
            if (ds.dhc) { DR.hcolor = ds.dhc; renderDollPanel(); return; }
            if (ds.dtailor) {
                const t = DR.clothTarget, c = DR.doll.cloth[t], M = DOLL_MANNEQUIN.cloth[t];
                dollPush(); c.len = M.len; c.fl = 1; c.slen = SLEEVE_LEN[c.sleeve] || M.slen; dollChanged(); renderDollRoom(); return;
            }
            if (ds.ddeco) { DR.deco = ds.ddeco; DR.psel = -1; renderDollRoom(); return; }
            if (ds.dpc) { DR.pcolor = ds.dpc; if (DR.psel >= 0 && DR.deco === 'patch') { dollPush(); DR.doll.patch[DR.psel].c = ds.dpc; dollChanged(); renderDollStage(); } renderDollPanel(); return; }
            if (ds.dstamp) { DR.stamp = ds.dstamp; renderDollPanel(); return; }
            if (ds.dpatch) { DR.patchKind = ds.dpatch; DR.psel = -1; renderDollRoom(); return; }
            if (ds.dpatchact && DR.psel >= 0) {
                const P = DR.doll.patch; dollPush();
                if (ds.dpatchact === 'del') { P.splice(DR.psel, 1); DR.psel = -1; }
                else { const c = dollClone(P[DR.psel]); c.x += 8; c.y += 8; P.push(c); DR.psel = P.length - 1; }
                dollChanged(); renderDollRoom(); return;
            }
            if (ds.ddecoclear) { dollPush(); DR.doll[ds.ddecoclear] = []; DR.psel = -1; dollChanged(); renderDollRoom(); return; }
            if (ds.dmode) {
                DR.mode[DOLL_STEPS[DR.step].id] = ds.dmode;
                renderDollRoom(); return;
            }
            if (ds.dhard) { hardOpen(); return; }
            if (ds.deasy) { easyToVec(); return; }                                    // 🔥 ✏️ 벡터 편집기
            if (ds.daction === 'undo') { dollUndo(); return; }
            if (ds.daction === 'redo') { dollRedo(); return; }
        });
        document.addEventListener('input', e => {
            const t = e.target, room = document.getElementById('dollRoom');
            if (!room || !room.contains(t)) return;
            dollActive();
            const once = () => { if (DR.gest !== t) { dollPush(); DR.gest = t; } };   // ↩ 슬라이더 · 색 = 끌거나 고르는 한 번이 되돌리기 한 칸 (놓으면 = change 에서 끝)
            if (t.dataset.drange) {
                once();
                const ks = t.dataset.drange.split('.'), last = ks.pop();
                ks.reduce((o, k) => o[k], DR.doll)[last] = parseFloat(t.value);
                t.parentElement.querySelector('span').textContent = fmtVal(t.dataset.fmt, t.value);
                dollChanged(); renderDollStage();
            }
            if (t.dataset.dx) {
                const k = t.dataset.dx, v = parseFloat(t.value), span = t.parentElement.querySelector('span');
                if (k.startsWith('patch-')) {
                    const q = DR.doll.patch[DR.psel]; if (!q) return;
                    once(); q[k.slice(6)] = v; span.textContent = k === 'patch-s' ? Math.round(v * 100) + '%' : v + '°';
                    dollChanged(); renderDollStage();
                } else { DR[k] = v; span.textContent = k === 'ps' ? Math.round(v * 100) + '%' : v; }
            }
            if (t.dataset.dhcin) DR.hcolor = t.value;
            if (t.dataset.dpcin) { DR.pcolor = t.value; if (DR.psel >= 0 && DR.deco === 'patch') { once(); DR.doll.patch[DR.psel].c = t.value; dollChanged(); renderDollStage(); } }
            if (t.dataset.dcolor) { once(); const ks = t.dataset.dcolor.split('.'), last = ks.pop(); ks.reduce((o, k) => o[k], DR.doll)[last] = t.value; dollChanged(); renderDollStage(); }
        });
        document.addEventListener('change', e => {
            const t = e.target, room = document.getElementById('dollRoom');
            if (!room || !room.contains(t)) return;
            DR.gest = null;
            if (t.dataset.dcolor) renderDollPanel();
            if (t.dataset.dcolorpick) renderDollPanel();
        });

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['doll-panel'] = true;
