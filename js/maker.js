/* 말랑달콤 다이어리 - js/maker.js · MK v3 (도련 11-05)
   🧵 만들기 엔진 하나 = 앱 다꾸 작업실 · 🛠 상품공방이 똑같이 써요 (상품공방에는 이 파일을 통째로 넣어 둬요 · 버전 MK.v 가 같아야 해요)
   - 개발자가 상품공방에서 만드는 것 = 다꾸러가 앱에서 만드는 것 (기능 · 고를 거리 · 저장 모양이 같아요)
   - 무늬 (PATS) : 한 줄 = 한 무늬 · 새 무늬 = 여기 한 줄 → 배경지 · 벽지 · 마스킹테이프 · 떡메 · 메모지 · 속지 바탕에 저절로
   - 레시피 (다시 열어 고칠 수 있는 설정값) → 그림(svg) : tileSvg(내 배경지 · 내 마테 무늬) · paperSvg(내 떡메 · 메모지 · 속지) = 다꾸러가 앱에서 만드는 것
       무늬 겹 L = [{ p 무늬, c 색, s 칸 크기 px, w 굵기·크기 %, r 기울기 °, o 진하기 }] (두 겹까지) · 그림 겹 im = { src, s 크기 px, m 'grid' 바둑판 | 'brick' 엇갈림 }
   - 값 표 : SPECS 다이어리 규격 · BINDS 묶는 방식 · COLORS 고를 색
   - 🪟 roomSvg = 벽지 · 책상판 디자인(상품 폴더 파일)을 방 한 장에 깔기만
   - 📁 상품 모양은 여기 없어요 (도련 11-18 · 4단계) : 배경지 · 벽지 · 책상판 · 다이어리 표지 · 링 · 내지 무늬 = 상품공방 상품 폴더의 svg · 앱은 보여주기만
   - form(host, kind, rec, onChange) = 만들기 칸 (색 · 무늬 · 크기 …) · draw(host, opt) = ✏️ 그리기 판 · 상품공방 · 앱 모두 이 칸 그대로
   ※ 다른 파일 없이 혼자 동작해요 (상품공방은 앱 파일 없이 열려요) */
(function () {
    const MK = { v: 3 };
    const NS = 'xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"';
    const hex = v => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);
    const num = (v, a, b, d) => { const n = parseFloat(v); return isNaN(n) ? d : Math.max(a, Math.min(b, Math.round(n * 100) / 100)); };
    const esc = htmlEsc;   // 🧰 js/util.js
    const img = v => typeof v === 'string' && /^(data:image\/(png|jpeg|webp|svg\+xml)[;,]|https?:\/\/|\/|[\w.-]+\/)/.test(v) && !/["<>]/.test(v) ? v : '';

    /* ---------- 값 표 (상품공방 · 앱 같이) ---------- */
    MK.SPECS = [['A7', 74, 105], ['A6', 105, 148], ['B6', 128, 182], ['A5', 148, 210], ['B5', 182, 257], ['미니6공', 80, 126], ['바이블', 95, 171], ['슬림', 110, 210], ['라지', 130, 210], ['한달', 85, 165], ['패스포트', 89, 124]];
    /* 📏 종이 mm (도련 11-16 : 만들 때부터 꾸밀 때까지 같은 mm · 상품공방 · 앱이 같은 값)
       MM = 크기를 안 정한 종이의 기본 (🎀 테이프 폭 · 한 롤 길이 · 🧻 떡메 [가로, 세로] · 📝 메모지 가로)
       PXMM = 그리는 판 해상도 (그림 px ÷ mm · 무늬 칸 크기가 어느 판에서나 같은 mm) · drawWH = 그 종이를 그리는 판 [가로, 세로] px
       📃 속지 · 📄 내지 = 종이 한 쪽 (규격 mm) · 양쪽 디자인 = 펼친 두 쪽 (가로 × 2) · 같은 규격 다이어리에만 */
    MK.MM = { tape: 8, tapeLen: 2600, tk: [40, 40], memo: 48 };
    MK.PXMM = { leaf: 60 / 7, tk: 7.5, memo: 55 / 6 };                       // 📃 A6 한 쪽 = 900 × 1269
    MK.mmOf = s => { const m = String(s || '').split(/[×x*]/).map(Number); return m[0] > 0 && m[1] > 0 ? m : null; };   // '105×148' → [105, 148]
    MK.drawWH = (kind, mm, two) => {                                          // two = 📃 양쪽 디자인 (펼친 두 쪽 · 왼쪽 반 = 왼쪽 쪽 · 오른쪽 반 = 오른쪽 쪽)
        const k = MK.PXMM[kind];
        if (kind === 'leaf') { const m = MK.mmOf(mm) || [105, 148]; return [Math.round(m[0] * (two ? 2 : 1) * k), Math.round(m[1] * k)]; }
        if (kind === 'tk') { const m = Array.isArray(mm) && +mm[0] > 0 && +mm[1] > 0 ? mm : MK.MM.tk; return [Math.round(m[0] * k), Math.round(m[1] * k)]; }
        if (kind === 'memo') { const w = +mm > 0 ? +mm : MK.MM.memo; return [Math.round(w * k), Math.round(w * k * 300 / 440)]; }
        return null;
    };
    /* 🪑 책상 위 권 = 종이 규격 × 28% (도련 12-29 '너무 작아' · 예전 20% · 앱 js/desk.js · 🛠 상품공방 책상 테스트가 같은 식) : 규격 mm × MMPX × DESK_K
       그림의 잔 px (모서리 · 책등 · 글씨 · 두께) 는 20% 때 그린 값 → DESK_Z 배로 통째로 키워요 (css zoom --dkz) · 세운 모습 = 표지 + 위 고리 8 · 꽂은 모습 = 두께 24 · 책등 위아래 15 · 눕힌 모습 = A6 를 LAY 크기로 그린 그림을 줄여서 (css --lk = deskLk) */
    MK.MMPX = 96 / 25.4;                                                       // 📏 1mm = CSS px (앱 js/skins.js MM_PX)
    MK.GAP = { ring: 8 };                                                    // 🔗 묶는 방식마다 두 쪽 사이 틈 mm (링 바인더 = 책등 · 링 자리 · 나머지 = 0 · 바인더 종류가 늘면 여기 한 줄)
    MK.STK_MM = 644 / 148;                                                     // 🏷️ 스티커 그림 1mm = 4.35px (시트 A6 세로 148mm = 644px · 도구/AI도구/스티커정리 · 앱 js/skins.js STK_MM)
    MK.DESK_K = .28; MK.DESK_Z = MK.DESK_K / .2; MK.LAY = [150, 144]; MK.DESK_TILT = 55;                    // 🛏 눕힌 각도 (도련 11-16 : 71° 는 너무 납작해서 작아 보였어요 · css --dk-tilt)
    MK.deskLk = () => 105 * MK.MMPX * MK.DESK_K / MK.LAY[0];
    MK.deskVol = (mm, p) => { const m = (Array.isArray(mm) ? mm : MK.mmOf(mm)) || [105, 148], f = MK.MMPX * MK.DESK_K, z = MK.DESK_Z, w = m[0] * f, h = m[1] * f;
        return p === 'side' ? [Math.round(24 * z), Math.round(h + 15 * z)] : p === 'lay' ? [Math.round(w), Math.round(MK.LAY[1] * MK.deskLk() * m[1] / 148)] : [Math.round(w), Math.round(h + 8 * z)]; };
    MK.BINDS = [['ring', '링'], ['thin', '실 제본'], ['tn', '고무 밴드'], ['spread', '책갈피 끈'], ['hard', '하드커버']];
    MK.COLORS = ['#ff9dbb', '#ffb3c7', '#f4a582', '#ffd479', '#8fd0b7', '#9fd3ea', '#c4b2f2', '#d9c2a6', '#a3714f', '#5a4652', '#ffffff', '#fff6cf', '#fff0f5', '#eefaf4', '#eef5ff', '#f6f0ff', '#e9d5b3', '#333333'];
    MK.spec = n => { const s = MK.SPECS.find(x => x[0] === n); return s ? { n: s[0], mm: `${s[1]}×${s[2]}`, r: Math.round(s[2] / s[1] * 1e6) / 1e6 } : null; };

    /* ---------- 색 ---------- */
    const mix = (a, b, p) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - p) + parseInt(b.substr(i, 2), 16) * p).toString(16).padStart(2, '0')).join('');
    MK.mix = mix; MK.defs = defsOf; MK.NS = NS;   // 🧁 상품공방 mkTool (마테 · 책상판 · 보기 그림) 도 같이 써요 (도련 12-05)
    /* 📔 다이어리 4색 : 표지 색 하나 → 표지 · 테두리 · 강조 · 속지 (다꾸러가 하나씩 바꿀 수도 있어요) */
    MK.dyAuto = c => { c = hex(c) ? c.toLowerCase() : '#ff9dbb'; return { 표지색: `linear-gradient(135deg, ${c} 0%, ${mix(c, '#ffffff', .55)} 99%)`, 테두리색: mix(c, '#ffffff', .3), 강조색: mix(c, '#000000', .18), 속지색: mix(c, '#ffffff', .9) }; };

    /* ---------- 무늬 (한 줄 = 한 무늬 · s = 칸 크기 · k = 굵기·크기 배율) ---------- */
    MK.PATS = [
        ['dot', '물방울', (c, s, k) => `<circle cx="${s * .28}" cy="${s * .28}" r="${s * .17 * k}" fill="${c}"/><circle cx="${s * .78}" cy="${s * .78}" r="${s * .17 * k}" fill="${c}"/>`],
        ['pdot', '작은 점', (c, s, k) => `<circle cx="${s / 2}" cy="${s / 2}" r="${s * .1 * k}" fill="${c}"/>`],
        ['stripe', '줄무늬', (c, s, k) => `<rect width="${s * .5 * k}" height="${s}" fill="${c}"/>`],
        ['hstripe', '가로 줄', (c, s, k) => `<rect width="${s}" height="${s * .5 * k}" fill="${c}"/>`],
        ['diag', '사선', (c, s, k) => `<path d="M${-s / 4} ${s / 4} L${s / 4} ${-s / 4} M0 ${s} L${s} 0 M${s * .75} ${s * 1.25} L${s * 1.25} ${s * .75}" stroke="${c}" stroke-width="${s * .28 * k}"/>`],
        ['check', '깅엄', (c, s, k) => `<rect width="${s * .5 * k}" height="${s}" fill="${c}" opacity=".5"/><rect width="${s}" height="${s * .5 * k}" fill="${c}" opacity=".5"/>`],
        ['grid', '격자', (c, s, k) => `<path d="M${s} 0 V${s} M0 ${s} H${s}" stroke="${c}" stroke-width="${Math.max(.8, s / 14) * k}"/>`],
        ['heart', '하트', (c, s, k) => `<path transform="translate(${s / 2} ${s / 2}) scale(${s / 24 * k}) translate(-10 -10.5)" d="M10 17 C2 11 3 4 7 4 C9 4 10 6 10 7 C10 6 11 4 13 4 C17 4 18 11 10 17Z" fill="${c}"/>`],
        ['star', '별', (c, s, k) => `<path transform="translate(${s / 2} ${s / 2}) scale(${s / 20 * k}) translate(-8 -7.5)" d="M8 1 l2 4.4 4.8.5 -3.6 3.2 1 4.7 -4.2 -2.4 -4.2 2.4 1 -4.7 -3.6 -3.2 4.8 -.5z" fill="${c}"/>`],
        ['flower', '꽃', (c, s, k) => { const h = s / 2; return `<g transform="translate(${h} ${h}) scale(${k}) translate(${-h} ${-h})"><g fill="${c}">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="${h}" cy="${h * .55}" rx="${s * .11}" ry="${s * .19}" transform="rotate(${a} ${h} ${h})"/>`).join('')}</g><circle cx="${h}" cy="${h}" r="${s * .1}" fill="#fff"/></g>`; }],
        ['wave', '물결', (c, s, k) => { const h = s / 2; return `<path d="M0 ${h} q${s / 4} ${-s / 4} ${h} 0 t${h} 0" stroke="${c}" stroke-width="${Math.max(1.2, s / 10) * k}" fill="none"/>`; }],
        ['scallop', '스캘럽', (c, s, k) => { const h = s / 2; return `<path d="M0 ${h} a${h / 2} ${h / 2} 0 0 0 ${h} 0 a${h / 2} ${h / 2} 0 0 0 ${h} 0" stroke="${c}" stroke-width="${Math.max(1.2, s / 12) * k}" fill="none"/>`; }],
        ['stitch', '바느질 선', (c, s, k) => `<path d="M0 ${s * .3} H${s * .6} M0 ${s * .8} H${s * .6}" stroke="${c}" stroke-width="${Math.max(1, s / 14) * k}" stroke-linecap="round"/>`],
        ['cloud', '구름', (c, s, k) => `<path transform="translate(${s / 2} ${s / 2}) scale(${s / 26 * k}) translate(-12 -8)" d="M6 14 a4 4 0 0 1 0-8 a5 5 0 0 1 9-2 a4 4 0 0 1 5 4 a3 3 0 0 1 -1 6z" fill="${c}"/>`],
        ['cherry', '체리', (c, s, k) => `<g transform="translate(${s / 2} ${s / 2}) scale(${s / 26 * k}) translate(-12 -12)"><path d="M12 3 Q11 9 7 14 M12 3 Q14 9 17 14" stroke="#6aa86b" stroke-width="1.4" fill="none"/><circle cx="7" cy="16" r="4" fill="${c}"/><circle cx="17" cy="16" r="4" fill="${c}"/></g>`]
    ];
    const pat = id => MK.PATS.find(p => p[0] === id);

    /* ---------- 레시피 확인 (정해진 모양만 통과) ---------- */
    const cleanL = L => (Array.isArray(L) ? L : []).slice(0, 2).map(l => l && pat(l.p) ? { p: l.p, c: hex(l.c) ? l.c : '#f9cfdd', s: num(l.s, 6, 240, 40), w: num(l.w, 20, 300, 100), r: num(l.r, 0, 180, 0), o: num(l.o, .1, 1, 1) } : null).filter(Boolean);
    const cleanIm = m => m && img(m.src) ? { src: m.src, s: num(m.s, 8, 600, 80), g: num(m.g, 0, 200, 0), o: num(m.o, .1, 1, 1), m: m.m === 'brick' ? 'brick' : 'grid' } : null;
    MK.clean = (kind, r) => {
        r = r && typeof r === 'object' ? r : {};
        const base = { bg: hex(r.bg) ? r.bg : (kind === 'paper' ? '#ffffff' : '#fff6f9'), L: cleanL(r.L) };
        const im = cleanIm(r.im); if (im) base.im = im;
        if (kind === 'paper') Object.assign(base, { g: ['plain', 'line', 'grid', 'dot'].includes(r.g) ? r.g : 'plain', lc: hex(r.lc) ? r.lc : '#f6d5df', gap: num(r.gap, 8, 60, 26), top: num(r.top, 0, 200, 0), rad: num(r.rad, 0, 40, 0), bd: !!r.bd, bw: num(r.bw, 1, 14, 3), bc: hex(r.bc) ? r.bc : '#ff9dbb', head: String(r.head || '').replace(/[<>]/g, '').slice(0, 20), glue: hex(r.glue) ? r.glue : '' });
        if (kind === 'tape') Object.assign(base, { text: String(r.text || '').replace(/[<>]/g, '').slice(0, 24), tc: hex(r.tc) ? r.tc : '#ffffff' });
        return base;
    };

    /* ---------- 그리기 ---------- */
    function defsOf(r, id) {                                                     // 무늬 겹 · 그림 겹 → <pattern>
        let d = '', fill = '';
        r.L.forEach((l, i) => {
            const k = l.w / 100, s = l.s, off = i ? ` x="${s / 2}" y="${s / 2}"` : '';
            d += `<pattern id="${id}${i}" width="${s}" height="${s}" patternUnits="userSpaceOnUse"${off}${l.r ? ` patternTransform="rotate(${l.r})"` : ''}><g opacity="${l.o}">${pat(l.p)[2](l.c, s, k)}</g></pattern>`;
            fill += `<rect width="100%" height="100%" fill="url(#${id}${i})"/>`;
        });
        if (r.im) {
            const s = r.im.s, g = r.im.g, P = s + g, b = r.im.m === 'brick', u = esc(r.im.src), at = (x, y) => `<image href="${u}" xlink:href="${u}" x="${x}" y="${y}" width="${s}" height="${s}" preserveAspectRatio="xMidYMid meet"/>`;
            d += `<pattern id="${id}m" width="${P}" height="${b ? P * 2 : P}" patternUnits="userSpaceOnUse"><g opacity="${r.im.o}">${at(g / 2, g / 2)}${b ? at(g / 2 + P / 2, g / 2 + P) + at(g / 2 - P / 2, g / 2 + P) : ''}</g></pattern>`;
            fill = `<rect width="100%" height="100%" fill="url(#${id}m)"/>` + fill;
        }
        return { d, fill };
    }
    /* 🌈 배경지 · 🧱 벽지 : W · H 없으면 = 크기 없는 그림 (css 배경으로 깔면 어디든 끊김 없이 · 기울여도) */
    MK.tileSvg = (r, W, H) => {
        r = MK.clean('tile', r); const { d, fill } = defsOf(r, 'k');
        const sz = W ? ` width="${W}" height="${H || W}" viewBox="0 0 ${W} ${H || W}"` : ' width="100%" height="100%"';
        return `<svg ${NS}${sz} preserveAspectRatio="none"><defs>${d}</defs><rect width="100%" height="100%" fill="${r.bg}"/>${fill}</svg>`;
    };
    /* 🧻 떡메 · 📝 메모지 · 📃 속지 : 종이 + 무늬 바탕 + 줄 + 테두리 + 머리글 + 풀칠 띠 */
    MK.paperSvg = (r, W, H) => {
        r = MK.clean('paper', r); const { d, fill } = defsOf(r, 'p'), g = r.gap, t = r.top + (r.glue ? H * .06 : 0); let lines = '';
        if (r.g === 'line') for (let y = t + g; y < H - 6; y += g) lines += `<path d="M12 ${y} H${W - 12}" stroke="${r.lc}" stroke-width="1.2"/>`;
        if (r.g === 'grid') { for (let y = t; y <= H; y += g) lines += `<path d="M0 ${y} H${W}" stroke="${r.lc}" stroke-width="1"/>`; for (let x = 0; x <= W; x += g) lines += `<path d="M${x} ${t} V${H}" stroke="${r.lc}" stroke-width="1"/>`; }
        if (r.g === 'dot') for (let y = t + g / 2; y < H; y += g) for (let x = g / 2; x < W; x += g) lines += `<circle cx="${x}" cy="${y}" r="1.6" fill="${r.lc}"/>`;
        const bw = r.bd ? r.bw : 0;
        return `<svg ${NS} width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${d}<clipPath id="pk"><rect x="${bw / 2}" y="${bw / 2}" width="${W - bw}" height="${H - bw}" rx="${r.rad}"/></clipPath></defs><g clip-path="url(#pk)"><rect width="${W}" height="${H}" fill="${r.bg}"/>${fill}${lines}`
            + (r.glue ? `<rect width="${W}" height="${H * .06}" fill="${r.glue}"/>` : '')
            + (r.head ? `<text x="${W / 2}" y="${(r.glue ? H * .06 : 0) + Math.max(18, r.top * .55)}" text-anchor="middle" font-family="sans-serif" font-weight="800" font-size="${Math.max(14, W * .06)}" fill="${r.lc}">${esc(r.head)}</text>` : '')
            + `</g>${bw ? `<rect x="${bw / 2}" y="${bw / 2}" width="${W - bw}" height="${H - bw}" rx="${r.rad}" fill="none" stroke="${r.bc}" stroke-width="${bw}"/>` : ''}</svg>`;
    };
    MK.url = svg => svgData(svg);
    MK.css = r => { r = MK.clean('tile', r); return { backgroundColor: r.bg, backgroundImage: `url("${MK.url(MK.tileSvg(r))}")`, backgroundSize: '100% 100%' }; };   // 크기 없는 그림 = 칸 크기 그대로 이어져요
    /* svg → png (캔버스 · 그림 겹이 있어도) */
    MK.png = (svg, W, H) => new Promise((ok, no) => { const i = new Image(); i.onload = () => { try { const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(i, 0, 0, W, H); ok(c.toDataURL('image/png')); } catch (e) { no(e); } }; i.onerror = no; i.src = MK.url(svg); });

    /* ---------- 👀 보기 그림 (도련 11-05 · 상품공방에서 눈으로 고르기 · 앱과 같은 모습) ---------- */
    /* 🪟 방 한 장 (1920 × 1080 · 도련 11-14 새 기준 · 옆벽 없음) : wall = { img · iw · ih } · top = { t 책상색 5 · img · iw · ih 나뭇결 } · sw = 견본
       💡 선 없이 빛과 그늘로 (도련 12-28 시안 101 나 '약간 덜 사실적으로' = 부드러운 그림) : 왼쪽 위에서 드는 옅은 빛 · 벽 아래 옅은 그늘 · 윗면 안쪽 그늘 띠 · 앞 모서리 빛 (모든 벽지 · 책상판 같이) · data-an="1" = js/anime.js 가 색을 납작하게 바꾸지 않아요 */
    MK.roomSvg = (wall, top, sw) => {
        if (!wall && !top) return '';
        const k = sw ? 'm' + Math.random().toString(36).slice(2, 7) : 'dk', t = top && top.t;
        const pat = (c, pid, y) => c.img ? `<pattern id="${pid}" width="${c.iw}" height="${c.ih}" patternUnits="userSpaceOnUse"${y ? ` patternTransform="translate(0 ${y})"` : ''}><image href="${c.img}" width="${c.iw}" height="${c.ih}"/></pattern>` : '';   // 📁 벽 · 윗면 = 그 상품 디자인 한 칸 (도련 11-18 · 단색 코드 없음)
        const G = (id, st) => `<linearGradient id="${k + id}" x2="0" y2="1">${st.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
        const R = (y, h, f) => `<rect x="0" y="${y}" width="1920" height="${h}" fill="${f}"/>`, u = id => `url(#${k + id})`, SH = '#5a3446';
        let defs = '', body = '';
        if (wall) {
            defs += pat(wall, k + 'W') + `<radialGradient id="${k}L" gradientUnits="userSpaceOnUse" cx="620" cy="120" r="1500"><stop offset="0" stop-color="#fffdf4" stop-opacity=".09"/><stop offset=".5" stop-color="#fffdf4" stop-opacity="0"/></radialGradient>` + G('B', [[0, SH, 0], [1, SH, .035]]);
            body += R(0, 826, u('W')) + R(0, 826, u('L')) + R(720, 106, u('B'));   // 🪟 벽 한 장 (도련 11-14 : 꺾인 옆벽 없앴어요)
        }
        if (t) {
            defs += pat(top, k + 'T', 826) + G('S', [[0, SH, .11], [.2, SH, .03], [.5, SH, 0]]) + G('E', [[0, '#fff', .22], [.3, '#fff', .06], [1, SH, .045]]) + G('U', [[0, SH, .11], [.5, SH, 0]]);
            body += R(826, 181, t[0]) + (top.img ? R(826, 181, u('T')) : '') + R(826, 181, u('S')) + `<g opacity=".45">${R(826, 22, t[1])}</g>`   // 🪵 윗면 · 안쪽 그늘 띠
                + R(1007, 30, t[3]) + R(1007, 30, u('E')) + R(1037, 43, t[4]) + R(1037, 43, u('U')) + '<path d="M0 1007.5H1920" stroke="#fff" stroke-width="2.6" opacity=".55"/>';   // 앞 모서리 · 앞면
        }
        const vb = !sw ? '0 0 1920 1080' : sw === 'all' ? '0 0 1920 1080' : wall ? '0 0 1920 804' : '0 818 1920 262';   // 견본 = 벽만 · 책상만 · all = 방 전체
        return `<svg ${sw ? 'class="ds-sw"' : 'class="desk-skin"'} ${NS} data-an="1" viewBox="${vb}" preserveAspectRatio="${sw ? 'xMidYMid slice' : 'none'}" aria-hidden="true"><defs>${defs}</defs>${body}</svg>`;
    };

    /* ---------- 만들기 칸 (form) ---------- */
    const CSS = `.mk{display:flex;flex-direction:column;gap:10px;font-size:13px;color:#5a3d4a}.mk-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.mk-row>label{flex:none;width:72px;font-weight:700;font-size:12.5px}
.mk-cols{display:flex;flex-wrap:wrap;gap:4px;align-items:center}.mk-cols button{width:22px;height:22px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px #e3cdd6;cursor:pointer;padding:0}.mk-cols button.on{box-shadow:0 0 0 2.5px #c2457a}.mk-cols input[type=color]{width:28px;height:24px;border:0;padding:0;background:none;cursor:pointer}
.mk-pats{display:grid;grid-template-columns:repeat(auto-fill,minmax(52px,1fr));gap:5px;flex:1}.mk-pats button{display:flex;flex-direction:column;align-items:center;gap:2px;padding:3px;border:1.5px solid #f0d7e1;border-radius:9px;background:#fff;cursor:pointer;font-size:10.5px;color:#7a5a68}.mk-pats button.on{border-color:#c2457a;background:#fff0f5;color:#b1407a;font-weight:800}.mk-pats i{display:block;width:40px;height:30px;border-radius:6px;border:1px solid #f3e3ea}
.mk-range{flex:1;display:flex;align-items:center;gap:6px}.mk-range input{flex:1;min-width:80px}.mk-range b{min-width:34px;text-align:right;font-size:12px}.mk-chips{display:flex;flex-wrap:wrap;gap:4px}.mk-chips button{padding:4px 10px;border:1.5px solid #f0d7e1;border-radius:999px;background:#fff;cursor:pointer;font:inherit;font-size:12px;color:#7a5a68}.mk-chips button.on{border-color:#c2457a;background:#fff0f5;color:#b1407a;font-weight:800}
.mk-sec{border:1.5px dashed #f0d7e1;border-radius:12px;padding:8px 10px;display:flex;flex-direction:column;gap:8px}.mk-sec>h5{margin:0;font-size:12.5px;display:flex;align-items:center;gap:6px}.mk-sec.off>:not(h5){display:none}.mk input[type=text]{flex:1;min-width:0;padding:5px 8px;border:1.5px solid #f0d7e1;border-radius:8px;font:inherit}.mk-img{display:flex;align-items:center;gap:8px}.mk-img img{width:44px;height:44px;object-fit:cover;border-radius:8px;border:1px solid #eee}`;
    function style() { if (document.getElementById('mkCss')) return; const s = document.createElement('style'); s.id = 'mkCss'; s.textContent = CSS; document.head.appendChild(s); }
    const swatch = (p, c, bg) => `background:url("${MK.url(MK.tileSvg({ bg: hex(bg) ? bg : '#ffffff', L: [{ p, c, s: 16 }] }))}") 0 0/100% 100%`;   // 무늬 고르기 칸 = 지금 바탕색 위에
    /* 칸 정의 : [키, 이름, 종류, 처음 값, 더] · 종류 = color · range [최소, 최대, 단위] · chips [[값, 이름]] · check · text · img · layer(무늬 겹) */
    const LAYER = i => ['L' + i, i ? '두 번째 무늬 (겹치기)' : '무늬', 'layer', null];
    MK.FIELDS = {
        tile: [['bg', '바탕색', 'color', '#fff6f9'], LAYER(0), LAYER(1), ['im', '그림으로 (내 사진 · 그림 반복)', 'img', null]],
        tape: [['bg', '바탕색', 'color', '#ffc9d9'], LAYER(0), LAYER(1), ['im', '그림으로 (사진 · 그림)', 'img', null], ['text', '글씨', 'text', ''], ['tc', '글씨 색', 'color', '#ffffff']],
        paper: [['bg', '종이 색', 'color', '#ffffff'], ['g', '줄', 'chips', 'plain', [['plain', '무지'], ['line', '줄'], ['grid', '모눈'], ['dot', '도트']]], ['lc', '줄 색', 'color', '#f6d5df'], ['gap', '줄 간격', 'range', 26, [8, 60, 'px']], ['top', '위 여백', 'range', 0, [0, 200, 'px']],
            LAYER(0), LAYER(1), ['im', '그림 바탕 (사진)', 'img', null], ['bd', '테두리', 'check', false], ['bw', '테두리 굵기', 'range', 3, [1, 14, 'px']], ['bc', '테두리 색', 'color', '#ff9dbb'], ['rad', '모서리 둥글게', 'range', 0, [0, 40, 'px']], ['head', '머리글', 'text', ''], ['glue', '풀칠 띠 (떡메)', 'color', '']],
    };
    /* host 에 만들기 칸 · onChange(레시피) · opt.only = 보일 키만 · opt.size(px) = 그림 크기 기본 */
    MK.form = (host, kind, rec, onChange, opt) => {
        style(); opt = opt || {};
        let r = MK.clean(kind, rec); const F = MK.FIELDS[kind].filter(f => !opt.only || opt.only.includes(f[0]) || (f[2] === 'layer' && opt.only.includes('L')));
        const pnt = [];                                                        // 바탕색 · 무늬 색이 바뀌면 무늬 고르기 칸도 다시
        const fire = () => { r = MK.clean(kind, r); pnt.forEach(f => f()); onChange(r); };
        const box = document.createElement('div'); box.className = 'mk';
        const cols = (val, set, allowNone) => { const w = document.createElement('div'); w.className = 'mk-cols';
            w.innerHTML = (allowNone ? `<button type="button" data-c="" title="없음" style="background:repeating-linear-gradient(45deg,#fff 0 3px,#f3c1d1 3px 5px)" class="${val ? '' : 'on'}"></button>` : '') + MK.COLORS.map(c => `<button type="button" data-c="${c}" style="background:${c}" class="${c === val ? 'on' : ''}"></button>`).join('') + `<input type="color" value="${hex(val) ? val : '#ffffff'}" title="다른 색">`;
            w.onclick = e => { const b = e.target.closest('button'); if (!b) return; w.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); set(b.dataset.c); };
            w.querySelector('input').oninput = e => { w.querySelectorAll('button').forEach(x => x.classList.remove('on')); set(e.target.value); };
            return w; };
        const range = (val, [a, b, u], set) => { const w = document.createElement('div'); w.className = 'mk-range'; w.innerHTML = `<input type="range" min="${a}" max="${b}" value="${val}"><b>${val}${u}</b>`; const i = w.querySelector('input'); i.oninput = () => { w.querySelector('b').textContent = i.value + u; set(+i.value); }; return w; };
        const row = (name, el) => { const d = document.createElement('div'); d.className = 'mk-row'; d.innerHTML = `<label>${name}</label>`; d.appendChild(el); return d; };
        F.forEach(([k, name, t, def, more]) => {
            if (t === 'color') box.appendChild(row(name, cols(r[k], v => { r[k] = v; fire(); }, k === 'glue')));
            else if (t === 'range') box.appendChild(row(name, range(r[k], more, v => { r[k] = v; fire(); })));
            else if (t === 'text') { const i = document.createElement('input'); i.type = 'text'; i.value = r[k] || ''; i.maxLength = 24; i.oninput = () => { r[k] = i.value; fire(); }; box.appendChild(row(name, i)); }
            else if (t === 'check') { const i = document.createElement('input'); i.type = 'checkbox'; i.checked = !!r[k]; i.onchange = () => { r[k] = i.checked; fire(); }; box.appendChild(row(name, i)); }
            else if (t === 'chips') { const w = document.createElement('div'); w.className = 'mk-chips'; w.innerHTML = more.map(([v, n]) => `<button type="button" data-v="${v}" class="${v === r[k] ? 'on' : ''}">${n}</button>`).join(''); w.onclick = e => { const b = e.target.closest('button'); if (!b) return; w.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); r[k] = b.dataset.v; fire(); }; box.appendChild(row(name, w)); }
            else if (t === 'img') {
                const sec = document.createElement('div'); sec.className = 'mk-sec' + (r.im ? '' : ' off');
                sec.innerHTML = `<h5><input type="checkbox"${r.im ? ' checked' : ''}> ${name}</h5><div class="mk-img"><img alt="" src="${r.im ? esc(r.im.src) : ''}"><button type="button" class="btn">🖼️ 사진 고르기</button><input type="file" accept="image/*" hidden></div>`;
                const on = sec.querySelector('h5 input'), file = sec.querySelector('input[type=file]'), pv = sec.querySelector('img');
                const im = () => r.im || (r.im = { src: '', s: 80, g: 0, o: 1, m: 'grid' });
                sec.appendChild(row('크기', range(r.im ? r.im.s : 80, [20, 400, 'px'], v => { im().s = v; fire(); })));
                if (kind !== 'paper') sec.appendChild(row('간격', range(r.im ? r.im.g : 0, [0, 200, 'px'], v => { im().g = v; fire(); })));
                sec.appendChild(row('진하기', range(r.im ? Math.round(r.im.o * 100) : 100, [10, 100, '%'], v => { im().o = v / 100; fire(); })));
                const lay = document.createElement('div'); lay.className = 'mk-chips'; lay.innerHTML = `<button type="button" data-v="grid" class="${!r.im || r.im.m === 'grid' ? 'on' : ''}">바둑판</button><button type="button" data-v="brick" class="${r.im && r.im.m === 'brick' ? 'on' : ''}">엇갈림</button>`;
                lay.onclick = e => { const b = e.target.closest('button'); if (!b) return; lay.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); im().m = b.dataset.v; fire(); };
                if (kind !== 'paper') sec.appendChild(row('놓기', lay));
                on.onchange = () => { sec.classList.toggle('off', !on.checked); if (!on.checked) { delete r.im; fire(); } else if (!(r.im && r.im.src)) file.click(); };
                sec.querySelector('button.btn').onclick = () => file.click();
                file.onchange = () => { const f = file.files && file.files[0]; file.value = ''; if (!f) return; const fr = new FileReader(); fr.onload = () => shrink(fr.result, opt.imgPx || 512).then(u => { im().src = u; pv.src = u; on.checked = true; sec.classList.remove('off'); fire(); }); fr.readAsDataURL(f); };
                box.appendChild(sec);
            }
            else if (t === 'layer') {
                const i = +k.slice(1), has = !!r.L[i], sec = document.createElement('div'); sec.className = 'mk-sec' + (has ? '' : ' off');
                const L = () => r.L[i] || (r.L[i] = { p: 'dot', c: i ? '#ffffff' : '#f9cfdd', s: 40, w: 100, r: 0, o: 1 });
                const cur = r.L[i] || { p: 'dot', c: i ? '#ffffff' : '#f9cfdd', s: 40, w: 100, r: 0, o: 1 };
                sec.innerHTML = `<h5><input type="checkbox"${has ? ' checked' : ''}> ${name}</h5>`;
                const pats = document.createElement('div'); pats.className = 'mk-pats';
                let pk = '';
                const paintPats = () => { const c = (r.L[i] || cur).c, k = c + r.bg + (r.L[i] || cur).p; if (k === pk) return; pk = k; pats.innerHTML = MK.PATS.map(p => `<button type="button" data-p="${p[0]}" class="${p[0] === (r.L[i] || cur).p ? 'on' : ''}"><i style='${swatch(p[0], c, r.bg)}'></i>${p[1]}</button>`).join(''); };
                paintPats(); pnt.push(paintPats);
                pats.onclick = e => { const b = e.target.closest('button'); if (!b) return; pats.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); L().p = b.dataset.p; fire(); };
                sec.appendChild(pats);
                sec.appendChild(row('색', cols(cur.c, v => { L().c = v; fire(); })));
                sec.appendChild(row('칸 크기', range(cur.s, [6, 240, 'px'], v => { L().s = v; fire(); })));
                sec.appendChild(row('굵기·크기', range(cur.w, [20, 300, '%'], v => { L().w = v; fire(); })));
                sec.appendChild(row('기울기', range(cur.r, [0, 180, '°'], v => { L().r = v; fire(); })));
                sec.appendChild(row('진하기', range(Math.round(cur.o * 100), [10, 100, '%'], v => { L().o = v / 100; fire(); })));
                const on = sec.querySelector('h5 input');
                on.onchange = () => { sec.classList.toggle('off', !on.checked); if (on.checked) { r.L[i] = Object.assign({}, cur, r.L[i]); if (i && !r.L[0]) r.L[0] = Object.assign({}, cur); } else r.L.splice(i, 1); fire(); };
                box.appendChild(sec);
            }
        });
        host.innerHTML = ''; host.appendChild(box); fire();
        return { get: () => MK.clean(kind, r) };
    };
    /* ---------- ✏️ 그리기 판 (draw) : 상품공방 직접 그리기 · 앱 그려서 배경지 · 마테 그리기가 같은 판 (도련 11-05) ----------
       도구 : 펜 · 붓 · 지우개 · 선 · 네모 · 동그라미 · 하트 · 별 · 도장 · 채우기 · 글씨 · 스포이드 · 되돌리기 · 다시 · 비우기
       opt = { W, H 판 크기 px · base 바탕 그림 주소 · vector (svg 바탕은 판 크기까지 키워요) · wrap 이어그리기 (true · false = 칸만 · 없으면 칸 없이 늘 꺼짐)
               bg 바탕색 (색이면 바탕색 칸이 생겨요 · 그림은 투명 · 바탕색은 따로) · sizes [[이름, W, H]] 판 크기 고르기 (그린 것은 늘이고 줄여요) · resize 판 크기 숫자로
               white 흰 바탕 칸 (상품공방) · view 판이 보이는 최대 너비 px · onChange(판) }
       돌려주는 판 = { cv 캔버스 · bg · wrap · drawn() · blob() · url(type) · size(W, H) } */
    MK.STAMPS = ['🌸', '⭐', '💖', '🍓', '🍀', '🎀', '🐰', '☁️', '🌙', '🍒', '🌷', '🐾', '🧸', '🍰', '🦋', '✨'];
    const DTOOLS = [['pen', '✏️ 펜'], ['brush', '🖌 붓'], ['erase', '🧽 지우개'], ['line', '╱ 선'], ['rect', '▭ 네모'], ['ellipse', '◯ 동그라미'], ['heart', '♡ 하트'], ['star', '☆ 별'], ['stamp', '💮 도장'], ['fill', '🪣 채우기'], ['text', '🅰 글씨'], ['pick', '💧 스포이드']];
    const SHAPES = ['line', 'rect', 'ellipse', 'heart', 'star'];
    const DCSS = `.mk-dw{display:flex;flex-direction:column;gap:8px}.mk-dw-stage{position:relative;line-height:0;align-self:center;max-width:100%;border-radius:10px;overflow:hidden;box-shadow:0 0 0 1.5px #f0d7e1;background:repeating-conic-gradient(#f4eef1 0 25%,#fff 0 50%) 0 0/16px 16px;touch-action:none}.mk-dw-stage canvas{display:block;width:100%;height:auto}.mk-dw-stage canvas+canvas{position:absolute;inset:0;pointer-events:none}
.mk-dw-tools{display:flex;flex-wrap:wrap;gap:4px}.mk-dw-tools button{padding:4px 9px;border:1.5px solid #f0d7e1;border-radius:999px;background:#fff;cursor:pointer;font:inherit;font-size:12px;color:#7a5a68}.mk-dw-tools button.on{border-color:#c2457a;background:#fff0f5;color:#b1407a;font-weight:800}.mk-dw-stamps button{font-size:18px;padding:2px 6px}.mk-dw [hidden]{display:none!important}`;
    MK.draw = (host, opt) => {
        style(); opt = opt || {};
        if (!document.getElementById('mkDwCss')) { const s = document.createElement('style'); s.id = 'mkDwCss'; s.textContent = DCSS; document.head.appendChild(s); }
        const S = { tool: 'pen', col: '#ff6b81', size: 6, op: 100, fill: true, out: false, oc: '#5b3f4a', stamp: MK.STAMPS[0], text: '', wrap: opt.wrap === true, bg: hex(opt.bg) ? opt.bg : '', white: false, hist: [], redo: [], down: null, drawn: !!opt.base };
        const box = document.createElement('div'); box.className = 'mk mk-dw';
        const chips = (list, cls) => `<div class="mk-dw-tools ${cls || ''}">${list.map(([k, n]) => `<button type="button" data-k="${esc(k)}">${n}</button>`).join('')}</div>`;
        box.innerHTML = `<div class="mk-dw-stage"${opt.view ? ` style="width:${opt.view}px"` : ''}><canvas></canvas><canvas></canvas></div>
            ${chips(DTOOLS, 'mk-dw-t')}${chips(MK.STAMPS.map(s => [s, s]), 'mk-dw-stamps')}
            <div class="mk-row mk-dw-txt"><label>글씨</label><input type="text" maxlength="40" placeholder="쓰고 판을 톡"></div>
            <div class="mk-row"><label>색</label><div class="mk-cols mk-dw-col"></div></div>
            <div class="mk-row"><label>굵기·크기</label><div class="mk-range"><input type="range" min="1" max="80" value="${S.size}" data-v="size"><b>${S.size}</b></div></div>
            <div class="mk-row"><label>진하기</label><div class="mk-range"><input type="range" min="5" max="100" value="100" data-v="op"><b>100%</b></div></div>
            <div class="mk-row mk-dw-sh"><label>도형</label><label style="width:auto;font-weight:400"><input type="checkbox" data-c="fill" checked> 안 채우기</label><label style="width:auto;font-weight:400"><input type="checkbox" data-c="out"> 테두리</label><input type="color" data-c="oc" value="${S.oc}" title="테두리 색"></div>
            ${opt.wrap == null ? '' : `<div class="mk-row"><label>이어그리기</label><label style="width:auto;font-weight:400"><input type="checkbox" data-c="wrap"${S.wrap ? ' checked' : ''}> 판 밖으로 나간 곳이 반대쪽에 이어져요 (반복 무늬)</label></div>`}
            ${S.bg ? '<div class="mk-row"><label>바탕색</label><div class="mk-cols mk-dw-bg"></div></div>' : ''}
            ${opt.white ? '<div class="mk-row"><label>흰 바탕</label><label style="width:auto;font-weight:400"><input type="checkbox" data-c="white"> 저장할 때 흰 바탕 (끄면 투명)</label></div>' : ''}
            ${opt.sizes ? `<div class="mk-row"><label>판 크기</label>${chips(opt.sizes.map(z => [z[1] + 'x' + z[2], z[0]]), 'mk-dw-z')}</div>` : ''}
            ${opt.resize ? '<div class="mk-row"><label>판 크기</label><input type="number" data-n="W" style="width:64px"> × <input type="number" data-n="H" style="width:64px"><button type="button" class="btn" data-a="rs">바꾸기</button></div>' : ''}
            <div class="mk-dw-tools"><button type="button" data-a="undo">↶ 되돌리기</button><button type="button" data-a="redo">↷ 다시</button><button type="button" data-a="clear">🗑 비우기</button></div>`;
        host.innerHTML = ''; host.appendChild(box);
        const q = s => box.querySelector(s), [cv, ov] = box.querySelectorAll('canvas'), x = cv.getContext('2d', { willReadFrequently: true }), o = ov.getContext('2d');
        const api = { cv, get bg() { return S.bg; }, get wrap() { return S.wrap; }, drawn: () => S.drawn };
        let tm = 0; const changed = now => { S.drawn = true; clearTimeout(tm); if (!opt.onChange) return; if (now) opt.onChange(api); else tm = setTimeout(() => opt.onChange(api), 90); };
        const setSize = (w, h, how) => {                                       // how : 'keep' 그대로 · 'scale' 늘이고 줄여요
            const old = how && cv.width ? (() => { const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; c.getContext('2d').drawImage(cv, 0, 0); return c; })() : null;
            cv.width = ov.width = w; cv.height = ov.height = h;
            if (old) how === 'scale' ? x.drawImage(old, 0, 0, w, h) : x.drawImage(old, 0, 0);
            box.querySelectorAll('[data-n]').forEach(i => { i.value = i.dataset.n === 'W' ? w : h; });
            box.querySelectorAll('.mk-dw-z button').forEach(b => b.classList.toggle('on', b.dataset.k === w + 'x' + h));
        };
        setSize(opt.W || 400, opt.H || 400);
        if (opt.base) { const im = new Image(); im.onload = () => { const nw = im.naturalWidth || cv.width, nh = im.naturalHeight || cv.height, k = opt.vector ? Math.max(1, Math.max(opt.W, opt.H) / Math.max(nw, nh)) : 1; setSize(Math.round(nw * k), Math.round(nh * k)); x.drawImage(im, 0, 0, cv.width, cv.height); changed(true); }; im.src = opt.base; }
        const paintCols = (sel, val, set) => { const w = q(sel); if (!w) return; w.innerHTML = MK.COLORS.map(c => `<button type="button" data-c="${c}" style="background:${c}" class="${c === val ? 'on' : ''}"></button>`).join('') + `<input type="color" value="${val}" title="다른 색">`;
            w.onclick = e => { const b = e.target.closest('button'); if (!b) return; w.querySelectorAll('button').forEach(z => z.classList.toggle('on', z === b)); w.querySelector('input').value = b.dataset.c; set(b.dataset.c); };
            w.querySelector('input').oninput = e => { w.querySelectorAll('button').forEach(z => z.classList.remove('on')); set(e.target.value); }; };
        const setCol = c => { S.col = c; paintCols('.mk-dw-col', c, v => { S.col = v; }); };
        setCol(S.col);
        paintCols('.mk-dw-bg', S.bg, v => { S.bg = v; stageBg(); changed(true); });
        const stageBg = () => { q('.mk-dw-stage').style.background = S.bg || ''; };
        stageBg();
        const ui = () => {
            box.querySelectorAll('.mk-dw-t button').forEach(b => b.classList.toggle('on', b.dataset.k === S.tool));
            box.querySelectorAll('.mk-dw-stamps button').forEach(b => b.classList.toggle('on', b.dataset.k === S.stamp));
            q('.mk-dw-stamps').hidden = S.tool !== 'stamp'; q('.mk-dw-txt').hidden = S.tool !== 'text'; q('.mk-dw-sh').hidden = !SHAPES.includes(S.tool) || S.tool === 'line';
        };
        ui();
        box.onclick = e => {
            const b = e.target.closest('button'); if (!b) return;
            const p = b.parentElement;
            if (p.classList.contains('mk-dw-t')) { S.tool = b.dataset.k; ui(); }
            else if (p.classList.contains('mk-dw-stamps')) { S.stamp = b.dataset.k; ui(); }
            else if (p.classList.contains('mk-dw-z')) { const [w, h] = b.dataset.k.split('x').map(Number); snap(); setSize(w, h, 'scale'); changed(true); }
            else if (b.dataset.a === 'undo') undo(); else if (b.dataset.a === 'redo') redo();
            else if (b.dataset.a === 'clear') { snap(); x.clearRect(0, 0, cv.width, cv.height); changed(true); S.drawn = false; }
            else if (b.dataset.a === 'rs') { const n = k => Math.max(8, Math.min(4000, +q(`[data-n="${k}"]`).value || cv[k === 'W' ? 'width' : 'height'])); snap(); setSize(n('W'), n('H'), 'keep'); changed(true); }
        };
        box.querySelectorAll('input[type=range]').forEach(i => i.oninput = () => { S[i.dataset.v] = +i.value; i.nextElementSibling.textContent = i.value + (i.dataset.v === 'op' ? '%' : ''); });
        box.querySelectorAll('[data-c]').forEach(i => { if (i.tagName !== 'INPUT') return; i.oninput = i.onchange = () => { S[i.dataset.c] = i.type === 'checkbox' ? i.checked : i.value; }; });
        q('.mk-dw-txt input').oninput = e => { S.text = e.target.value; };
        /* 되돌리기 */
        const snap = () => { S.hist.push(x.getImageData(0, 0, cv.width, cv.height)); if (S.hist.length > 40) S.hist.shift(); S.redo = []; };
        const put = im => { if (im.width !== cv.width || im.height !== cv.height) setSize(im.width, im.height); x.putImageData(im, 0, 0); changed(true); };
        const undo = () => { if (!S.hist.length) return; S.redo.push(x.getImageData(0, 0, cv.width, cv.height)); put(S.hist.pop()); };
        const redo = () => { if (!S.redo.length) return; S.hist.push(x.getImageData(0, 0, cv.width, cv.height)); put(S.redo.pop()); };
        const key = e => { if (!box.isConnected) { document.removeEventListener('keydown', key); return; } if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !/INPUT|TEXTAREA/.test(document.activeElement && document.activeElement.tagName)) { e.preventDefault(); e.shiftKey ? redo() : undo(); } };
        document.addEventListener('keydown', key);
        /* 그리기 (이어그리기 = 아홉 군데에 같이) */
        const each = (c, fn) => { const ox = S.wrap ? [-cv.width, 0, cv.width] : [0], oy = S.wrap ? [-cv.height, 0, cv.height] : [0]; ox.forEach(dx => oy.forEach(dy => { c.save(); c.translate(dx, dy); fn(c); c.restore(); })); };
        const pen = c => { c.globalAlpha = S.op / 100; c.lineCap = c.lineJoin = 'round'; c.lineWidth = S.size; c.strokeStyle = c.fillStyle = S.col; if (S.tool === 'erase') c.globalCompositeOperation = 'destination-out'; if (S.tool === 'brush') { c.shadowColor = S.col; c.shadowBlur = S.size * .8; } };
        const path = (c, k, x0, y0, x1, y1) => {
            const l = Math.min(x0, x1), t = Math.min(y0, y1), w = Math.abs(x1 - x0), h = Math.abs(y1 - y0); c.beginPath();
            if (k === 'rect') c.rect(l, t, w, h); else if (k === 'ellipse') c.ellipse(l + w / 2, t + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2); else if (k === 'line') { c.moveTo(x0, y0); c.lineTo(x1, y1); }
            else if (k === 'heart') { c.moveTo(l + w / 2, t + h * .95); c.bezierCurveTo(l - w * .1, t + h * .55, l + w * .02, t - h * .05, l + w / 2, t + h * .28); c.bezierCurveTo(l + w * .98, t - h * .05, l + w * 1.1, t + h * .55, l + w / 2, t + h * .95); c.closePath(); }
            else if (k === 'star') { const cx = l + w / 2, cy = t + h / 2; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .4 : 1; c[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * w / 2 * r, cy + Math.sin(a) * h / 2 * r); } c.closePath(); }
        };
        const shape = (c, p) => each(c, c => { pen(c); path(c, S.tool, S.down[0], S.down[1], p[0], p[1]); if (S.tool === 'line') { c.stroke(); return; } if (S.fill) c.fill(); if (S.out) { c.strokeStyle = S.oc; c.stroke(); } });
        const flood = (sx, sy) => {
            const W = cv.width, H = cv.height, im = x.getImageData(0, 0, W, H), d = im.data; sx = Math.floor(sx); sy = Math.floor(sy); if (sx < 0 || sy < 0 || sx >= W || sy >= H) return;
            const at = (sy * W + sx) * 4, t = [d[at], d[at + 1], d[at + 2], d[at + 3]], c = [1, 3, 5].map(i => parseInt(S.col.substr(i, 2), 16)).concat(255);
            if (t.every((v, i) => v === c[i])) return;
            const same = i => Math.abs(d[i] - t[0]) <= 40 && Math.abs(d[i + 1] - t[1]) <= 40 && Math.abs(d[i + 2] - t[2]) <= 40 && Math.abs(d[i + 3] - t[3]) <= 40;
            const seen = new Uint8Array(W * H), st = [[sx, sy]], nx = (a, b) => S.wrap ? [(a + W) % W, (b + H) % H] : [a, b];   // 이어그리기면 가장자리 너머로도 채워요
            while (st.length) { const [px, py] = st.pop(); if (px < 0 || py < 0 || px >= W || py >= H) continue; const i = py * W + px; if (seen[i] || !same(i * 4)) continue; seen[i] = 1; d.set(c, i * 4); st.push(nx(px + 1, py), nx(px - 1, py), nx(px, py + 1), nx(px, py - 1)); }
            x.putImageData(im, 0, 0);
        };
        const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * cv.width, (e.clientY - r.top) / r.height * cv.height]; };
        cv.style.touchAction = 'none';
        cv.onpointerdown = e => {
            e.preventDefault(); const p = pos(e); try { cv.setPointerCapture(e.pointerId); } catch (er) {}
            if (S.tool === 'pick') { const d = x.getImageData(Math.floor(p[0]), Math.floor(p[1]), 1, 1).data; if (d[3]) { setCol('#' + [d[0], d[1], d[2]].map(v => v.toString(16).padStart(2, '0')).join('')); S.tool = 'pen'; ui(); } return; }
            snap();
            if (S.tool === 'fill') { flood(p[0], p[1]); changed(true); return; }
            if (S.tool === 'stamp' || S.tool === 'text') {
                const t = S.tool === 'stamp' ? S.stamp : S.text.trim(); if (!t) { S.hist.pop(); q('.mk-dw-txt input').focus(); return; }
                each(x, c => { pen(c); c.font = S.tool === 'stamp' ? `${S.size * 3 + 14}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif` : `700 ${Math.max(10, S.size * 3)}px "Jua","Malgun Gothic",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, p[0], p[1]); });
                changed(true); return;
            }
            S.down = S.last = p;
            if (!SHAPES.includes(S.tool)) { each(x, c => { pen(c); c.beginPath(); c.arc(p[0], p[1], S.size / 2, 0, Math.PI * 2); c.fill(); }); changed(); }
        };
        cv.onpointermove = e => {
            if (!S.down) return; const p = pos(e);
            if (!SHAPES.includes(S.tool)) { const a = S.last; each(x, c => { pen(c); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(p[0], p[1]); c.stroke(); }); S.last = p; changed(); return; }
            o.clearRect(0, 0, ov.width, ov.height); shape(o, p);
        };
        cv.onpointerup = cv.onpointercancel = e => { if (!S.down) return; if (SHAPES.includes(S.tool)) { o.clearRect(0, 0, ov.width, ov.height); shape(x, pos(e)); } S.down = null; changed(true); };
        const out = () => { if (!S.white) return cv; const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; const y = c.getContext('2d'); y.fillStyle = '#fff'; y.fillRect(0, 0, c.width, c.height); y.drawImage(cv, 0, 0); return c; };
        api.blob = () => new Promise(ok => out().toBlob(ok, 'image/png'));
        api.url = t => out().toDataURL(t || 'image/png');
        api.size = (w, h) => setSize(w, h, 'scale');
        return api;
    };
    /* 사진 줄이기 (긴 쪽 px · png 투명 그대로 · 사진은 jpg) */
    function shrink(src, px) {
        return new Promise(ok => { const i = new Image(); i.onload = () => { const k = Math.min(1, px / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(i.naturalWidth * k)); c.height = Math.max(1, Math.round(i.naturalHeight * k)); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); ok(/^data:image\/png/.test(src) ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', .88)); }; i.onerror = () => ok(src); i.src = src; });
    }
    /* ---------- 🔢 표지에 새기는 해 숫자 (도련 12-31 '년도가 다이어리에 새겨지고 · 위치 · 크기 · 90도 · 간격 · 방식 · 색') : 앱 · 상품공방이 같은 그림
       상품 속성 '숫자' = { x, y : 글씨 가운데 자리 (표지 폭 · 높이의 %) · 가로, 세로 : 글자 크기 (표지 폭의 % · 둘이 같으면 원래 모양) · 간격 : 글자 사이 (표지 폭의 %) · 회전 : 0 90 180 270 · 방식 : YEAR_WAYS · 색 : 없으면 다이어리 색에 맞춰요 } · 없으면 숫자도 없어요
       라벨 : { 이름, 여백 } = 상품공방이 표지.svg 에 구워 넣은 숫자 라벨 (밝은 종이 → 글씨는 늘 진하게)
       모두 비율이라 규격이 달라도 저절로 맞아요 · 숫자 모양 = 글꼴 말고 그림 (Noto Sans KR Black · OFL · 어느 기기에서나 같은 모양) */
    MK.YEAR_WAYS = ['또렷한 인쇄', '바랜 인쇄', '금박', '은박', '로즈골드박', '무지개박', '눌러 찍기', '볼록하게', '자수', '스티커', '테두리만', '불도장'];
    const YR_W = 79, YR_D = ['M40 100C60 100 74 83 74 49C74 16 60 0 40 0C19 0 5 16 5 49C5 83 19 100 40 100ZM40 82C33 82 27 76 27 49C27 23 33 18 40 18C46 18 52 23 52 49C52 76 46 82 40 82Z', 'M10 98L71 98L71 80L54 80L54 2L37 2C30 6 23 9 13 10L13 25L31 25L31 80L10 80Z', 'M5 98L72 98L72 79L55 79C50 79 44 79 39 80C54 65 68 47 68 30C68 12 55 0 36 0C23 0 14 5 4 15L17 27C22 22 27 18 33 18C41 18 46 23 46 32C46 46 30 63 5 85Z', 'M36 100C55 100 72 90 72 72C72 59 64 52 53 48L53 48C63 44 69 36 69 27C69 9 56 0 36 0C24 0 15 4 6 12L17 26C23 21 28 18 35 18C42 18 46 22 46 28C46 36 40 41 24 41L24 57C44 57 49 62 49 70C49 78 43 81 34 81C26 81 20 77 14 72L3 87C10 95 21 100 36 100Z', 'M43 98L65 98L65 74L76 74L76 57L65 57L65 2L36 2L3 58L3 74L43 74ZM43 57L25 57L36 38C39 32 41 27 44 21L44 21C44 27 43 36 43 42Z', 'M37 100C55 100 72 87 72 66C72 45 58 35 42 35C38 35 35 36 32 37L33 21L67 21L67 2L13 2L11 49L21 56C27 52 29 51 35 51C43 51 49 57 49 66C49 76 43 81 34 81C26 81 19 77 14 72L3 87C11 94 22 100 37 100Z', 'M42 100C59 100 74 88 74 67C74 46 62 37 45 37C40 37 32 40 27 47C28 26 36 18 46 18C51 18 57 22 60 25L72 12C66 5 57 0 44 0C24 0 6 16 6 51C6 86 24 100 42 100ZM27 62C31 56 36 53 41 53C47 53 53 57 53 67C53 78 48 83 41 83C35 83 29 78 27 62Z', 'M23 98L46 98C48 60 50 42 73 16L73 2L7 2L7 21L48 21C30 46 25 66 23 98Z', 'M39 100C59 100 73 89 73 74C73 61 66 53 57 48L57 47C63 43 69 35 69 26C69 10 57 0 40 0C22 0 9 10 9 26C9 36 15 44 22 49L22 50C13 55 6 62 6 74C6 90 20 100 39 100ZM45 42C36 38 30 34 30 26C30 19 34 16 40 16C46 16 50 20 50 27C50 32 49 37 45 42ZM40 84C32 84 26 79 26 72C26 65 28 60 32 56C44 61 52 65 52 73C52 81 47 84 40 84Z', 'M35 100C54 100 73 84 73 49C73 14 55 0 37 0C19 0 5 12 5 33C5 53 17 63 33 63C39 63 47 59 52 53C51 74 43 81 33 81C28 81 22 78 18 75L6 88C12 95 22 100 35 100ZM51 38C47 44 42 47 38 47C31 47 26 43 26 33C26 22 31 17 37 17C43 17 49 22 51 38Z'];
    let yrNo = 0;
    const yrLum = c => { const n = parseInt(c.slice(1), 16); return ((n >> 16) * .299 + (n >> 8 & 255) * .587 + (n & 255) * .114) / 255; };
    MK.yearMid = b => (b === 'ring' ? 51 : 51.6);                             // ↔ 책등을 뺀 표지 가운데 (%)
    MK.yearInk = P => {                                                       // 🎨 다이어리 색에 맞춘 글씨 색 = 어두운 표지면 밝게 · 아니면 강조색을 진하게
        const c = (String(P.표지색 || '').match(/#[0-9a-f]{6}/i) || [P.테두리색])[0], a = hex(P.강조색) ? P.강조색 : hex(c) ? c : '#ff6b81';
        if (hex(c) && yrLum(c) < .6 && !(P.숫자 && P.숫자.라벨)) return mix(c, '#fff6dc', .84);
        const [r, g, b] = [1, 3, 5].map(i => parseInt(a.substr(i, 2), 16) / 255), M = Math.max(r, g, b), n = Math.min(r, g, b), t = M - n, l = (M + n) / 2, s0 = t ? t / (1 - Math.abs(2 * l - 1)) : 0, h = !t ? 0 : M === r ? ((g - b) / t + 6) % 6 : M === g ? (b - r) / t + 2 : (r - g) / t + 4;
        const S = s0 < .12 ? s0 : Math.min(.5, Math.max(.44, s0)), L = .37, k = S * Math.min(L, 1 - L), f = i => { const q = (i + h * 2) % 12; return Math.round((L - k * Math.max(-1, Math.min(q - 3, 9 - q, 1))) * 255).toString(16).padStart(2, '0'); };
        return '#' + f(0) + f(8) + f(4);                                       // 같은 색 · 진하기만 맞춰요
    };
    MK.yearW = o => 4 * YR_W / 100 * (+o.가로 || 11) + 3 * (+o.간격 || 0);     // ↔ 숫자 네 글자 폭 (표지 폭의 %)
    MK.yearCls = P => {                                                       // 🏪 샵 표지 이름표 자리 = 숫자를 안 가리는 쪽 (아래 · 위 · 숫자가 길면 맨 위)
        const o = P && P.숫자, m = MK.mmOf(P && P.mm); if (!o || !m) return ''; const t = (+o.회전 || 0) % 180, k = (t ? MK.yearW(o) : +o.세로) / 2 * m[0] / m[1], a = +o.y - k, b = +o.y + k;
        return ' yr' + (b < 60 ? '' : a > 40 ? ' up' : ' up hi');
    };
    MK.yearSvg = (P, year) => {                                               // P = 상품 속성 (숫자 · mm · 표지색 · 강조색) → 표지 전체 크기 svg ('' = 안 새겨요)
        const o = P && P.숫자, m = MK.mmOf(P && P.mm); if (!o || typeof o !== 'object' || !m) return '';
        const H = 100 * m[1] / m[0], v = (k, d) => (isFinite(+o[k]) && o[k] !== '' && o[k] != null ? +o[k] : d), sy = v('세로', 11), sx = v('가로', 11), gap = v('간격', .6), cx = v('x', 50), cy = v('y', 20) * H / 100, rot = v('회전', 0), way = MK.YEAR_WAYS.includes(o.방식) ? o.방식 : MK.YEAR_WAYS[0];
        const s = String(year), gw = YR_W * sx / 100, W = s.length * gw + (s.length - 1) * gap, r2 = n => Math.round(n * 100) / 100, q = [[1, 0], [0, 1], [-1, 0], [0, -1]][((rot / 90 | 0) % 4 + 4) % 4];
        const d = [...s].map((ch, i) => (YR_D[+ch] || '').replace(/(-?\d+) (-?\d+)/g, (_, a, b) => { const X = a * sx / 100 + i * (gw + gap) - W / 2, Y = b * sy / 100 - sy / 2; return r2(cx + X * q[0] - Y * q[1]) + ' ' + r2(cy + X * q[1] + Y * q[0]); })).join('');
        const id = 'yr' + (++yrNo), e = Math.min(sx, sy) / 11, own = hex(o.색), ink = own ? o.색.toLowerCase() : MK.yearInk(P), lit = yrLum(ink) > .62, dk = mix(ink, '#000000', .45), lt = mix(ink, '#ffffff', .55);
        const p = (a, x, y) => `<path d="${d}"${x || y ? ` transform="translate(${r2((x || 0) * e)} ${r2((y || 0) * e)})"` : ''} ${a}/>`, st = (c, w, x) => `stroke="${c}" stroke-width="${r2(w * e)}" stroke-linejoin="round"${x || ''}`;
        const foil = (C, edge) => { const x0 = cx - (q[0] ? W : sy) / 2, x1 = cx + (q[0] ? W : sy) / 2, y0 = cy - (q[0] ? sy : W) / 2, y1 = cy + (q[0] ? sy : W) / 2;   // ✨ 박 = 비스듬한 빛 줄 + 가장자리
            return `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${r2(x0)}" y1="${r2(y0)}" x2="${r2(x1)}" y2="${r2(y1)}">${C.map((c, i) => `<stop offset="${r2(i / (C.length - 1))}" stop-color="${c}"/>`).join('')}</linearGradient></defs>` + p('fill="#fff" opacity=".6"', .2, .24) + p(`fill="${edge}" opacity=".55"`, -.14, -.16) + p(`fill="url(#${id})" ${st(edge, .14)}`); };
        const tone = C => own ? [mix(ink, '#ffffff', .1), mix(ink, '#ffffff', .72), ink, mix(ink, '#000000', .22), mix(ink, '#ffffff', .6), ink, mix(ink, '#000000', .18)] : C;   // 🎨 색을 고르면 그 색 박
        const clip = `<defs><clipPath id="${id}"><path d="${d}"/></clipPath></defs>`;
        const g = {
            '또렷한 인쇄': () => p(`fill="${lit ? '#000' : '#fff'}" opacity="${lit ? .28 : .6}"`, .16, .2) + p(`fill="${ink}"`),
            '바랜 인쇄': () => `<defs><pattern id="${id}" width="1.6" height="1.6" patternUnits="userSpaceOnUse"><rect width="1.6" height="1.6" fill="#fff" opacity=".84"/><path d="M.4 .8V1.6M1.2 .8V0M0 1.2H.8M.8 .4H1.6" stroke="#fff" stroke-width=".36"/></pattern><mask id="${id}m" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="${r2(H)}"><rect width="100" height="${r2(H)}" fill="url(#${id})"/></mask></defs><g mask="url(#${id}m)">${p(`fill="${mix(ink, lit ? '#000000' : '#ffffff', .04)}"`)}</g>`,
            '금박': () => foil(tone(['#b98a2c', '#fff0b8', '#dcae4a', '#a87820', '#ffe9a0', '#c99a38', '#8f6416']), own ? dk : '#7d5510'),
            '은박': () => foil(tone(['#9aa1ab', '#ffffff', '#c3c9d1', '#868d98', '#f6f8fb', '#aeb5bf', '#767d88']), own ? dk : '#5f6670'),
            '로즈골드박': () => foil(tone(['#c07f74', '#ffe6dd', '#dba093', '#a9655b', '#ffd9cd', '#c98a7e', '#94544b']), own ? dk : '#7c4138'),
            '무지개박': () => foil(['#ff9fc6', '#ffd59e', '#fff6a8', '#a8f0c6', '#9fd8ff', '#c9b0ff', '#ff9fdc'], own ? dk : '#8a6fb0'),
            '눌러 찍기': () => clip + p('fill="#fff" opacity=".75"', .3, .34) + p(`fill="${ink}" opacity="${own ? .8 : lit ? .3 : .42}"`) + `<g clip-path="url(#${id})">${p(`fill="none" ${st('#000', 1.1)} opacity=".34"`, .36, .42)}</g>`,
            '볼록하게': () => clip + p('fill="#000" opacity=".3"', .42, .5) + p('fill="#000" opacity=".16"', .75, .9) + p(`fill="${own ? ink : lit ? ink : lt}"`) + `<g clip-path="url(#${id})">${p(`fill="none" ${st('#fff', 1)} opacity=".85"`, .3, .34)}${p(`fill="none" ${st(dk, 1)} opacity=".4"`, -.3, -.34)}</g>`,
            '자수': () => `<defs><pattern id="${id}" width="${r2(.62 * e)}" height="${r2(3 * e)}" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><rect width="100%" height="100%" fill="${ink}"/><rect width="${r2(.2 * e)}" height="100%" fill="${mix(ink, '#ffffff', .45)}"/><rect x="${r2(.48 * e)}" width="${r2(.14 * e)}" height="100%" fill="${dk}" opacity=".55"/></pattern></defs>` + p('fill="#000" opacity=".28"', .3, .4) + p(`fill="url(#${id})" ${st(mix(ink, '#000000', .2), .5)}`) + p(`fill="none" ${st(mix(ink, '#ffffff', .4), .3, ` stroke-dasharray="${r2(.62 * e)} ${r2(.34 * e)}"`)}`),
            '스티커': () => p(`fill="#000" ${st('#000', 2.5)} opacity=".2"`, .3, .5) + p(`fill="#fff" ${st('#fff', 2.5)}`) + p(`fill="${lit && !own ? mix(hex(P.강조색) ? P.강조색 : '#ff6b81', '#280a2a', .3) : ink}"`),
            '테두리만': () => p(`fill="none" ${st(lit ? '#000' : '#fff', .75)} opacity=".45"`, .16, .2) + p(`fill="${ink}" fill-opacity=".08" ${st(ink, .75)}`),
            '불도장': () => { const b = own ? ink : '#6b3a1c'; return clip + p(`fill="none" ${st(b, 1.5)} opacity=".22"`) + p('fill="#fff" opacity=".35"', .24, .28) + p(`fill="${b}" opacity=".9"`) + `<g clip-path="url(#${id})">${p(`fill="none" ${st(mix(b, '#000000', .6), 1.3)} opacity=".6"`)}</g>`; } }[way]();
        return `<svg ${NS} class="yr" viewBox="0 0 100 ${r2(H)}" preserveAspectRatio="none" aria-hidden="true">${g}</svg>`;
    };
    MK.shrink = shrink;
    window.MK = MK;
})();
