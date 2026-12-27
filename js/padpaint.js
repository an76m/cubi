/* 말랑달콤 다이어리 - js/padpaint.js
   🎨 태블릿 그림판 (도련 11-13 · 1172 · 시안 '그리기시안' 그대로) : 📃 속지부터 · 나중에 떡메 · 마테 · 조각 · 모조지에도 같은 작업대
   - 💻 📲 태블릿 작업대(js/tablet.js #tbWs) 세 칸에 그려요 : 왼쪽 = 가져오기 · 도구 · 도구 설정 · 색 / 가운데 = 종이 · 보기 막대 / 오른쪽 = 레이어 · 고른 것 설정 · 🗄️ 서랍에 넣기
   - 위 = 🖌️ 그림 ↔ ✒️ 곡선 · ↶ ↷
   - 🗂️ 레이어 : 종이(맨 아래 · 하얀 종이 · 꾸미기는 블록 레이어로 · 도련 11-18 종이 꾸미기 창 없앰) · 사진(📎) · 그림 · 곡선 · 🧩 블록(css 공식 기능 · js/cssblocks.js) 섞어서 · 👁 · 🔒 · 섞는 법 · 투명도 · 그린 곳만 칠
   - 🖌️ 그림 = 손으로 쓱쓱 (펜 압력 = 굵기 · 떨림 보정 = 마우스도 매끈) : 브러시(붓 모양 6) · 연필 · 마커 · 에어 · 지우개 · 채우기 · 스포이드 · 올가미 · 옮기기 · 모양 · 글씨 · 확대
   - ✒️ 곡선 = 점을 찍어 그려요 (펜 없이 마우스로도) : 선택 · 점 고치기 · 점 찍기(클릭 = 꺾인 점 · 끌기 = 둥근 점 · 첫 점 = 닫기 · Enter = 끝) · 곡선 · 네모 · 동그라미 · 하트 · 별 · 글씨 · 점 자르기 · 칠하기 · 옮기기 · 🖌 단순화
     닿은 점 = 같이 움직여요 (✂️ 점 자르기 = 떼기 · L.loose)
   - 💾 임시보관 (도련 11-14) = 도안/작업중-속지.json 하나에 모두 (레이어 · 그림 PNG · 사진 JPEG · 곡선 점 · 종이 · 도구) · 종류마다 하나 · 열 때 [이어서 작업] [새 작업] (js/tablet.js)
   - 🏷️ 씰스티커 (도련 11-14) : 종이 = 씰 시트 (📐 씰 규격 세로 · 가로 · 정사각 · SEAL_SZ) · 📎 사진 · 🏷️ 내가 만든 스티커(📸 · 📷 · 🔤) = 그림 레이어로 시트 위에 (작게 · 옮기기 · 크기)
     ✅ 완료 = 떨어져 있는 그림마다 한 장 (sealOut : 붙어 있으면 한 장 · 하얀 칼선 · 놓은 자리 그대로 시트 배치 L) → 📐 도안 (🖨 프린터에서 한 시트)
   - 🧩 조각스티커 (도련 11-14) : 종이 = 조각 판 800×800 (PIECE_K .5 → 페이지 400px) · 그린 것 전체 = 조각 하나 (하얀 칼선) · ➕ 이 조각 담기 (4개까지 · P.pcs · 임시보관에도) · ✅ 완료 = 담은 조각 + 그리던 것 → 📐 도안 (🖨 늘 4조각)
   - 📄 모조지스티커 (도련 11-14) : 종이 = 모조지 한 장 그대로 (📐 모조지 규격 세로 · 정사각 · 길쭉 · PAPER_SZ · 가로 720px = 페이지 360px · js/papermaker.js PM_W) · 🧵 종이 꾸미기 · 📎 사진(가득) · 🏷️ 내가 만든 스티커
     ✅ 완료 = 보이는 그대로 인쇄된 모조지 한 장 (ownTake paper · 쓸 때 ✂️ 가위로 오려요) → 📐 도안
   - 📔 붙여 보기 (씰 · 조각 · 모조지) : 스티커 그림 644px = 148mm (붙이면 실제 크기 비율 · js/elements.js elOrig · js/skins.js STK_MM · dyImgK) → 씰은 시트 세로 = 644 로 구워요
   - ✅ 완료 = 보이는 레이어를 한 장으로 → 📃 속지 한 장 (🗄️ 서랍 + 📐 도안 · js/own.js ownTake · 예전 속지 만들기와 같아요) → 작업 중 파일은 지워요 */
(function () {
    'use strict';
    const $ = id => document.getElementById(id);
    const esc = htmlEsc;   // 🧰 js/util.js (12-02 공통으로)
    const T_PX = [['brush', '🖌️', '브러시'], ['pencil', '✏️', '연필'], ['marker', '🖍️', '마커'], ['dot', '🟪', '도트'], ['air', '💨', '에어'], ['stamp', '⭐', '스탬프'], ['smudge', '👆', '문지르기'], ['erase', '🧽', '지우개'], ['fill', '🪣', '채우기'], ['grad', '🌈', '그라데이션'], ['drop', '💧', '스포이드'], ['lasso', '➰', '올가미'], ['move', '✋', '선택']];   // 🟪 도트 = 그림에서 (도련 12-25 · 픽셀로 그리는 곳은 그림 하나 · 모션 도트 층 영구 삭제)
    const T_IC = { dot: ['pk', 'M4 4h7v7H4z M13 4h7v7h-7z M4 13h7v7H4z'], brush: ['pk', 'M4 20c2 0 4-1 4-4l9-9 3 3-9 9c-3 0-4 2-7 1z'], pencil: ['pk', 'M4 20l1-5L16 4l4 4L9 19z M14 6l4 4'], marker: ['pk', 'M7 15l8-8 3 3-8 8z M6 18l-2 2h5'], air: ['pk', 'M8 10h8v10H8z M10 10V6h4v4 M18 4h1 M20 7h1'],
        stamp: ['pc', 'M9 4h6v6l3 3v3H6v-3l3-3z M5 20h14'], smudge: ['pc', 'M9 11V5a2 2 0 014 0v6 M13 9a2 2 0 014 0v4c0 4-3 7-6 7s-5-2-6-5l-1-3a2 2 0 013-1l2 2'], erase: ['pc', 'M4 16l9-9 6 6-7 7H7z M9 11l6 6'],
        fill: ['sk', 'M5 12l6-6 7 7-6 6z M19 14c1 2 2 3 2 4a2 2 0 01-4 0c0-1 1-2 2-4'], grad: ['sk', 'M4 4h16v16H4z M4 20L20 4'], drop: ['sk', 'M14 4l6 6-2 2-6-6z M12 8l-7 7v4h4l7-7'],
        lasso: ['lv', 'M12 4c5 0 8 2 8 5s-4 5-8 5-8-2-8-5 3-5 8-5z M7 13c-1 2 0 4 2 4 1 0 2 1 1 3'], move: ['lv', 'M12 3v18 M3 12h18 M9 6l3-3 3 3 M9 18l3 3 3-3 M6 9l-3 3 3 3 M18 9l3 3-3 3'],
        select: ['lv', 'M5 3l14 8-6 2-2 6z'], direct: ['lv', 'M5 19L19 5 M5 19a2 2 0 100 .1 M19 5a2 2 0 100 .1 M12 12a2 2 0 100 .1'], pen: ['pk', 'M12 3l6 9-6 9-6-9z M12 12v0 M5 21h14'], curve: ['pk', 'M3 17c4-10 8 4 12-4s4-6 6-6'],
        line: ['pc', 'M5 19L19 5'], paint: ['sk', 'M5 12l6-6 7 7-6 6z M19 14c1 2 2 3 2 4a2 2 0 01-4 0c0-1 1-2 2-4'] };   // 🎨 도구 아이콘 = 색 칸 + 선 그림 (도련 12-14 그림판 UI 시안 A · 없는 도구는 예전 그림 글자)
    const icTile = (k, e) => { const a = T_IC[k]; return a ? `<i class="pp-ti ${a[0]}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${a[1]}"></path></svg></i>` : `<i class="pp-ti">${e}</i>`; };
    const T_VC = [['select', '↖️', '고르기'], ['direct', '◦', '점 다듬기'], ['pen', '✒️', '점 찍기'], ['curve', '〰️', '곡선'], ['line', '╱', '선'], ['paint', '🪣', '칠하기']];   // ✂️ 분리 · 🖌 단순화 = ◦ 점 고치기 방법 안으로 (도련 11-29 · 트레이싱 도구와 같게)
    const BRUSH = [['pencil', '연필'], ['round', '둥근 펜'], ['water', '수채'], ['crayon', '크레용'], ['hi', '형광펜'], ['glit', '반짝이']];
    const STAMPS = [['heart', '💗 하트'], ['star', '⭐ 별'], ['spark', '✨ 반짝'], ['flower', '🌸 꽃'], ['dot', '⚪ 동그라미'], ['drop', '💧 물방울']];   // ⭐ 스탬프 붓 (도련 11-18)
    const BLEND = [['source-over', '보통'], ['multiply', '곱하기'], ['screen', '밝게'], ['overlay', '겹치기'], ['darken', '어두운 쪽'], ['lighten', '밝은 쪽'], ['color-dodge', '닷지'], ['soft-light', '부드럽게'], ['difference', '차이'], ['hue', '색상만'], ['color', '색만']];   // 🧩 css 섞는 법 모두 (도련 11-18)
    const TAG = { paper: ['pp', '종이'], photo: ['ph', '사진'], px: ['px', '그림'], vec: ['vc', '곡선'], css: ['cb', 'CSS'], svg: ['sv', 'SVG'], fx: ['fx', '필터'] };
    const P = {};                                                                // 지금 그림판
    let uid = 1;
    const mkCv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    const say = (t, ms) => { const b = $('ppSay'); if (!b) return; b.textContent = t; b.classList.add('on'); clearTimeout(b._t); b._t = setTimeout(() => b.classList.remove('on'), ms || 1800); };
    const hexRgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
    const rgbHex = (r, g, b) => '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
    const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

    /* ================= 열기 · 닫기 ================= */
    function tourWarm() {                                                      // 💡 💠 모양 · 🔲 패턴 예시 미리보기 = 하나씩 · 쉬는 틈에만 (보이지 않아요 · 다 하면 예시 창이 처음부터 바로)
        const K = window.ShapeKit, V = window.PT_VIEW; if (!K || !V || !P.on) return; const ks = K.REC.map(r => 'shp-' + r.k); let i = 0;
        const ric = window.requestIdleCallback || (f => setTimeout(() => f({ timeRemaining: () => 10 }), 120));
        const step = d => { if (!P.on) return; while (d.timeRemaining() > 8) { if (i < ks.length) V.get(ks[i++]); else return; } ric(step, { timeout: 5000 }); };
        ric(step, { timeout: 5000 });
    }
    function ppOpen(o) {
        if (P.on) ppClose();                                                  // 🐞 두 번 열려도 막대 · 단축키가 겹치지 않게 (도련 11-14 : 위 막대가 두 벌 → 끼워 보기가 열리자마자 닫혔어요)
        const TPD = o.kind === 'tape', TKD = o.kind === 'tk' || TPD, PX = TPD ? PXMM_T : PXMM;   // 🧻 떡메 · 🎀 테이프 = 실제 크기(mm)로 (도련 11-14 · 테이프 tkmm = [한 칸 길이, 폭])
        const tkmm = (o.draft && Array.isArray(o.draft.tkmm) && o.draft.tkmm) || o.tkmm || (TPD ? TAPE_MM0 : TK_MM0);
        const SZ = o.kind === 'seal' ? SEAL_SZ[(o.draft && o.draft.sz) || o.sz || 'tall'] || SEAL_SZ.tall : o.kind === 'paper' ? PAPER_SZ[(o.draft && o.draft.sz) || o.sz || 'tall'] || PAPER_SZ.tall : o.kind === 'piece' ? ['조각', PIECE_PX, PIECE_PX] : null;   // 🏷️ 씰 시트 규격
        const W = (o.draft && +o.draft.W) || (SZ ? SZ[1] : TKD ? Math.round(tkmm[0] * PX) : o.W || 900), H = (o.draft && +o.draft.H) || (SZ ? SZ[2] : TKD ? Math.round(tkmm[1] * PX) : o.H || 1395);   // 💾 이어서 = 저장할 때 종이 크기 그대로 (📐 규격)
        Object.assign(P, { on: true, savedAt: 0, o, kind: o.kind || 'leaf', /* 🎬 6개 종류 모두 움직일 수 있어요 (도련 12-17 · 예전 P.still 로 막던 것 모두 없앰) */ pcs: ((o.draft && o.draft.pcs) || []).slice(0, 4), sz: (o.draft && o.draft.sz) || o.sz || 'tall', W, H, spec: (o.draft && o.draft.spec) || specNow(), tkmm: tkmm.slice(), glue: (o.draft && o.draft.glue) || '', wrap: TPD, layers: [], cur: null, mode: 'px', tool: 'brush', brush: 'round', size: 8, op: .9, soft: .45, stab: .6,
            vsw: 6, color: '#ff5d8f', hsv: [340, .64, 1], gradB: '#a8d8ff', gradOA: 1, gradOB: 1, gradP: 'a', z: 1, px: 0, py: 0, base: 1, grid: false, sym: false,
            hist: [], redo: [], sel: null, many: [], addSel: false, cut: null, cutImg: null, flds: [], symN: 0, adj: null, pt: null, pen: null, lasso: null, fl: null, drag: null, dirty: false, keyOn: true });
        lagWatch(true);   // 🌡 ⚡ 모양 버벅 기록 (gsPaint 위 · ⚡ 모양을 쓸 때만 적어요)
        setTimeout(tourWarm, 1500);   /* 💡 예시 미리보기 = 화면을 다 보여 준 뒤 쉬는 틈에 미리 계산 (도련 12-25 '창이 처음에 늦게 떠요') */
        P.two = !!(o.draft && o.draft.two); P.shm = (o.draft && +o.draft.shm) || 148;
        if (!o.draft && P.kind === 'leaf' && P.spec && P.spec.r > 0) P.H = Math.round(P.W * leafR(P.spec.r));   // 📐 새 종이 = 지금 펼친 다이어리 한 쪽 규격 (📖 양쪽 = 펼친 두 쪽)
        if (o.draft) { buildUI(); fit(); restoreDraft(o.draft); P.savedAt = +o.draft.at || 0; tmpShow(); }
        else {
            const paper = addLayer('paper', '종이', { lock: true, mk: P.kind !== 'tape' || !(o.bg || o.mk) ? paperMk('diary') : Object.assign({ bg: o.bg || '#ffffff' }, o.mk || {}) });   // 🧵 새 종이 기본 = 📒 다이어리 페이지 (도련 12-14 '새 종이 = 기본 종이를 다이어리로' · 속지 · 씰 · 떡메 · 모조지 모두) · 🎀 테이프만 예전 그대로 (띠 색)
            P.cur = paper;   // 처음 = 종이만 (도련 12-15 '쓸지 안 쓸지 모르는 레이어가 미리 채워져 있는 건 별로') · 그리기 시작하면 그 레이어가 생겨요
            buildUI(); paperPaint(paper); fit(); uiPaintAll('새로');
        }
        requestAnimationFrame(() => realSize(true)); setTimeout(uiHeal, 450); setTimeout(uiHeal, 1500);   // 🛟 칸이 비어 있으면 다시 그려요                         // 🧻 떡메 · 📃 속지 = 처음엔 실제 크기(100%)로 보여요 (화면에 다 들어가면 · 아니면 맞춤)
        window.addEventListener('resize', rszOn);   /* 창 크기 = P.ro (js/paperview.js watch) 가 종이 크기 그대로 */ document.addEventListener('keydown', onKey);   // 🐞 단축키가 주석 안에 들어가 안 되던 것 (12-25)
    }
    const rszOn = () => { if (P.rszPlace) P.rszPlace(); };
    /* 🛟 화면 칸 한꺼번에 (도련 12-20 '도안앱에 들어갔을 때 메뉴 · 종이가 안 보여요 · 나갔다 들어오면 보여요') : 하나씩 따로 (하나가 실패해도 나머지는 그려요) · 💠 모양 엔진이 없으면 ✒️ 곡선으로 */
    function uiPaintAll(tag) {
        if ((isShp() && !window.ShapeKit) || !SLOT.some(q => q[0] === P.mode) && !['css', 'svg'].includes(P.mode)) { P.mode = 'px'; P.tool = 'brush'; }   // ✒️ 곡선 카테고리 없음 (도련 12-26) · 모양 엔진이 없으면 = 그림
        [modeBtns, paintTools, () => setColor(P.color), renderAll, paintLayers, paintProps].forEach(f => { try { f(); } catch (e) { console.error('🛟 그림판 화면', tag, e); } });
    }
    function uiHeal() {                                                         // 🛟 열고 잠시 뒤 = 도구 · 레이어 칸이 비었으면 다시 (한 번 더 맞추기도)
        if (!P.on) return; const T = $('ppTools'), Ly = $('ppLy'); if (!T || !Ly) return;
        if (!T.children.length || !Ly.children.length || !$('ppToolT').textContent) { console.warn('🛟 그림판 칸이 비어서 다시 그려요'); try { fit(); } catch (e) { console.error(e); } uiPaintAll('다시'); }
    }
    function ppClose() {
        if (!P.on) return; P.on = false; lagWatch(false); if (window.draftPushAll) draftPushAll();   // ☁ 닫을 때 바뀐 게 있으면 한 번
       
        window.removeEventListener('resize', rszOn); if (P.ro) { P.ro.disconnect(); P.ro = null; } document.removeEventListener('keydown', onKey);
        document.querySelectorAll('.pp-rsz').forEach(x => x.remove()); P.rszPlace = null;
        const x = $('ppBarX'); if (x) x.remove();
        const pop = $('ppPop'); if (pop) pop.remove();
    }
    const ppDirty = () => !!(P.on && P.dirty);
    async function ppDiscard() {                                              // 🗑 나갈 때 '지우기' : 자동 임시보관을 멈추고 (저장 중이면 끝날 때까지 기다려요 · 그다음 지워야 다시 안 생겨요)
        P.dirty = false;
        for (let i = 0; i < 60 && P.saving; i++) await waitMs(50);
        P.dirty = false;
    }

    /* 🫙 빈 도안 = 사용자가 그린 게 없어요 (도련 12-18 '사용자의 노력이 없으면 빈 것으로 · 빈 레이어만 있거나 그렸다 지워서 겉으로 비었으면 임시보관 창 · 파일 없이')
       종이 (색 · 줄 · 격자) = 노력 아님 · 그림 = 칠한 점 하나도 없음 · 곡선 = 모양 없음 · SVG = 모양 없음 · CSS = 블록 없음 · 모션 = 내용 없음 · 사진 · 떠 있는 조각 · 담은 조각 = 노력 있음 */
    const cvBlank = cv => { try { const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; for (let i = 3; i < d.length; i += 4) if (d[i]) return false; return true; } catch (e) { return false; } };
    function ppEmpty() {
        if (!P.on || P.fl) return false;
        if (P.pcs && P.pcs.length) return false;
        return P.layers.every(L => L.type === 'paper' ? true : L.type === 'px' ? cvBlank(L.cv) : L.type === 'vec' ? !(L.shapes && L.shapes.length) : L.type === 'svg' ? !(L.els && L.els.length)
            : L.type === 'css' ? !((L.blocks || []).length || (L.kids || []).length) : false);
    }

    /* ================= 레이어 ================= */
    function addLayer(type, name, extra, at) {
        const L = Object.assign({ id: uid++, type, name, vis: true, lock: false, op: 1, blend: 'source-over', aLock: false, cv: mkCv(P.W, P.H), shapes: [], dirtyV: true }, extra || {});
        if (type === 'vec') L.cache = mkCv(P.W, P.H);
        if (at == null) { const G = P.gsel && fldOf(P.gsel), g = G ? G.id : P.cur ? P.cur.grp || 0 : 0, m = G ? grpLs(g) : [], i = G ? (m.length ? P.layers.indexOf(m[m.length - 1]) + 1 : fldAt(G)) : P.cur ? P.layers.indexOf(P.cur) + 1 : P.layers.length;   // 📁 고른 폴더 · 고른 레이어의 폴더 안에
            if (L.grp == null) L.grp = g; P.layers.splice(i, 0, L); if (L.grp && fldOf(L.grp)) fldOf(L.grp).open = true; P.gsel = null; P.gF = null; fldSync(); } else P.layers.splice(at, 0, L);
        return L;
    }
    /* 🧵 종이 종류 (도련 12-14 '종이 종류를 여러 개 · 기본 = 다이어리 페이지') : mk = js/maker.js paperSvg 레시피 · 줄 간격(gap)은 비우면 종이 높이에 맞춰요 */
    const PAPERS = [['diary', '다이어리', { bg: '#fff8ee', g: 'line', lc: '#f3dcc8' }], ['white', '흰 종이', { bg: '#ffffff', g: 'plain' }], ['cream', '크림', { bg: '#fff8ee', g: 'plain' }],
        ['pinkline', '분홍 줄', { bg: '#fff3f6', g: 'line', lc: '#f6cfdc' }], ['grid', '모눈', { bg: '#ffffff', g: 'grid', lc: '#e3ecf5' }], ['dot', '점', { bg: '#fffdf8', g: 'dot', lc: '#e6d3c2' }],
        ['kraft', '크라프트', { bg: '#e8d2b2', g: 'plain' }], ['night', '밤', { bg: '#2f2a36', g: 'dot', lc: '#4d4658' }]];
    const paperMk = k => Object.assign({ pk: k }, (PAPERS.find(p => p[0] === k) || PAPERS[0])[2]);
    function paperPaint(L) {                                                    // 🧵 종이 (js/maker.js 속지 종이 그대로)
        if (L.mk && L.mk.pk) {                                                 // 🧵 고른 종이 (PAPERS) = 여기서 바로 그려요 · 줄 굵기 · 간격 = 종이 크기에 맞춰 (다이어리 페이지처럼 또렷하게)
            const m = L.mk, x = L.cv.getContext('2d'), g = Math.round(P.H / 15), lw = Math.max(1.5, P.W / 380); x.clearRect(0, 0, P.W, P.H); x.fillStyle = m.bg; x.fillRect(0, 0, P.W, P.H); x.strokeStyle = x.fillStyle = m.lc || '#f3dcc8'; x.lineWidth = lw;
            if (m.g === 'line') for (let y = g; y < P.H - 4; y += g) { x.beginPath(); x.moveTo(0, y); x.lineTo(P.W, y); x.stroke(); }
            if (m.g === 'grid') { const q = Math.round(g / 2); for (let y = q; y < P.H; y += q) { x.beginPath(); x.moveTo(0, y); x.lineTo(P.W, y); x.stroke(); } for (let X = q; X < P.W; X += q) { x.beginPath(); x.moveTo(X, 0); x.lineTo(X, P.H); x.stroke(); } }
            if (m.g === 'dot') { const q = Math.round(g / 2); for (let y = q; y < P.H; y += q) for (let X = q; X < P.W; X += q) { x.beginPath(); x.arc(X, y, lw * 1.3, 0, 7); x.fill(); } }
            return;
        }
        const x = L.cv.getContext('2d'); x.clearRect(0, 0, P.W, P.H); x.fillStyle = L.mk.bg || '#fff'; x.fillRect(0, 0, P.W, P.H);
        if (window.MK && MK.paperSvg && MK.url) {
            const im = new Image(); im.onload = () => { x.clearRect(0, 0, P.W, P.H); x.drawImage(im, 0, 0, P.W, P.H); renderAll(); paintLayers(); }; im.src = MK.url(MK.paperSvg(Object.assign({}, L.mk, { top: 0, head: '' }), P.W, P.H));   // 위 여백 · 머리글 없음 (예전 임시보관에 남아 있어도)
        } else { x.strokeStyle = L.mk.lc || '#f6d5df'; x.lineWidth = 2; for (let y = (L.mk.gap || 56); y < P.H; y += (L.mk.gap || 56)) { x.beginPath(); x.moveTo(0, y); x.lineTo(P.W, y); x.stroke(); } }
    }
    function photoPaint(L) {                                                    // 📎 사진 레이어 : 종이 가득 (크기 · 자리 · 연하게)
        const x = L.cv.getContext('2d'), im = L.img; x.clearRect(0, 0, P.W, P.H);
        const k = (L.fit === 'c' ? Math.min(P.W / im.width, P.H / im.height) * .35 : Math.max(P.W / im.width, P.H / im.height)) * L.s, w = im.width * k, h = im.height * k;   // fit c = 🏷️ 씰 : 작게 가운데 (스티커 한 장)
        x.drawImage(im, (P.W - w) / 2 + L.ox, (P.H - h) / 2 + L.oy, w, h);
        if (L.wash) { x.globalCompositeOperation = 'source-atop'; x.fillStyle = `rgba(255,255,255,${L.wash})`; x.fillRect(0, 0, P.W, P.H); x.globalCompositeOperation = 'source-over'; }
    }
    function vecPaint(L) {                                                      // ✒️ 곡선 레이어 → 그림 (바뀔 때만)
        const x = L.cache.getContext('2d'); x.clearRect(0, 0, P.W, P.H);
        if (L.gsh) { gsPaint(x, L, null); L.dirtyV = false; L._ver = (L._ver || 0) + 1; return; }   // ⚡ 모양 = 셰이더
        L.shapes.forEach(s => drawShape(x, s)); L.dirtyV = false; L._ver = (L._ver || 0) + 1;   // 🔍 화면 공간 그림(layerHi)이 다시 그려요
    }
    const trNeed = () => jsNeed('trace');   // 🌀 엔진 한 벌 = 쓸 때만 (js/util.js JS_LAZY trace · 도구/AI도구/그림트레이싱 html 도 이 파일을 넣어요)
    /* ================= 💠 모양 (도련 12-20 '곡선 · 모션 사이 · 완성 모양 말고 원리 부품을 쌓아서 · 초등부터 대학 수학까지 · 사람이 쓰기 좋게 · 재미있게') =================
       - 계산 = js/shapekit.js (ShapeKit) : 쌓은 차례 → 거리장 → 경계 고리 · 여기 = 화면 · 손길 · ✒️ 곡선 모양으로 굳히기 (trFaces = 구멍은 빼기 그룹)
       - 💠 모양 레이어 = 곡선 레이어 + L.shp (＋ 모양 단추 · 이름 '모양 N' · 그리기 · 저장 · 도안완료는 곡선 그대로)
       - 모양 = 그 레이어의 모양 하나 (여러 조각 = 묶음 그룹) + s.sh = { steps, ox, oy, s = 전체 크기, r = 전체 돌리기, c, line } (차례를 늘 같이 저장 · 💠 에서 다시 고쳐요)
       - 종이 위 손잡이 = 펼친 단계의 점 (🟡 자리 · 🟢 크기 · 🔵 각도 · 🩷 그 밖 · ShapeKit hd) + 모양 전체 (↘ 크기 · ⟳ 돌리기) · 모션 알갱이처럼 끌어서
       - 좌표 = 종이 짧은 쪽 = 300 칸 (shpU) · 가운데 = 종이 가운데 + ox · oy
       - ✒️ 곡선 모드에서 점을 고쳐도 되지만 💠 에서 차례를 다시 바꾸면 차례대로 새로 그려요 (점 고친 것은 사라져요)
       - 💡 예시 = 위 막대 예시 보기 (js/padtour.js · ShapeKit.REC) · 시험 tests/t_shape.py */
    const COL_BASE = ['#ff8fc2', '#ffd23f', '#3dbb7a', '#4a7cf0', '#9b7cf2', '#ff8a3d', '#ff6f7d', '#a8d8ff', '#ffffff', '#6b4438'];   // 🎨 기본 색 열 + 🎨 마음대로 (도련 12-21 '나열된 색이 너무 많아')
    /* ⭐ 내 색 모음 (도련 12-25) = 그림 · 곡선 · 모양 어디서나 같이 · 이 브라우저에 (도안마다 아님) · 두 번 누르면 빼요 · #rrggbb 만 */
    const MYK = 'malang_pp_mycols', myCols = () => { try { const a = JSON.parse(localStorage.getItem(MYK) || '[]'); return Array.isArray(a) ? a.filter(c => /^#[0-9a-f]{6}$/.test(c)).slice(0, 12) : []; } catch (e) { return []; } };
    const mySet = a => { try { localStorage.setItem(MYK, JSON.stringify(a.slice(0, 12))); } catch (e) { } };
    function myPaint() { const b = $('ppMy'); if (!b) return; const A = myCols(), I = b.children; if (A.length && A.join() === [...I].map(i => i.dataset.myc).join()) { [...I].forEach(i => i.classList.toggle('on', i.dataset.myc === colNow().toLowerCase())); return; } /* 같은 목록 = 칸을 새로 만들지 않아요 (두 번 누르기가 끊겨요) */ b.innerHTML = A.map(c => `<i style="background:${c}" data-myc="${c}" title="두 번 누르면 빼요" class="${c === colNow().toLowerCase() ? 'on' : ''}"></i>`).join(''); b.nextElementSibling.style.display = A.length < 12 ? '' : 'none'; }
    function myAct(e) { const t = e.target; if (!t.closest) return false; const a = t.closest('[data-myadd]'), d = t.closest('[data-myc]');
        if (a && e.type === 'click') { const c = String(a.dataset.myadd === 'now' ? colNow() : a.dataset.myadd).toLowerCase(); if (!/^#[0-9a-f]{6}$/.test(c)) return true; mySet([c].concat(myCols().filter(q => q !== c))); myPaint(); paintProps(); say('⭐ 내 색에 넣었어요', 900); return true; }
        if (d && e.type === 'dblclick') { mySet(myCols().filter(q => q !== d.dataset.myc)); myPaint(); paintProps(); return true; }
        if (d && e.type === 'click' && d.closest('#ppMy')) { colPut(d.dataset.myc); return true; }
        return false; }
    window.ppColBase = COL_BASE;
    const shpU = () => Math.min(P.W, P.H) / 300, SHP_COLS = ['#ff8fc2', '#ffd23f', '#3dbb7a', '#4a7cf0', '#9b7cf2', '#ff8a3d', '#7fdcc0', '#ff6f7d', '#a8d8ff', '#f7e7c6', '#ffffff', '#6b4438', '#8f9a5a', '#f6d6dc', '#d4f0e2', '#f7a8cc', '#e8b850', '#8fb4d4', '#f39a7a', '#bcc29a', '#b7c9e2', '#b8323f', '#f9cdd4', '#f29aab', '#e8443a'];   // + 연파랑회색 · 진한 빨강 · 깅엄 연분홍 · 깅엄 분홍 · 토마토 (패턴 예시 · 12-20)   // 🌿 올리브 · 🌸 연분홍 (빈티지 꽃 틀 예시) · 연민트 · 딸기 · 겨자 · 바랜 파랑 · 살구 · 세이지 (딸기 · 꼬불 줄기 패턴 예시 · 12-20)
    const isShp = () => P.mode === 'shp' || P.mode === 'gshp', isG = () => P.mode === 'gshp', shpM = m => m === 'shp' || m === 'gshp';   // ⚡ 모양 = 셰이더 모양 (js/glshape.js · 12-23 · 지금 💠 모양은 그대로)   // 🔲 패턴 = 모양과 같은 틀 (부품 · 레이어만 달라요 · 12-20)
    const shpOf = s => s && s.sh ? s : null, shpLy = L => !!(L && L.type === 'vec' && L.shp && !L.gsh === !isG()), shpCur = () => { if (!isShp() || !P.cur || P.cur.type !== 'vec') return null; if (P.cur.shapes.includes(P.sel)) return shpOf(P.sel); const s = P.cur.shp ? shpOf(P.cur.shapes.find(shpOf)) : null; if (s) P.sel = s; return s; };   // 💠 레이어 하나 = 모양 하나 (도련 12-25 '레이어 안에 레이어 말고')
    const shpDark = h => { const n = parseInt(h.slice(1), 16); return '#' + [n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(v * .65).toString(16).padStart(2, '0')).join(''); };
    const shpIc = (d, tone) => `<i class="pp-ti ${tone}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"></path></svg></i>`;
    const SHP_LV = { 초: '초등', 중: '중학', 고: '고등', 대: '대학' };
    /* 모양 좌표 ↔ 종이 px (전체 크기 s · 돌리기 r · 자리 ox oy) */
    const shpSX = sh => sh.sx != null ? sh.sx : 1, shpSY = sh => sh.sy != null ? sh.sy : 1;   // 🕹 모양 전체 가로 · 세로 배
    function shpToPx(sh, q) { const u = shpU(), r = (sh.r || 0) * Math.PI / 180, c = Math.cos(r), n = Math.sin(r), X = q[0] * shpSX(sh), Y = q[1] * shpSY(sh); return [P.W / 2 + (sh.ox + X * c - Y * n) * u, P.H / 2 + (sh.oy + X * n + Y * c) * u]; }
    function shpFromPx(sh, p) { const u = shpU(), r = (sh.r || 0) * Math.PI / 180, c = Math.cos(r), n = Math.sin(r), x = (p[0] - P.W / 2) / u - sh.ox, y = (p[1] - P.H / 2) / u - sh.oy; return [(x * c + y * n) / shpSX(sh), (-x * n + y * c) / shpSY(sh)]; }
    /* ✨ 꾸미기 블록 → 모양 칠 (sh.fl · lw · lc · gr · pg · ps · op · gl · sd · sa) = 그리는 곳 (glshape · 모핑 · 저장) 이 읽어요 · 블록이 하나뿐인 진짜 값 (도련 12-25 '기능을 하나씩') */
    const LOOK_K = ['fl', 'lw', 'lc', 'gr', 'pg', 'ps', 'op', 'gl', 'sd', 'sa'];
    function lookSync(sh) { const B = k => (sh.steps || []).find(q => q.t === k && q.on), o = {}, l = B('kline'), g = B('kgrad'), sd = B('kshadow');
        if (l) Object.assign(o, { fl: l.v.fl === '선' ? 'line' : 'both', lw: l.v.lw }, l.v.lc ? { lc: l.v.lc } : {}); if (g && g.v.g) o.gr = g.v.g;
        [['kgrain', 'pg'], ['kspark', 'ps'], ['kop', 'op'], ['kgloss', 'gl']].forEach(([k, n]) => { const b = B(k); if (b) o[n] = b.v.a; }); if (sd) Object.assign(o, { sd: sd.v.d, sa: sd.v.a });
        LOOK_K.forEach(k => { if (o[k] == null) delete sh[k]; else sh[k] = o[k]; }); }
    function shpBuild(sh) { lookSync(sh);                                                     // 차례 → 모양 하나 = ⚡ 셰이더 (곡선 없이 레시피 그대로 · 그림은 vecPaint 가 셰이더로 · 💠 자바스크립트 계산 = ../격리/모양_패턴_JS)
        sh.gpu = 1; return Object.assign(V0(), { k: 'gsh', sh, fill: sh.c, stroke: null });
    }
    let shpFT = 0; const SHP_RF = [], SHP_MS = new WeakMap();   // 곱게 그린 시간 (모양 차례마다)   // 성기게 그린 것 (잠깐 뒤 곱게)

    /* 🌈 그라데이션 (모양 단위 sh.gr → 종이 px s.grad) · lin = 시작 a · 끝 b · 반반 mid / rad = 가운데 c · 크기 r · 빛 f · 빛 크기 fr / free = 색 점 여럿 (도련 12-20 '그라데이션 손잡이') */
    const grHex = h => { const n = parseInt(String(h || '#ffffff').slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }, grMix = (a, b, t) => { const A = grHex(a), B = grHex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
    function grFoc(g) { const fr = Math.min(g.fr || 0, g.r * .9), d = [g.f[0] - g.c[0], g.f[1] - g.c[1]], l = Math.hypot(...d), mx = Math.max(0, g.r * .98 - fr); return { fr, f: l > mx && l > 0 ? [g.c[0] + d[0] * mx / l, g.c[1] + d[1] * mx / l] : g.f }; }   // 🌈 반반 (초점) 은 늘 원 안에 (원 밖이면 원뿔이 되어 모양 일부가 비어 보여요 · 도련 12-21)
    const GRF = new Map();
    function grBox(items) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; (function walk(q) { (q.pts || []).forEach(p => { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); }); (q.items || []).forEach(walk); })({ items }); return x0 < x1 ? [x0 - 4, y0 - 4, x1 + 4, y1 + 4] : [0, 0, P.W, P.H]; }
    /* ✨ 펄 = 칠을 알갱이로 (가까운 색을 조금씩 비껴 집어 두 색이 모래처럼 섞여요) + 흰 반짝이 점 · 같은 값이면 늘 같은 무늬 (도련 12-21 '펄 · 무지개 하트 · 리본 예시') */
    const grHash = (i, j, k) => { const v = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };
    function grTex(G, c1) { return G.k === 'free' ? grFreeCv(G) : grPearlCv(G, c1); }
    function grPearlCv(G, c1) { const key = c1 + JSON.stringify(G); if (GRF.has(key)) return GRF.get(key); const [bx0, by0, bx1, by1] = G.box, bw = bx1 - bx0, bh = by1 - by0, k = Math.min(1, 700 / Math.max(bw, bh)), NX = Math.max(2, Math.round(bw * k)), NY = Math.max(2, Math.round(bh * k));
        const c = document.createElement('canvas'); c.width = NX; c.height = NY; const x = c.getContext('2d'), im = x.createImageData(NX, NY), B = G.base, A = grHex(c1), C2 = grHex((B && B.c2) || '#ffffff'), M = B && B.mid != null ? B.mid : .5, J = G.g * .22 * Math.min(bw, bh);
        const FP = B && B.k === 'free' ? B.pts.map(q => [q[0], q[1], grHex(q[2])]) : null;
        const at = (px, py) => { if (!B) return A; if (FP) { let W = 0, r = 0, g = 0, b = 0; FP.forEach(q => { const w = 1 / Math.pow((q[0] - px) ** 2 + (q[1] - py) ** 2 + 1, 1.15); W += w; r += q[2][0] * w; g += q[2][1] * w; b += q[2][2] * w; }); return [r / W, g / W, b / W]; }
            let t; if (B.k === 'lin') { const dx = B.x1 - B.x0, dy = B.y1 - B.y0; t = ((px - B.x0) * dx + (py - B.y0) * dy) / (dx * dx + dy * dy || 1); } else t = Math.hypot(px - B.fx, py - B.fy) / Math.max(1, B.r); t = Math.min(1, Math.max(0, t));
            const H = A.map((v, n) => (v + C2[n]) / 2), sm = t < M ? A.map((v, n) => v + (H[n] - v) * t / M) : H.map((v, n) => v + (C2[n] - v) * (t - M) / (1 - M)); if (!G.g) return sm;
            const d = grHash(px * 3.1, py * 1.7, 4) < (u => u * u * (3 - 2 * u))(Math.min(1, Math.max(0, ((t < M ? t / M * .5 : .5 + (t - M) / (1 - M) * .5) - .2) / .65))) ? C2 : A; return sm.map((v, n) => v + (d[n] - v) * G.g); };   // ✨ 알갱이 = 두 색 중 하나를 확률로 (점묘 · 섞인 회색이 안 생겨요)
        for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const px = bx0 + (i + .5) / k, py = by0 + (j + .5) / k, h1 = grHash(i, j, 1), h2 = grHash(i, j, 2), h3 = grHash(i, j, 3);
            let col = at(px + (h1 - .5) * J, py + (h2 - .5) * J); if (!B && G.g) { const v = (h1 - .5) * G.g * .5; col = col.map(q => v > 0 ? q + (255 - q) * v : q * (1 + v)); }
            if (G.s && h3 > 1 - G.s * .1) col = [255, 255, 255]; const o = (j * NX + i) * 4; im.data[o] = col[0]; im.data[o + 1] = col[1]; im.data[o + 2] = col[2]; im.data[o + 3] = 255; }
        x.putImageData(im, 0, 0); GRF.set(key, c); if (GRF.size > 30) GRF.delete(GRF.keys().next().value); return c; }
    function grFreeCv(G) { const key = JSON.stringify(G); if (GRF.has(key)) return GRF.get(key); const [bx0, by0, bx1, by1] = G.box, N = 72, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), im = x.createImageData(N, N), C = G.pts.map(q => grHex(q[2]));
        for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const px = bx0 + (i + .5) / N * (bx1 - bx0), py = by0 + (j + .5) / N * (by1 - by0); let W = 0, r = 0, gg = 0, b = 0;   // 🌈 자유 점 = 가까운 점일수록 그 색 (거리 거듭제곱 거꾸로)
            G.pts.forEach((q, n) => { const w = 1 / Math.pow((q[0] - px) ** 2 + (q[1] - py) ** 2 + 1, 1.15); W += w; r += C[n][0] * w; gg += C[n][1] * w; b += C[n][2] * w; }); const o = (j * N + i) * 4; im.data[o] = r / W; im.data[o + 1] = gg / W; im.data[o + 2] = b / W; im.data[o + 3] = 255; }
        x.putImageData(im, 0, 0); GRF.set(key, c); if (GRF.size > 30) GRF.delete(GRF.keys().next().value); return c; }
    function grCanvas(x, s) { const G = s.grad, c1 = s.fill, c2 = G.c2 || '#ffffff', st = g => { g.addColorStop(0, c1); g.addColorStop(Math.min(.98, Math.max(.02, G.mid == null ? .5 : G.mid)), grMix(c1, c2, .5)); g.addColorStop(1, c2); return g; };
        if (G.k === 'lin') return st(x.createLinearGradient(G.x0, G.y0, G.x1, G.y1));
        if (G.k === 'rad') return st(x.createRadialGradient(G.fx, G.fy, G.fr, G.cx, G.cy, Math.max(G.r, G.fr + 1)));
        const cv = grTex(G, c1), pat = x.createPattern(cv, 'no-repeat'), [bx0, by0, bx1, by1] = G.box; if (pat.setTransform) pat.setTransform(new DOMMatrix([(bx1 - bx0) / cv.width, 0, 0, (by1 - by0) / cv.height, bx0, by0])); return pat; }
    function shpRegen(rough) {                                                  // 고른 모양을 차례대로 다시 그려요 (끄는 동안 성기게 → 잠깐 뒤 곱게)
        const s = shpCur(), L = P.cur; if (!s) return; if (rough && (SHP_MS.get(s.sh) || 999) < 45) rough = false;   // 곱게 그려도 빠른 모양은 끄는 동안에도 곱게 (성김 ↔ 고움이 번갈아 보이지 않게 · 12-20)
        const i = L.shapes.indexOf(s), t0 = performance.now(), n = shpBuild(s.sh, rough); if (!rough) SHP_MS.set(n.sh, performance.now() - t0);
        L.shapes[i] = n; P.sel = n; L.dirtyV = true; P.dirty = true; renderAll(); drawOv();
        if (rough) { clearTimeout(shpFT); SHP_RF.push([L, n]); shpFT = setTimeout(() => { const A = SHP_RF.splice(0); A.forEach(([L2, n2]) => { const j = L2.shapes.indexOf(n2); if (j < 0) return; const t1 = performance.now(), m = shpBuild(n2.sh, false); SHP_MS.set(m.sh, performance.now() - t1); L2.shapes[j] = m; if (P.sel === n2) P.sel = m; L2.dirtyV = true; }); [...new Set(A.map(q => q[0]))].forEach(L2 => { }); P.dirty = true; renderAll(); drawOv(); }, 220); }   // 🐞 다른 모양으로 옮겨 가도 성긴 모양이 남지 않게 모두 곱게 (가는 꼬불 줄이 끊겨 보였어요 · 12-20)
    }
    function shpLayer() {                                                       // 💠 = 💠 모양 레이어에 (없으면 그때 생겨요)
        if (!shpLy(P.cur)) lyAuto('vec', isG() ? { shp: 1, gsh: 1, lyk: 'gshp' } : { shp: 1, lyk: 'shp' }, '💠 모양 레이어를 만들었어요');
        const L = P.cur; if (L.lock) { say('🔒 잠긴 레이어예요'); return null; } if (!seen(L)) { say('👁 숨긴 레이어예요'); return null; } return L;
    }
    const HSEL = new WeakMap();   // 💠 모양 레이어마다 마지막에 고른 모양 (칸을 옮겨도 기억)
    function shpAdd(t, v) {                                                     // 🧰 부품 = 고른 모양 차례 맨 끝에 (놓기인데 고른 모양이 없으면 = 새 모양) · 🔲 패턴 메뉴도 같은 차례에 (도련 12-25 '모양 + 패턴 = 처음부터 하나')
        const K = window.ShapeKit, p = K && K.P[t]; if (!p) return; const L = shpLayer(); if (!L) return; let s = shpCur();
        if ((!s || !shpHasPrim(s)) && !p.prim && p.cat !== '무늬') { say('💠 먼저 💠 모양이나 🔲 무늬를 놓아요 (바꿀 것이 있어야 해요)', 2200); return; }
        if (p.cat === '꾸미기') { const j = s.sh.steps.findIndex(q => q.t === t); if (j >= 0) { P.shpSt = j; P.shpHd = j; paintProps(); say('✨ 이미 있는 블록을 열었어요 (한 모양에 하나씩)', 1600); return; } }   // ✨ 꾸미기 = 한 모양에 하나
        if (['다르게', '색'].includes(p.cat) && !s.sh.steps.some(q => K.P[q.t] && K.P[q.t].tile)) { shpAdd('tsq'); s = shpCur(); }   // 조각마다 다르게 · 색 = 칸이 없으면 네모 칸부터 (모양이 여럿이어야 보여요)
        histVec(L);
        if (!s) { s = shpNew(); if (!s) return; }
        const sh = s.sh, has = sh.steps.some(q => K.P[q.t] && K.P[q.t].prim), st = K.newStep(t, has), other = c => SHP_COLS.find(x => x !== c && x !== '#ffffff' && !(sh.cols || []).includes(x)) || '#ffffff';
        if (p.tile) st.v.af = 1;   // ▦ 칸 간격 = 모양 크기를 따라가요 (칸 블록에서 간격을 만지면 그때부터 그 값 · tileFit)
        if (p.cat === '무늬') st.v.c = other(sh.c);   // 🔲 무늬 = 종이 가득 · 모양과 겹치기 = 🔗 합치기 서랍 겹치기 블록   // 🎨 무늬 = 모양 안을 무늬 색으로 (모양 색은 그대로 · 블록 안에서 색)
        if ((p.col || p.cf) && !sh.cols) sh.cols = [sh.c, other(sh.c)];   // 🎨 색 차례 = 모양 색 + 하나 더 (블록 안에서 고쳐요)
        if (t === 'kgrad') st.v.g = shpGrNew(s, 'lin'); if (t === 'kgrad') { P.grEd = true; P.grPt = 0; }
        if (t === 'mix') mixInit(sh, st); if (t === 'blend') { stId(sh); const S = sh.steps.filter(isSrc); Object.assign(st.v, { a: S.length ? S[S.length - 1].id : '', b: S.length > 1 ? S[S.length - 2].id : '' }); }   // 🔀 색 섞기 = 막 놓은 것 ↔ 그 앞 stId(sh); st.id = stUid();
        if (v) Object.assign(st.v, v); const mj = t === 'soft' ? sh.steps.map((q, k) => q.t === 'mix' && (sh.steps[k + 1] || {}).t !== 'soft' ? k : -1).filter(k => k >= 0).pop() : undefined;   // 🫧 말랑 = 말랑이 없는 마지막 섞기 바로 밑
        if (mj != null) sh.steps.splice(mj + 1, 0, st); else { const low = q => K.P[q.t] && K.P[q.t].cat === '꾸미기', j = sh.steps.findIndex(low); if (low(st) || j < 0) sh.steps.push(st); else sh.steps.splice(j, 0, st); } tileFit(sh);   // ✨ 꾸미기 = 늘 맨 밑 (다 만든 모양에 칠해요 · 위에서부터 차례대로와 맞게)
        if (t === 'stitch') { const ci = sh.steps.findIndex(q => K.P[q.t] && K.P[q.t].tile); if (ci >= 0) sh.steps.splice(ci, 0, sh.steps.pop()); }   /* 🧵 바느질 선 = 칸보다 먼저 (조각마다 테두리 · 12-24) */
        K.fixModes(sh.steps); P.shpSt = sh.steps.indexOf(st); P.shpHd = P.shpSt; P.xsel = false;   // 왼쪽 부품을 고르면 = 그 GUI 바로 (도련 12-20)
        shpRegen(false); paintProps(); paintTools(); paintLayers(); say(p.n, 1600);   // 수식 글 뺐어요 (도련 12-20 '메뉴에 수식 다 지워줘' · 부품 m 은 코드 설명으로만)
    }
    /* 🧺 재료 (도련 12-25 '왼쪽에 소스가 기능과 함께 늘어져 있는 게 별로 · 알고 보면 모양과 무늬') : 💠 모양 · 🔲 무늬 · 🔤 글자 = 누르면 블록 · 종류 (원 · 별 · 줄무늬 …) = 블록 안에서 */
    const SRC_CAT = ['놓기', '무늬'], SHP_SRC = [['shape', 'M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z', '모양', 'pk'], ['mu', 'M4 8l4-4 M4 14L14 4 M4 20L20 4 M10 20l10-10', '무늬', 'pc'], ['txt', 'M5 5h14 M12 5v14', '글자', 'sk'], ['crv', 'M4 17c3-9 6-11 8-6s5 4 8-6', '곡선', 'lv'], ['dts', 'M9 4h6v5h5v6h-5v5H9v-5H4V9h5z M9 9h6v6H9z', '도트', 'yl']];
    const srcList = st => { const K = window.ShapeKit, p = K.P[st.t]; return !p || st.t === 'text' || st.t === 'curve' || st.t === 'dots' || K.isNd(st.t) ? null : p.cat === '놓기' ? Object.keys(K.P).filter(k => K.P[k].cat === '놓기' && k !== 'text' && K.P[k].menu !== 0) : p.cat === '무늬' ? Object.keys(K.P).filter(k => K.P[k].cat === '무늬' && K.P[k].menu !== 0) : null; };
    function srcAdd(k) { const s = shpCur();
        if (k === 'txt') { shpAdd('text'); return; }
        if (k === 'crv') { shpAdd('curve', { ps: [] }); P.cbT = 'pen'; trNeed().catch(() => {}); paintProps(); drawOv(); return; }   // 〰 곡선 블록 = 빈 블록 · 블록 안 도구로 그려요
        if (k === 'dts') { shpAdd('dots'); P.dtT = 'pen'; paintProps(); drawOv(); return; }   // 🟪 칸 도트 = 빈 모눈 · 블록 안 도구로 찍어요
        if (k === 'mu') { shpAdd(P.lastMu || 'stripes'); return; }
        shpAdd(P.lastPrim || 'circle'); }
    function srcSwap(i, t) {                                                   // 🧺 블록 안에서 종류 바꾸기 = 같은 자리 · 합치기 · 부품 색 · 무늬 색 그대로
        const K = window.ShapeKit, s = shpCur(); if (!s) return; const sh = s.sh, old = sh.steps[i], p = K.P[t]; if (!old || !p || old.t === t) return; histVec(P.cur);
        const before = sh.steps.slice(0, i).some(q => K.P[q.t] && K.P[q.t].prim), st = K.newStep(t, before); st.on = old.on; st.id = old.id; if (old.v.col != null) st.v.col = old.v.col; if (p.cat === '무늬' && old.v.c) st.v.c = old.v.c;
        if (p.cat === '무늬') P.lastMu = t; else P.lastPrim = t;
        sh.steps[i] = st; K.fixModes(sh.steps); tileFit(sh); shpRegen(false); paintProps(); paintLayers(); }   // 🐞 레이어 칸 모양 줄 (빈칸 → 그림) 도 바로
    /* 🔗 섞기 블록 (도련 12-25 시안) : 블록 id (st.id) 로 A · B 를 가리켜요 · 그림 = js/glshape.js items */
    let stN = 0; const stUid = () => 's' + Date.now().toString(36) + (stN++).toString(36), stId = sh => sh.steps.forEach(q => { if (!q.id) q.id = stUid(); });
    const isSrc = q => { const K = window.ShapeKit, p = K.P[q.t]; return !!(p && (p.prim || (p.cat === '무늬' && q.v.c))); };
    function mixInit(sh, st) { stId(sh); const S = sh.steps.filter(isSrc), A = S[S.length - 1], B = S[S.length - 2], K = window.ShapeKit, mu = A && K.P[A.t].cat === '무늬';   // 처음 = 막 놓은 것 ↔ 그 앞 (무늬면 ↔ 모양 전체 · 안에만)
        Object.assign(st.v, { a: A ? A.id : '', b: mu ? 'all' : B ? B.id : 'all', keep: mu ? 'in' : 'all', vis: 1 }); }
    /* ▾ 펼침 (도련 12-25 '버튼이 많으면 창이 길어져') = 평소 지금 고른 것 한 줄 · 누르면 그 자리에 펼쳐지고 · 고르면 접혀요 (P.dd = 펼친 칸) */
    const ddBox = (key, cur, list) => `<div class="pp-ddw"><button type="button" class="pp-dd${P.dd === key ? ' on' : ''}" data-dd="${key}">${cur}<em>▾</em></button>${P.dd === key ? `<div class="pp-ddl">${list}</div>` : ''}</div>`;
    function mixUI(st, sh, i) { const K = window.ShapeKit, S = sh.steps.slice(0, i).filter(q => q.on && isSrc(q)), nm = q => `${sh.steps.indexOf(q) + 1}. ${esc(K.P[q.t].n)}`, v = st.v, ch = (at, L, cur) => `<div class="pp-chips pick pp-shsel">${L.map(([k, n]) => `<button type="button" data-${at}="${k}" class="${String(cur) === String(k) ? 'on' : ''}">${n}</button>`).join('')}</div>`;
        if (S.length < 1) return '<div class="pp-shsub">위에 💠 모양이나 🔲 무늬를 먼저 놓아요</div>';
        const A = S.find(q => q.id === v.a), B = v.b === 'all' ? null : S.find(q => q.id === v.b), LB = [['all', '💠 모양 전체'], ...S.filter(q => q.id !== v.a).map(q => [q.id, nm(q)])], it = (at, L, cur) => L.map(([k, n]) => `<button type="button" data-${at}="${k}" class="${cur === k ? 'on' : ''}">${n}</button>`).join('');
        return `<div class="pp-shsub">무엇과 무엇</div><div class="pp-mxab">${ddBox(i + ':a', A ? nm(A) : '고르기', it('mxa', S.map(q => [q.id, nm(q)]), v.a))}<span class="pp-mxto">↔</span>${ddBox(i + ':b', v.b === 'all' ? '💠 모양 전체' : B ? nm(B) : '고르기', it('mxb', LB, v.b))}</div>
            <div class="pp-shsub">어떻게 겹칠까</div><div class="pp-mxpic">${MXPIC.map(([k, vv, n]) => `<button type="button" data-mxkv="${k}:${vv}" class="${(v.keep || 'all') === k && (v.vis !== 0 ? 1 : 0) === vv ? 'on' : ''}">${mxPic(k, vv, i)}<small>${n}</small></button>`).join('')}</div>`; }
    function blendUI(st, sh, i) { const K = window.ShapeKit, S = sh.steps.slice(0, i).filter(q => q.on && isSrc(q) && K.P[q.t].cat !== '무늬'), nm = q => `${sh.steps.indexOf(q) + 1}. ${esc(K.P[q.t].n)}`, v = st.v, A = S.find(q => q.id === v.a), B = S.find(q => q.id === v.b), it = (at, L, cur) => L.map(q => `<button type="button" data-${at}="${q.id}" class="${cur === q.id ? 'on' : ''}">${nm(q)}</button>`).join('');   // 🔀 색 섞기 = 무엇과 무엇
        if (S.length < 2) return '<div class="pp-shsub">위에 💠 모양을 둘 놓아요</div>';
        return `<div class="pp-shsub">무엇과 무엇</div><div class="pp-mxab">${ddBox(i + ':a', A ? nm(A) : '고르기', it('mxa', S, v.a))}<span class="pp-mxto">↔</span>${ddBox(i + ':b', B ? nm(B) : '고르기', it('mxb', S.filter(q => q.id !== v.a), v.b))}</div>`; }
    /* 🖼 겹치기 = 그림 6칸 (도련 12-25 '설명서가 없어도 알 수 있게') : 분홍 = 앞 (A) · 파랑 = 뒤 (B) · 점선 = 숨긴 B */
    const MXPIC = [['all', 1, '둘 다'], ['in', 1, '안에만'], ['out', 1, '밖에만'], ['all', 0, '앞만'], ['in', 0, '겹친 곳만'], ['out', 0, '앞에서 빼기']];
    function mxPic(k, vv, i) { const id = `mx${i}${k}${vv}`, A = `<circle cx="15" cy="16" r="10"/>`, Bc = `<circle cx="25" cy="16" r="10"`;
        const B = vv ? `${Bc} fill="#8fc7ff"/>` : `${Bc} fill="none" stroke="#8fc7ff" stroke-width="1.4" stroke-dasharray="2.5 2"/>`;
        const a = k === 'in' ? `<clipPath id="${id}">${Bc}/></clipPath><g clip-path="url(#${id})" fill="#ff8fb8">${A}</g>` : k === 'out' ? `<mask id="${id}"><rect width="40" height="32" fill="#fff"/>${Bc} fill="#000"/></mask><g mask="url(#${id})" fill="#ff8fb8">${A}</g>` : `<g fill="#ff8fb8">${A}</g>`;
        return `<svg viewBox="0 0 40 32" width="40" height="32">${B}${a}</svg>`; }
    function softUI(st, sh, i) { const K = window.ShapeKit, cs = new Set(sh.steps.slice(0, i).filter(q => q.on && isSrc(q)).map(q => K.P[q.t].cat === '무늬' ? q.v.c : q.v.col || sh.c));   // 🫧 말랑 = 섞기가 있든 없든 (도련 12-25 '사용자는 그냥 쓸 뿐') · 색이 둘 이상이면 색이 만나는 곳
        return cs.size > 1 ? `<div class="pp-shsub">🎨 색이 만나는 곳</div><div class="pp-chips pick pp-shsel">${[['', '또렷하게'], ['soft', '부드럽게']].map(([k, n]) => `<button type="button" data-mxc="${k}" class="${(st.v.mc || '') === k ? 'on' : ''}">${n}</button>`).join('')}</div>` : ''; }
    function tileFit(sh) {                                                      // ▦ 칸 간격 = 그 앞까지 쌓인 모양 크기 그대로 (안 겹치게 · 모양을 줄이지 않아요 · 도련 12-25 '사용자가 별 크기를 보고 조절')
        const K = window.ShapeKit; sh.steps.forEach((st, i) => { if (!st.on || !st.v.af || !K.P[st.t] || !K.P[st.t].tile) return; gsCtx(sh); const F = K.compile(sh.steps.slice(0, i).map(q => q.on && q.v.c && K.P[q.t] && K.P[q.t].cat === '무늬' ? Object.assign({}, q, { on: false }) : q)); if (!F) return;
            let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let y = -320; y <= 320; y += 5) for (let x = -320; x <= 320; x += 5) if (F(x, y) < 0) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } if (x0 > x1) return;
            const w = Math.max(10, Math.round((x1 - x0 + 5) * 1.15)), h = Math.max(10, Math.round((y1 - y0 + 5) * 1.15)), m = Math.max(w, h), v = st.v, t = st.t;
            if (t === 'tsq') Object.assign(v, { dx: w, dy: h }); else if (t === 'tdia') Object.assign(v, { w, h: Math.round(h * 1.4) }); else if (t === 'poisson') v.r = m; else if (t === 'tring') Object.assign(v, { dr: m, ds: m }); else if (v.a != null) v.a = m; }); }
    function shpTools() {                                                       // ⬅ 왼쪽 = 부품 서랍 (서랍 다섯 · 누르면 쌓여요) + 이 레이어 모양
        const K = window.ShapeKit; if (!K) { $('ppToolT').innerHTML = '💠 모양'; $('ppTools').innerHTML = ''; $('ppOpt').innerHTML = '<p class="pp-hint">💠 모양 엔진을 불러오지 못했어요</p>'; return; }
        $('ppToolT').innerHTML = '💠 모양 부품';   // 🗂 서랍 = 다 펼쳐서 테두리로 묶기 (도련 12-20 '다 보였으면 · 그림 도구처럼') · 🔲 패턴 = 서랍 여섯
        $('ppTools').innerHTML = `<div id="ppNdMy" data-kd="shp"></div><div class="pp-shsrc">${SHP_SRC.map(([k, ic, n, tone]) => `<button type="button" data-src="${k}" class="${tone}">${shpIc(ic, tone)}<b>${n}</b></button>`).join('')}</div>`   /* 🧺 재료 = 위 단추 셋 (도련 12-25 '소스와 기능을 구분') · 종류는 블록 안에서 */
            + K.CATS.filter(([c]) => !SRC_CAT.includes(c) && c !== '칸').map(([c, n, , tip]) => { const cs = c === '되풀이' ? ['되풀이', '칸'] : [c], ps = Object.entries(K.P).filter(([k, p]) => cs.includes(p.cat) && p.menu !== 0), tone = K.CTONE[c];   /* 🔁 되풀이 + 칸 = 서랍 하나 (도련 12-25 · 둘 다 반복) */   /* 🛠 기능 = 바꾸기 · 되풀이 → 🔲 칸 · 다르게 · 색 · 마무리 */
            if (!ps.length) return '';
            return `<div class="pp-shgrp ${tone}" title="${esc(tip)}"><b class="pp-shgt">${n}<em>${ps.length}</em></b><div class="pp-tools pp-shgi">${ps.map(([k, p]) => `<button type="button" data-shp="${k}" title="${esc(p.n + ' · ' + SHP_LV[p.lv])}">${shpIc(p.ic, tone)}<small>${esc(p.n)}</small></button>`).join('')}</div></div>`; }).join('');
        ndNew('shp'); ndMy('shp'); $('ppOpt').innerHTML = ``;   /* 색 설명표 없앰 (도련 12-25 · 점 이름표로 충분) */   // 🗂 이 레이어의 모양 = 레이어 칸 (모양 레이어 줄 밑 · 도련 12-24 '레이어는 레이어 칸에서만') · 🔲 패턴 하나 = 레이어 줄 하나
    }
    /* ⚡ 모양 = 셰이더 모양 (js/glshape.js) · 그림 = 레이어째 셰이더 한 번 · 고르기 · 상자 = 같은 레시피를 js/shapekit.js 로 (점 하나 · 성긴 칸만) */
    const GS_F = new WeakMap();
    function gsCtx(sh) { const K = window.ShapeKit, u = shpU(), sx = shpSX(sh), sy = shpSY(sh); if (K) Object.assign(K.CTX, { x0: (-P.W / 2 / u - sh.ox) / sx, y0: (-P.H / 2 / u - sh.oy) / sy, x1: (P.W / 2 / u - sh.ox) / sx, y1: (P.H / 2 / u - sh.oy) / sy }); return K; }   // 🔲 칸 = 종이 칸
    const gsPat = sh => { const K = window.ShapeKit; return !!(K && sh.steps.some(q => q.on && K.P[q.t] && (K.P[q.t].tile || ['border', 'clip'].includes(q.t) || (K.P[q.t].cat === '무늬' && q.v.c)))); };   // 🔲 칸 · 테두리 띠 · 틀 · 종이 가득 무늬 = 종이 가득
    function gsF(sh) { const key = JSON.stringify(sh.steps); let c = GS_F.get(sh); if (!c || c.key !== key) { const K = gsCtx(sh); c = { key, F: K && K.compile(JSON.parse(key).map(st => st.on && st.v.c && K.P[st.t] && K.P[st.t].cat === '무늬' ? Object.assign(st, { on: false }) : st)), box: null }; GS_F.set(sh, c); } return c; }   // 🎨 무늬 색 블록 = 모양 둘레는 그대로 (고르기 · 상자)
    function gsHit(sh, p) { const c = gsF(sh); if (!c.F) return false; gsCtx(sh); const q = shpFromPx(sh, [p.x, p.y]); return c.F(q[0], q[1]) * Math.min(shpSX(sh), shpSY(sh)) * shpU() < 6 / Math.max(.05, scale()); }
    function gsBox(sh) { const c = gsF(sh); if (c.box) return c.box; if (gsPat(sh)) { const C = gsCtx(sh).CTX; return (c.box = { x0: C.x0, y0: C.y0, x1: C.x1, y1: C.y1, cx: (C.x0 + C.x1) / 2, cy: (C.y0 + C.y1) / 2, w: C.x1 - C.x0, h: C.y1 - C.y0 }); }   // ⚡ 패턴 = 종이 가득
        gsCtx(sh); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const S = 3;
        if (c.F) for (let y = -320; y <= 320; y += S) for (let x = -320; x <= 320; x += S) if (c.F(x, y) < 0) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
        return (c.box = x0 < x1 ? { x0: x0 - S, y0: y0 - S, x1: x1 + S, y1: y1 + S, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: x1 - x0 + 2 * S, h: y1 - y0 + 2 * S } : { x0: -50, y0: -50, x1: 50, y1: 50, cx: 0, cy: 0, w: 100, h: 100 }); }
    /* 🌡 ⚡ 모양 버벅 기록 (도련 12-24 '특정 작업 때 온도가 오르고 팬이 빨리 돌고 렉 · 잠깐 멈추는 구간 · 알 수 있는 기록') : 그림판이 열려 있고 ⚡ 모양 모드이거나 ⚡ 레이어가 있을 때만 적어요
       - 멈춤 (gs-lag) = 화면이 0.25초 넘게 멈추면 · 무거움 (gs-hot) = 2초 넘게 계속 버벅이면 (한 초에 느린 화면 30% 넘게 · 10초에 한 번까지)
       - 적는 것 = 얼마나 · 마지막에 만진 것 (몇 ms 전) · 고른 레이어 모양들의 부품 · 종이 크기 · 지난 기록 뒤로 셰이더 준비 · 재료 그림 · 다시 그리기 횟수와 시간 (그림 · 계정은 안 적어요)
       - 보기 = 💻 📊 백엔드 상황판 → 🧾 기록 탭 (📋 복사 → Claude 에게) · 저장 = 이 기기 브라우저 문제 기록 (js/drive.js diag · 400줄까지) */
    const LAG = { on: false, last: 0, s0: 0, f: 0, slow: 0, hot: 0, hotAt: 0, act: '', at: 0, st0: null, pn: 0, pt: 0 };
    function lagAct(e) { const b = e.target && e.target.closest && e.target.closest('[data-shp],[data-k],[data-sba],[data-m],button,input,select'); if (!b || !b.closest('#ppBarX,#ppTools,#ppProp,#ppOpt,#ppToolT,.pp-wrap,#tbWs')) return;
        LAG.act = (b.dataset.shp ? '부품 ' + b.dataset.shp : b.dataset.k ? '값 ' + b.dataset.k : b.dataset.sba ? '모양 ' + b.dataset.sba : b.dataset.m ? '모드 ' + b.dataset.m : (b.title || b.textContent || b.tagName).trim().slice(0, 16)) + (e.type === 'input' ? ' 끌기' : ''); LAG.at = performance.now(); }
    function lagInfo() { const G = (window.GlShape && GlShape.ST) || {}, s0 = LAG.st0 || {}, L = P.cur, D = k => Math.round((G[k] || 0) - (s0[k] || 0));
        const o = { act: LAG.act, ago: LAG.at ? Math.round(performance.now() - LAG.at) : -1, parts: L && L.gsh ? L.shapes.filter(q => q.sh).map(q => q.sh.steps.filter(st => st.on !== false).map(st => st.t).join('+')).join(' | ').slice(0, 240) : '', wh: P.W + 'x' + P.H, dpr: devicePixelRatio,
            comp: D('comp'), compMs: D('compMs'), bake: D('bake'), bakeMs: D('bakeMs'), paint: LAG.pn, paintMs: Math.round(LAG.pt) };
        LAG.st0 = Object.assign({}, G); LAG.pn = 0; LAG.pt = 0; return o; }
    function lagTick(t) { if (!LAG.on) return; requestAnimationFrame(lagTick); const dt = t - LAG.last; LAG.last = t; if (!(isG() || P.layers.some(l => l.gsh))) return;
        if (dt > 250 && dt < 60000) diag('gs-lag', Object.assign({ ms: Math.round(dt) }, lagInfo()));
        LAG.f++; if (dt > 50) LAG.slow++;
        if (t - LAG.s0 >= 1000) { const r = LAG.slow / Math.max(1, LAG.f); LAG.hot = r > .3 ? LAG.hot + 1 : 0; LAG.f = LAG.slow = 0; LAG.s0 = t;
            if (LAG.hot >= 2 && t - LAG.hotAt > 10000) { LAG.hotAt = t; diag('gs-hot', Object.assign({ sec: LAG.hot, slow: Math.round(r * 100) }, lagInfo())); } } }
    const lagReset = () => { LAG.last = LAG.s0 = performance.now(); LAG.f = LAG.slow = LAG.hot = 0; };
    function lagWatch(on) { if (LAG.on === !!on || !window.diag) return; LAG.on = !!on; const f = on ? 'addEventListener' : 'removeEventListener';
        ['pointerdown', 'input'].forEach(k => document[f](k, lagAct, true)); document[f]('visibilitychange', lagReset); if (on) { lagReset(); LAG.st0 = null; requestAnimationFrame(lagTick); } }
    function gsPaint(x, L, R) { if (!window.GlShape) return; if (!GlShape.onFine) GlShape.onFine = () => { if (!P.on) return; P.layers.forEach(l => { if (l.gsh) { l.dirtyV = true; l._hk = null; } }); renderAll(); };
        const K = window.ShapeKit, list = L.shapes.filter(q => q.sh).map(q => K && K.anim(q.sh) ? K.atT(q.sh, shpT(q.sh)) : q.sh), t0 = performance.now(); if (R) GlShape.paint(x, R.w, R.h, list, shpU(), { x: R.x, y: R.y, s: R.s }, P.W, P.H); else GlShape.paint(x, P.W, P.H, list, shpU()); LAG.pn++; LAG.pt += performance.now() - t0; }
    const shpHasPrim = s => { const K = window.ShapeKit; return !!(K && s && s.sh && s.sh.steps.some(q => K.P[q.t] && (K.P[q.t].prim || (K.P[q.t].cat === '무늬' && q.v.c)))); };   // 🔲 무늬만 있어도 그림 (종이 가득)
    let shpIdN = 0; const shpId = () => 'm' + Date.now().toString(36) + (shpIdN++).toString(36);
    /* 🎨 💠 모양 색 = 펼친 블록 안 (도련 12-25 '색은 블록 안에') : 첫 모양 = 모양 색 · 다른 모양 = 부품 색 · 무늬 = 무늬 색 · 색 차례 = 고른 칸 · 그라데이션 = 끝 색 (자유 = 고른 점) · 선 = 선 색 */
    function shpColT(sh) { const K = window.ShapeKit, st = sh.steps[P.shpSt], p = st && K.P[st.t], first = sh.steps.find(q => K.P[q.t] && K.P[q.t].prim && K.P[q.t].cat !== '무늬');
        if (st && st.t === 'dots') return { n: '찍을 색', g: () => P.dtC || sh.c, s: c => { P.dtC = c; P.dtT = 'pen'; } };
        if (st && st.t === 'kline') return { n: '선 색', g: () => st.v.lc || shpDark(sh.c), s: c => { st.v.lc = c; } };
        if (st && st.t === 'kgrad' && st.v.g) { const g = st.v.g; if (g.k === 'free' && g.pts) { const k = Math.min(P.grPt || 0, g.pts.length - 1); return { n: `색 점 ${k + 1}`, g: () => g.pts[k].c, s: c => { g.pts[k].c = c; } }; } return { n: '끝 색', g: () => g.c2 || '#ffffff', s: c => { g.c2 = c; } }; }
        if (st && p && p.cat === '무늬' && st.v.c) return { n: '무늬 색', g: () => st.v.c, s: c => { st.v.c = c; } };
        if (st && p && (p.col || p.cf)) { const C = sh.cols || [sh.c], k = Math.min(P.patSlot || 0, C.length - 1); return { n: `색 ${k + 1}`, g: () => C[k], s: c => { if (!sh.cols) sh.cols = [sh.c]; sh.cols[k] = c; if (!k) sh.c = c; } }; }
        if (st && p && p.prim && first && st !== first) return { n: '부품 색', g: () => st.v.col || sh.c, s: c => { st.v.col = c; } };
        if (st && p && p.prim && st === first) return { n: '모양 색', g: () => sh.c, s: c => { sh.c = c; P.shpCol = c; if (sh.cols) sh.cols[0] = c; } };
        return null; }
    let shpColH = 0;
    function shpColSet(c, live) { const s0 = shpCur(), T = s0 && shpColT(s0.sh); if (!T || !/^#[0-9a-f]{6}$/i.test(c)) return; { const q = s0.sh.steps[P.shpSt]; if (q && q.t === 'dots') { T.s(c.toLowerCase()); if (!live) paintProps(); return; } } if (!shpColH) histVec(P.cur); clearTimeout(shpColH); shpColH = setTimeout(() => { shpColH = 0; }, 600); T.s(c.toLowerCase()); shpRegen(false); if (!live) paintProps(); }   // 〰 곡선 블록 = 고른 선은 그대로 · 칠하기 · 선 '바꾸기' 를 눌러야 그 색 (도련 12-26 '선과 내부색을 다르게')
    function blkCol(sh) { const T = shpColT(sh); if (!T) return ''; const c = String(T.g() || '').toLowerCase(), my = myCols().filter(q => !COL_BASE.includes(q));   /* 🎨 블록 안 색 줄 = 기본 색 · ⭐ 내 색 · 🎨 마음대로 · ⭐ 넣기 */
        return `<div class="pp-shsub">🎨 ${T.n}</div><div class="pp-shcol">${COL_BASE.concat(my).map(q => `<i data-bc="${q}" class="${q === c ? 'on' : ''}" style="background:${q}"></i>`).join('')}<label class="pp-colx" title="🎨 마음대로"><input type="color" data-bcx value="${/^#[0-9a-f]{6}$/.test(c) ? c : '#ff8fc2'}"><span>🎨</span></label>${/^#[0-9a-f]{6}$/.test(c) && !myCols().includes(c) ? `<b class="pp-myadd" data-myadd="${c}" title="⭐ 내 색에 넣기">⭐</b>` : ''}</div>`; }
    function blkUI(st, sh) {                                                  // 🧩 블록 안 = 그 블록 일 (도련 12-25 '블록 안에 있어야 블록에 적용된 걸 알아요') : 🎨 모양 색 · 색 차례 · 무늬 색 · ✨ 꾸미기
        const K = window.ShapeKit, p = K.P[st.t]; if (!p) return '';
        if (st.t === 'kgrad') return shpGrUI(sh);
        if (p.col || p.cf) { const C = sh.cols || [sh.c], k = Math.min(P.patSlot || 0, C.length - 1);   // 🎨 색 차례 = 이 블록이 쓰는 색 목록
            return `<div class="pp-shsub">🎨 색 차례</div><div class="pp-pcols">${C.map((c, j) => `<button type="button" data-pslot="${j}" class="${j === k ? 'on' : ''}" style="background:${c}" title="색 ${j + 1}">${j + 1}</button>`).join('')}${C.length < 6 ? '<button type="button" class="add" data-pcadd="1" title="색 하나 더">＋</button>' : ''}${C.length > 1 ? '<button type="button" class="add" data-pcdel="1" title="마지막 색 빼기">－</button>' : ''}</div>`; }
        return '';
    }
    function shpNew() {   // ＋ 새 모양 = 누르면 바로 빈칸 (도련 12-20 '누르면 바로 빈칸이 생기게')
        const L = shpLayer(); if (!L) return null; const cur = shpCur();
        if (cur && !shpHasPrim(cur)) { say('💠 빈칸이 이미 있어요 · 놓기 부품부터', 1800); return cur; }
        histVec(L); const c = SHP_COLS.includes(P.shpCol) ? P.shpCol : SHP_COLS[L.shapes.filter(shpOf).length % SHP_COLS.length];
        const s = shpBuild(Object.assign({ steps: [], ox: 0, oy: 0, sx: 1, sy: 1, r: 0, c, id: shpId() }, isG() ? { gpu: 1 } : {})); L.shapes.push(s); P.sel = s; P.shpSt = -1; L.dirtyV = true; P.dirty = true; return s; }
    /* 🌈 그라데이션 칸 (모양 색 위) · 한 색 · ↕ 선형 · ◎ 원형 · ✦ 자유 점 · 종이 위 손잡이 (P.grEd) */
    function shpGrUI(sh) { const g = sh.gr, sw = (k, n) => `<button type="button" data-shgk="${k}" class="${(g ? g.k : 'none') === k ? 'on' : ''}">${n}</button>`;
        let h = `<div class="pp-chips pick pp-shsel">${sw('lin', '↕ 선형')}${sw('rad', '◎ 원형')}${sw('free', '✦ 자유 점')}</div>`; if (!g) return h;
        h += `<div class="pp-chips"><button type="button" data-shgh class="${P.grEd ? 'on' : ''}">🌈 종이 위 손잡이 ${P.grEd ? '켜짐' : '보기'}</button></div>`;
        if (g.k === 'free') { const k = Math.min(P.grPt || 0, g.pts.length - 1); h += `<div class="pp-shsub">색 점</div><div class="pp-chips pp-grpts">${g.pts.map((o, n) => `<button type="button" data-shgp="${n}" class="${n === k ? 'on' : ''}"><i style="background:${o.c}"></i>${n + 1}</button>`).join('')}${g.pts.length < 8 ? '<button type="button" data-shgadd>＋</button>' : ''}${g.pts.length > 2 ? '<button type="button" data-shgdel>－</button>' : ''}</div>`; }
        return h; }
    function shpBoxD(s) { const sh = s.sh; if (s.k === 'gsh') return gsBox(sh); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; (function walk(q) { if (q.bl) return; (q.pts || []).forEach(p => { const d = shpFromPx(sh, [p.x, p.y]); x0 = Math.min(x0, d[0]); y0 = Math.min(y0, d[1]); x1 = Math.max(x1, d[0]); y1 = Math.max(y1, d[1]); }); (q.items || []).forEach(walk); })(s); return x0 < x1 ? { x0, y0, x1, y1, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 } : { x0: -50, y0: -50, x1: 50, y1: 50, cx: 0, cy: 0, w: 100, h: 100 }; }
    function shpGrNew(s, k) { const b = shpBoxD(s), sh = s.sh, old = sh.gr, c2 = old ? (old.c2 || (old.pts && old.pts[old.pts.length - 1].c)) : SHP_COLS.find(c => c !== sh.c && c !== '#ffffff') || '#ffffff', R1 = v => Math.round(v * 10) / 10;   // 처음 손잡이 = 모양 상자에 맞춰
        if (k === 'lin') return { k, c2, a: [R1(b.cx), R1(b.y0)], b: [R1(b.cx), R1(b.y1)], mid: .5 };
        if (k === 'rad') return { k, c2, c: [R1(b.cx), R1(b.cy)], r: R1(Math.max(b.w, b.h) / 2), f: [R1(b.cx), R1(b.cy - b.h * .25)], fr: R1(Math.max(b.w, b.h) * .06), mid: .5 };
        return { k, pts: [{ p: [R1(b.cx), R1(b.y0 + b.h * .25)], c: sh.c }, { p: [R1(b.cx), R1(b.y1 - b.h * .25)], c: c2 }] }; }
    function shpGrHandles(sh) { const g = sh.gr, X = q => shpToPx(sh, q), C1 = sh.c; if (!g) return [];
        if (g.k === 'lin') return [{ k: 'gr', id: 'a', p: X(g.a), c: C1, lab: '시작' }, { k: 'gr', id: 'b', p: X(g.b), c: g.c2, lab: '끝' }, { k: 'gr', id: 'mid', p: X([g.a[0] + (g.b[0] - g.a[0]) * g.mid, g.a[1] + (g.b[1] - g.a[1]) * g.mid]), c: grMix(C1, g.c2, .5), lab: '반반' }];
        if (g.k === 'rad') { const d = [g.f[0] - g.c[0], g.f[1] - g.c[1]], l = Math.hypot(...d) || 1, u = l > .5 ? [d[0] / l, d[1] / l] : [0, -1], e = [g.c[0] + u[0] * g.r, g.c[1] + u[1] * g.r];
            return [{ k: 'gr', id: 'c', p: X(g.c), c: g.c2, lab: '가운데' }, { k: 'gr', id: 'r', p: X([g.c[0] + g.r, g.c[1]]), c: '#5b8def', lab: '크기', sq: 1 }, { k: 'gr', id: 'f', p: X(g.f), c: C1, lab: '빛' }, { k: 'gr', id: 'fr', p: X([g.f[0] + g.fr, g.f[1]]), c: '#5b8def', lab: '', sq: 1 }, { k: 'gr', id: 'mid', p: X([g.f[0] + (e[0] - g.f[0]) * g.mid, g.f[1] + (e[1] - g.f[1]) * g.mid]), c: grMix(C1, g.c2, .5), lab: '반반' }]; }
        return g.pts.map((o, n) => ({ k: 'gr', id: 'p' + n, p: X(o.p), c: o.c, lab: n === (P.grPt || 0) ? '점 ' + (n + 1) : '' })); }
    function shpGrSet(sh, id, q) { const g = sh.gr, R1 = v => Math.round(v * 10) / 10, Q = [R1(q[0]), R1(q[1])];
        if (g.k === 'lin') { if (id === 'mid') { const v = [g.b[0] - g.a[0], g.b[1] - g.a[1]], t = ((q[0] - g.a[0]) * v[0] + (q[1] - g.a[1]) * v[1]) / (v[0] ** 2 + v[1] ** 2 || 1); g.mid = Math.round(Math.min(.95, Math.max(.05, t)) * 100) / 100; } else g[id] = Q; }
        else if (g.k === 'rad') { if (id === 'c') { const d = [Q[0] - g.c[0], Q[1] - g.c[1]]; g.c = Q; g.f = [R1(g.f[0] + d[0]), R1(g.f[1] + d[1])]; } else if (id === 'r') { g.r = R1(Math.max(4, Math.hypot(q[0] - g.c[0], q[1] - g.c[1]))); const z = grFoc(g); g.f = [R1(z.f[0]), R1(z.f[1])]; g.fr = R1(z.fr); } else if (id === 'f') { let d = [q[0] - g.c[0], q[1] - g.c[1]]; const l = Math.hypot(...d), mx = Math.max(0, g.r - g.fr); if (l > mx) d = [d[0] * mx / l, d[1] * mx / l]; g.f = [R1(g.c[0] + d[0]), R1(g.c[1] + d[1])]; } else if (id === 'fr') g.fr = R1(Math.min(g.r * .9, Math.max(0, Math.hypot(q[0] - g.f[0], q[1] - g.f[1]))));
            else { const d = [g.f[0] - g.c[0], g.f[1] - g.c[1]], l = Math.hypot(...d) || 1, u = l > .5 ? [d[0] / l, d[1] / l] : [0, -1], e = [g.c[0] + u[0] * g.r, g.c[1] + u[1] * g.r], v = [e[0] - g.f[0], e[1] - g.f[1]], t = ((q[0] - g.f[0]) * v[0] + (q[1] - g.f[1]) * v[1]) / (v[0] ** 2 + v[1] ** 2 || 1); g.mid = Math.round(Math.min(.95, Math.max(.05, t)) * 100) / 100; } }
        else { const n = +id.slice(1); if (g.pts[n]) g.pts[n].p = Q; P.grPt = n; } }
    /* 〰 곡선 블록 (도련 12-26 '곡선을 누르면 블록 · 블록에 곡선 도구 기능') : 블록 v.ps = 길 [{ p 점 (모양 칸 좌표) · cl 닫힘 · f 칠 }] · 펼친 동안 종이 = 곡선 도구 그대로
       = 잠깐 곡선 레이어 하나를 빌려 (P.cbF · 종이 좌표) 그 도구 코드로 고치고 → 블록에 돌려 써요 (cbDo) · 되돌리기 = 진짜 모양 레이어 */
    const CBT = [['select', '↖️', '고르기'], ['direct', '◦', '점 다듬기'], ['pen', '✒️', '점 찍기'], ['curve', '〰️', '곡선'], ['line', '╱', '선'], ['paint', '🪣', '칠하기']];
    function cbSt() { const s = shpCur(), st = s && P.shpSt >= 0 && s.sh.steps[P.shpSt]; return st && st.t === 'curve' && st.on ? { s, st } : null; }
    function cbUI() { const t = P.cbT || 'pen';
        return `<div class="pp-shsub">🛠 도구</div><div class="pp-tools pp-cbt">${CBT.map(([k, ic, n]) => `<button type="button" data-cbt="${k}" class="${k === t ? 'on' : ''}">${icTile(k, ic)}<small>${n}</small></button>`).join('')}</div>`
            + `<div class="pp-cbopt">${vecOptH(t, '')}</div>` + (() => { const F = cbF(), q = F && F.sel && F.shapes.includes(F.sel) && (!F.many || F.many.length < 2) ? F.sel : null; return q ? `<div class="pp-shsub">✒️ 고른 선</div><div class="pp-cbsel pp-prop">${vecSelH(q)}</div>` : ''; })(); }   // 고른 선 = 곡선 그대로 (칠 · 선 · 점선 · 선 끝 · 굵기 · 투명도 · 그라데이션)
    /* 🟪 칸 도트 블록 (도련 12-26 '벡터방식으로 도트처럼') : 펼친 블록 = 종이에 모눈 · 찍기 · 지우기 · 칸 자료 = js/shapekit.js dotDec · dotEnc */
    function dtSt() { const s = shpCur(), st = s && P.shpSt >= 0 && s.sh.steps[P.shpSt]; return st && st.t === 'dots' && st.on && stHd() ? { s, st, i: P.shpSt } : null; }
    function dtUI(st) { const t = P.dtT || 'pen', on = c => /^#[0-9a-f]{6}$/i.test(c) ? c : '#8e3a5e', pal = [...new Set(window.ShapeKit.dotDec(st.v).values())];
        return `<div class="pp-shsub">🛠 도구</div><div class="pp-tools pp-cbt">${[['pen', 'pencil', '찍기'], ['del', 'erase', '지우기']].map(([k, ic, n]) => `<button type="button" data-dtt="${k}" class="${k === t ? 'on' : ''}">${icTile(ic, '')}<small>${n}</small></button>`).join('')}</div>`
            + (pal.length ? `<div class="pp-shsub">🎨 쓴 색 바꾸기</div><div class="pp-pcols">${pal.map(c => `<label class="pp-dtc" style="background:${c}"><input type="color" data-dtu="${c}" value="${c}" aria-label="쓴 색 바꾸기"></label>`).join('')}</div>` : '')
            + `<div class="pp-shsub">🖍 테두리 색</div><div class="pp-pcols"><label class="pp-dtc" style="background:${on(st.v.ec)}"><input type="color" data-dte value="${on(st.v.ec)}" aria-label="테두리 색"></label></div>`; }
    function dtCol(e) { const t = e.target, D = t.dataset; if (!D || (D.dtu == null && D.dte == null) || (e.type !== 'input' && e.type !== 'change')) return false; const o = dtSt() || (() => { const s = shpCur(), st = s && s.sh.steps[P.shpSt]; return st && st.t === 'dots' ? { s, st } : null; })(), c = String(t.value).toLowerCase(); if (!o) return true;   // 🎨 쓴 색 · 테두리 색 (고르는 동안 바로)
        const cur = t._c || (D.dte != null ? String(o.st.v.ec).toLowerCase() : D.dtu); if (c !== cur) { if (!t._h) { histVec(P.cur); t._h = 1; } const v = o.st.v;
            if (D.dte != null) v.ec = c; else { const K = window.ShapeKit, M = K.dotDec(v); t._k = t._k || [...M.keys()].filter(k => M.get(k) === cur); t._k.forEach(k => M.set(k, c)); Object.assign(v, K.dotEnc(M)); if (o.s.sh.c === cur && !o.s.sh.steps.some(q => q !== o.st && window.ShapeKit.P[q.t] && window.ShapeKit.P[q.t].prim)) o.s.sh.c = c; if ((P.dtC || '') === cur) P.dtC = c; }
            t._c = c; t.parentElement.style.background = c; shpRegen(false); }
        if (e.type === 'change') { paintProps(); paintLayers(); } return true; }
    const dtAt = (o, p) => { const K = window.ShapeKit, v = o.st.v, q = K.back(o.s.sh.steps, o.i, shpFromPx(o.s.sh, [p.x, p.y])), a = -(v.rot || 0) * Math.PI / 180, x = q[0] - v.x, y = q[1] - v.y; return [(x * Math.cos(a) - y * Math.sin(a)) / v.s, (x * Math.sin(a) + y * Math.cos(a)) / v.s]; };   // 종이 → 칸 (소수)
    function dtPut(p) { const o = dtSt(), d = P.drag; if (!o || !d) return; const K = window.ShapeKit, v = o.st.v, h = v.n / 2, q = dtAt(o, p).map(Math.floor), a0 = d.dt || q, M = K.dotDec(v), c = String(P.dtC || o.s.sh.c).toLowerCase(); let ch = false; d.dt = q;
        const SY = w => [w, ...symPts(w[0] + .5, w[1] + .5, 0, 0).map(e => e.map(z => Math.floor(z + 1e-6)))], A = SY(a0), Z = SY(q);   // ⇋ 🌸 모눈 가운데를 기준으로 같이 찍어요
        for (let m = 0; m < Z.length; m++) { const a = A[m], q = Z[m], n = Math.max(1, Math.abs(q[0] - a[0]), Math.abs(q[1] - a[1])); for (let i = 0; i <= n; i++) { const x = Math.round(a[0] + (q[0] - a[0]) * i / n), y = Math.round(a[1] + (q[1] - a[1]) * i / n), k = x + ',' + y; if (x < -h || y < -h || x >= h || y >= h) continue;   // 빨리 그어도 빈칸 없이
            if (P.dtT === 'del') { if (M.delete(k)) ch = true; } else if (M.get(k) !== c) { if (![...M.values()].includes(c) && new Set(M.values()).size >= K.DOT_M) { say(`🎨 색은 ${K.DOT_M}가지까지예요`, 1600); return; } M.set(k, c); ch = true; } } }
        if (!ch) return; if (!d.h) { histVec(P.cur); d.h = 1; } Object.assign(v, K.dotEnc(M)); shpRegen(false); }
    function dtDown(p) { const o = dtSt(); if (!o || P.cur.lock || P.xsel) return false; const q = dtAt(o, p), h = o.st.v.n / 2 + .6; if (Math.max(Math.abs(q[0]), Math.abs(q[1])) > h) return false; if (P.rTab === 'ly') { P.rTab = 'bk'; paintProps(); } P.drag = { dt: null, dts: 1 }; dtPut(p); return true; }
    function dtGrid(x, k) { const o = dtSt(); if (!o || P.xsel) return; const K = window.ShapeKit, v = o.st.v, h = v.n / 2, a = (v.rot || 0) * Math.PI / 180, W = (i, j) => { const X = i * v.s, Y = j * v.s; return shpToPx(o.s.sh, K.fwd(o.s.sh.steps, o.i, [v.x + X * Math.cos(a) - Y * Math.sin(a), v.y + X * Math.sin(a) + Y * Math.cos(a)])); };
        x.save(); x.strokeStyle = 'rgba(180,120,145,.5)'; x.lineWidth = k; x.beginPath(); for (let i = -h; i <= h; i++) [[i, -h, i, h], [-h, i, h, i]].forEach(q => { const A = W(q[0], q[1]), B = W(q[2], q[3]); x.moveTo(A[0], A[1]); x.lineTo(B[0], B[1]); }); x.stroke();
        if (P.sym || P.symN) { x.strokeStyle = P.symN ? 'rgba(255,111,145,.75)' : 'rgba(74,168,255,.8)'; x.lineWidth = 1.5 * k; x.setLineDash([8 * k, 6 * k]); x.beginPath(); const N = P.symN || 1, O = W(0, 0);   // ⇋ 🌸 기준선 = 모눈 가운데
            for (let i = 0; i < N * 2; i++) { const b = i * Math.PI / N - Math.PI / 2, u = Math.cos(b), w = Math.sin(b), m = h / Math.max(Math.abs(u), Math.abs(w)), B = W(u * m, w * m); x.moveTo(O[0], O[1]); x.lineTo(B[0], B[1]); } x.stroke(); }
        x.restore(); }
    const cbK = sh => shpU() * Math.min(shpSX(sh), shpSY(sh));   // 모양 칸 1 = 종이 몇 px (선 굵기)
    function cbToV(q, D, k, W) {                                               // 블록 길 → 곡선 모양 (종이 좌표 · 곡선 도구가 그대로 고쳐요)
        if (q.g) return Object.assign(V0(), { k: 'group', bop: q.g, items: (q.it || []).map(x => cbToV(x, D, k, W)), fill: q.fc || null, stroke: null, op: q.o == null ? 1 : +q.o });
        return Object.assign(V0(), { k: 'path', pts: (q.p || []).map(a => Object.assign(D(a), { hi: a.hi ? D(a.hi) : null, ho: a.ho ? D(a.ho) : null, sm: !!a.sm })), closed: !!q.cl, fill: q.fc || null, stroke: q.sc || null, sw: (q.w != null ? +q.w : W) * k, op: q.o == null ? 1 : +q.o, dash: !!q.d, cap: q.bt ? 'butt' : 'round', grad: q.gr ? { c2: q.gr.c2, ang: +q.gr.a || 90 } : null }); }
    function cbFromV(s, Lc, k, W) { const r = n => Math.round(n * 100) / 100;     // 곡선 모양 → 블록 길 (기본과 같은 값은 안 적어요 · 블록 막대가 그대로 먹게)
        if (s.k === 'group') { const it = (s.items || []).map(x => cbFromV(x, Lc, k, W)).filter(Boolean); if (!it.length) return null; const o = { g: s.bop || 'none', it }; if (typeof s.fill === 'string') o.fc = s.fill; if (s.op != null && s.op < 1) o.o = r(s.op); return o; }
        if (s.k !== 'path' || !s.pts || !s.pts.length) return null;
        const o = { p: s.pts.map(a => Object.assign(Lc(a), { hi: a.hi ? Lc(a.hi) : null, ho: a.ho ? Lc(a.ho) : null, sm: a.sm ? 1 : 0 })), cl: s.closed ? 1 : 0, fc: s.closed && typeof s.fill === 'string' ? s.fill : null, sc: typeof s.stroke === 'string' && s.stroke && s.sw > 0 ? s.stroke : null };
        const w = (s.sw || 0) / k; if (o.sc && Math.abs(w - W) > .05) o.w = r(w); if (s.op != null && s.op < 1) o.o = r(s.op); if (s.dash) o.d = 1; if (s.cap === 'butt') o.bt = 1; if (s.grad && s.grad.c2) o.gr = { c2: s.grad.c2, a: Math.round(+s.grad.ang || 90) }; return o; }
    function cbF() { const o = cbSt(); if (!o) return null; const sh = o.s.sh, v = o.st.v, sig = JSON.stringify([v.ps, v.w, sh.ox, sh.oy, sh.sx, sh.sy, sh.r, shpU(), P.W, P.H]);
        if (P.cbF && P.cbF.sig === sig) return P.cbF;
        const D = q => { const a = shpToPx(sh, [+q.x || 0, +q.y || 0]); return { x: a[0], y: a[1] }; }, k = cbK(sh), W = +v.w || 0;
        P.pen = null; return (P.cbF = { type: 'vec', id: -1, vis: true, op: 1, sig, shapes: (v.ps || []).map(q => cbToV(q, D, k, W)) }); }
    function cbPut(F, fine) { const o = cbSt(); if (!o) return; const sh = o.s.sh, v = o.st.v, r = n => Math.round(n * 100) / 100, Lc = q => { const a = shpFromPx(sh, [q.x, q.y]); return { x: r(a[0]), y: r(a[1]) }; }, k = cbK(sh), W = +v.w || 0;
        const ps = F.shapes.map(q => cbFromV(q, Lc, k, W)).filter(Boolean);   // 길마다 면 색 · 선 색 · 굵기 · 투명도 · 점선 · 선 끝 · 그라데이션 · 그룹
        if (JSON.stringify(ps) === JSON.stringify(v.ps || [])) { if (fine) drawOv(); return; } v.ps = ps; F.sig = JSON.stringify([ps, v.w, sh.ox, sh.oy, sh.sx, sh.sy, sh.r, shpU(), P.W, P.H]); shpRegen(!fine); }   // 이름표 먼저 (다시 그리는 동안 빌린 레이어를 새로 만들지 않게)
    function cbDo(fn, sync) { const F = cbF(); if (!F) return; const K0 = ['cur', 'mode', 'tool', 'sel', 'many', 'pt', 'mpts', 'color', 'vsw', 'op'], sv = {}, o = cbSt(); K0.forEach(k => { sv[k] = P[k]; });
        P.cbL = P.cur; Object.assign(P, { cur: F, mode: 'vec', tool: P.cbT || 'pen', color: o.st.v.col || o.s.sh.c, vsw: (+o.st.v.w || 0) * cbK(o.s.sh), op: 1, sel: F.sel || null, many: F.many || [], pt: F.pt || null, mpts: F.mpts || [], cbSw: 1 });
        try { fn(); } finally { Object.assign(F, { sel: P.sel, many: P.many, pt: P.pt, mpts: P.mpts }); P.cbSw = 0; K0.forEach(k => { P[k] = sv[k]; }); }
        if (sync) cbPut(F, sync === 2); }
    function shpProps() {                                                       // ➡ 오른쪽 = 쌓은 차례 (위에서 아래로 계산 · 누르면 펼쳐져 막대 · 손잡이)
        const K = window.ShapeKit, s = shpCur(), box = $('ppProp'), T = $('ppPropT');
        if (K && !K.onFont) K.onFont = () => { if (P.on && shpCur()) shpRegen(false); renderAll(); };   // 🔤 글꼴을 다 받으면 다시 그려요
        if (!s || !K) { T.innerHTML = '💠 모양'; box.innerHTML = ''; return; }   // 설명서 글은 지웠어요 (도련 12-21)
        const sh = s.sh, num = v => Math.round(v * 100) / 100;
        T.innerHTML = '📚 쌓은 차례';
        box.innerHTML = `<div class="pp-shst">${sh.steps.map((st, i) => { const p = K.P[st.t]; if (!p) return ''; const open = i === P.shpSt, tone = K.CTONE[p.cat];
            return `<div class="pp-shcard${open ? ' on' : ''}${open && stHd() ? ' gui' : ''}${st.on ? '' : ' off'}"><div class="pp-shhd" data-sti="${i}">${shpIc(p.ic, tone)}<span class="nm"><b>${i + 1}. ${esc(K.isNd(st.t) && st.v.nd ? st.v.nd.n : p.n)}</b></span>`
                + `<span class="bt"><button type="button" data-sta="on" data-i="${i}" title="${st.on ? '잠깐 끄기 (이 단계 없이 보기)' : '켜기'}">${st.on ? '👁' : '🙈'}</button><button type="button" data-sta="up" data-i="${i}" title="위로">▲</button><button type="button" data-sta="dn" data-i="${i}" title="아래로">▼</button><button type="button" data-sta="del" data-i="${i}" title="빼기">✕</button></span></div>`
                + (open ? `<div class="pp-shbd">${st.t === 'mix' ? mixUI(st, sh, i) : st.t === 'blend' ? blendUI(st, sh, i) : st.t === 'soft' ? softUI(st, sh, i) : ''}`
                    + (p.cat === '무늬' ? blkUI(st, sh) : '') + (srcList(st) ? `<div class="pp-shsub">${K.P[st.t].cat === '무늬' ? '🔲 어떤 무늬' : '💠 어떤 모양'}</div>${ddBox(i + ':src', `${shpIc(p.ic, tone)}<b>${esc(p.n)}</b>`, `<div class="pp-srcpick">${srcList(st).map(k => `<button type="button" data-srcsw="${k}" data-i="${i}" class="${k === st.t ? 'on' : ''}" title="${esc(K.P[k].n)}">${shpIc(K.P[k].ic, K.CTONE[K.P[k].cat])}<small>${esc(K.P[k].n)}</small></button>`).join('')}</div>`)}` : '')
                    + (st.t === 'dots' ? dtUI(st) : '') + (st.t === 'curve' ? cbUI() : '')   /* 〰 곡선 블록 도구 */
                    + (p.cat === '무늬' ? '' : blkUI(st, sh)) + blkCol(sh) + (p.txt ? `<div class="pp-shsub">🔤 글자</div><textarea class="pp-shtxt" data-shtxt="${i}" rows="${Math.min(5, String(st.v.txt || '').split('\n').length + 1)}" maxlength="80">${esc(st.v.txt || '')}</textarea>` : '')
                    + (p.sel || []).map(([k, n, o]) => `<div class="pp-shsub">${esc(n)}</div><div class="pp-chips pick pp-shsel">${o.map(v => `<button type="button" data-shs="${k}" data-v="${v}" data-i="${i}" class="${st.v[k] === v ? 'on' : ''}">${v}</button>`).join('')}</div>`).join('')
                    + (p.fv ? p.fv(st.v) : p.f).map(f => shpSl(i, shpPosF(f, sh), st.v, st)).join('') + (st.t === 'dots' ? shpSl(i, ['n', '칸 수', 8, 32, 2], st.v) : '') + `</div>` : '') + '</div>'; }).join('')}</div>
            <h4>🌐 모양 전체<button type="button" data-xsel class="pp-xselh${P.xsel ? ' on' : ''}" title="종이 위 틀 : 모서리 = 돌리기 · 변 = 늘이기 · 안 = 옮기기">🕹 틀</button></h4>${shpSl('g', ['sx', '가로 크기', .1, 4, .01], { sx: shpSX(sh) })}${shpSl('g', ['sy', '세로 크기', .1, 4, .01], { sy: shpSY(sh) })}${shpSl('g', ['r', '돌리기', -180, 180, 1, '°'], { r: sh.r || 0 })}${K.anim(sh) ? shpSl('g', ['ts', '⏱ 한 바퀴', .2, ANIM_MAX, .1, '초'], { ts: K.tsOf(sh) }) : ''}
            ${gsPat(sh) ? `<div class="pp-chips"><button type="button" data-shact="tile" title="이음새 없이 반복되는 한 칸을 그림 파일로 (🧩 CSS 배경 · 굿즈)">🧩 한 칸 저장</button></div>
            <label class="pp-allpt"><input type="checkbox" data-shone${sh.one ? ' checked' : ''}> 🔍 한 칸만 보기</label>` : ''}
            `;
    }
    const shpSl = (i, [k, n, mn, mx, sp, suf = ''], v, st) => { const anim = st && !window.ShapeKit.P[st.t].meta && typeof v[k] === 'number', a = anim && st.ak && st.ak[k];   // 🎞 이름을 누르면 커브 창 (예전 모션 커브 창)
        if (a) return `<div class="myrow"><button type="button" class="pp-tcn" data-shtc="${k}" data-i="${i}">${esc(n)}</button><canvas class="pp-mylane" width="560" height="80" data-shtc="${k}" data-i="${i}" title="눌러서 크게 다듬어요"></canvas><button type="button" class="myclr" data-shclr="${k}" data-i="${i}" title="이 줄 비우기">${ERASER}</button></div>`;
        return `<label class="pp-sl pp-shsl">${anim ? `<button type="button" class="pp-tcn" data-shtc="${k}" data-i="${i}" title="눌러서 시간에 따라">${esc(n)}</button>` : esc(n)}<input type="range" data-shk="${k}" data-i="${i}" min="${mn}" max="${mx}" step="${sp}" value="${v[k]}"><b>${Math.round(v[k] * 100) / 100}${suf}</b></label>`; };
    /* 🎞 커브 창 = 예전 모션 커브 창 그대로 (도련 12-18 '사람이 세밀하게 컨트롤하기 쉽게' · 12-26 '예전 커브창이 잘 만든 창이야 · 예전 그대로') : 작은 줄 누르기 → 큰 창 → ✅ 넣기
       줄 = 한 바퀴 48칸 (끝 → 처음 이어져요) · 점 끌기 · ✏️ 손으로 긋기 · 🪄 부드럽게 · 점 추가 · 빼기 · 점 개수 · 위아래만 / 자유롭게 · 늘 같은 줄 = 움직임 없음 · 필터 (타임라인 줄 · 막대 이름) · 💠 모양 막대 같이 */
    const MYN = 48, MYE = { n: 8, xy: false }, mcl = (v, a, b) => Math.max(a, Math.min(b, v));
    const MYV = (A, lo, hi, z, mh = 0) => { const m = Math.min((hi - lo) / 2, Math.max(mh, Math.max((hi - lo) / 40, ...A.map(v => Math.abs(v - z))) * 1.35)); let a = z - m, b = z + m; if (b > hi) { a -= b - hi; b = hi; } if (a < lo) { b += lo - a; a = lo; } return [Math.max(lo, a), Math.min(hi, b)]; };   // 줄에 맞춰 크게 보기 (작은 움직임도 보이게)
    const ERASER = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 21h10 M5.5 15.5l9-9 4 4-9 9H7z M10.5 10.5l4 4"/></svg>';
    function laneDraw(c, a, lo, hi, z, col, now) {                             // 〰 작은 줄 = 미리보기 (줄에 맞춰 크게 · 빨간 선 = 지금)
        const A = a || new Array(MYN).fill(z), [vl, vh] = MYV(A, lo, hi, z), x = c.getContext('2d'), w = c.width, hh = c.height, Y = v => hh - (v - vl) / (vh - vl) * hh;
        x.clearRect(0, 0, w, hh); x.strokeStyle = 'rgba(255,255,255,.12)'; x.lineWidth = 1; x.beginPath(); x.moveTo(0, Y(z)); x.lineTo(w, Y(z)); x.stroke();
        x.fillStyle = col + '33'; x.strokeStyle = col; x.lineWidth = 3; x.beginPath(); x.moveTo(0, Y(z)); A.forEach((v, i) => x.lineTo((i + .5) / MYN * w, Y(v))); x.lineTo(w, Y(A[0])); x.lineTo(w, Y(z)); x.closePath(); x.fill();
        x.beginPath(); A.forEach((v, i) => i ? x.lineTo((i + .5) / MYN * w, Y(v)) : x.moveTo((i + .5) / MYN * w, Y(v))); x.stroke(); x.fillStyle = '#ff5a7a'; x.fillRect(now * w - 1.5, 0, 3, hh); }
    const sfNowOf = s => { const u = s && s.du != null ? s.du : 2; return u > 0 ? Math.min(.9999, sfCur() * 2 / u) : 0; };   // 0초 = 멈춤   // ⏱ 이 부품 시간 안의 지금 (0 ~ 1 · 다 가면 그대로)
    const grdV = (A, p) => { if (p <= A[0][0]) return A[0][1]; for (let j = 1; j < A.length; j++) if (p <= A[j][0]) { const a = A[j - 1], b = A[j], t = (p - a[0]) / ((b[0] - a[0]) || 1e-6); return typeof a[1] === 'string' ? '#' + [16, 8, 0].map(h => Math.round(((parseInt(a[1].slice(1), 16) >> h) & 255) * (1 - t) + ((parseInt(b[1].slice(1), 16) >> h) & 255) * t).toString(16).padStart(2, '0')).join('') : a[1] * (1 - t) + b[1] * t; } return A[A.length - 1][1]; };   // 🎨 막대 p 자리 값 (색 · 진하기)
    const grdBg = s => { const ps = [...new Set(s.gc.map(c => c[0]).concat(s.ga.map(c => c[0]), [0, 1]))].sort((a, b) => a - b); return 'linear-gradient(90deg,' + ps.map(p => { const c = parseInt(grdV(s.gc, p).slice(1), 16); return `rgba(${c >> 16 & 255},${c >> 8 & 255},${c & 255},${(grdV(s.ga, p) / 100).toFixed(3)}) ${(p * 100).toFixed(2)}%`; }).join(',') + '),repeating-conic-gradient(#d9d2d6 0 25%,#fff 0 50%) 0 0/12px 12px'; };
    const grdStops = (s, k) => (k === 'a' ? s.ga : s.gc).map((c, j) => { const on = P.grSel && P.grSel.k === k && P.grSel.j === j, col = k === 'a' ? `hsl(0 0% ${100 - c[1]}%)` : c[1]; return `<i data-gs="${k}:${j}" class="${on ? 'on' : ''}" style="left:${(c[0] * 100).toFixed(2)}%;--c:${col}"></i>`; }).join('');
    function grdHtml(i, s, tm, na) { const g = P.grSel && P.grSel.i === i && P.grSel.k === 'a' && s.ga[P.grSel.j];
        return `<div class="pp-grd" data-sfgr="${i}">${na ? '' : `<div class="pp-grda" title="진하기 칸 · 빈 곳 = 칸 더하기 · 밖으로 끌면 빼기">${grdStops(s, 'a')}</div>`}<div class="pp-grdb" style="background:${grdBg(s)}">${tm ? '<i class="pp-grdph"></i>' : ''}</div><div class="pp-grdc" title="색 칸 · 빈 곳 = 칸 더하기 · 밖으로 끌면 빼기">${grdStops(s, 'c')}</div>${tm || na ? '' : '<div class="pp-grdl"><span>옅은 곳</span><span>진한 곳</span></div>'}</div>`
            + (g ? `<label class="pp-sl">👻 진하기<input type="range" data-sfga="${i}:${P.grSel.j}" min="0" max="100" step="1" value="${g[1]}"><b>${g[1]}</b></label>` : ''); }
    function grdPaint(i) { const st = stkOf(fltL()), s = st && st.L[i], el = document.querySelector(`#ppProp .pp-grd[data-sfgr="${i}"]`); if (!s || !el || !s.gc) return; el.querySelector('.pp-grdb').style.background = grdBg(s); { const a = el.querySelector('.pp-grda'); if (a) a.innerHTML = grdStops(s, 'a'); } el.querySelector('.pp-grdc').innerHTML = grdStops(s, 'c'); }
    function grdDown(e) {                                                       // 🎨 막대 칸 : 빈 곳 = 더하기 · 끌기 = 자리 · 밖으로 = 빼기 · 색 칸 누르기 = 색 고르기
        const el = e.target.closest('.pp-grd'); if (!el) return false; const row = e.target.closest('.pp-grda, .pp-grdc'); if (!row) return true; e.preventDefault();
        const i = +el.dataset.sfgr, k = row.classList.contains('pp-grda') ? 'a' : 'c', key = k === 'a' ? 'ga' : 'gc', st0 = stkOf(fltL()), s0 = st0 && st0.L[i]; if (!s0) return true;
        const B = el.querySelector('.pp-grdb').getBoundingClientRect(), pOf = x => Math.max(0, Math.min(1, (x - B.left) / B.width)), st = e.target.closest('[data-gs]'); P.stkH = 0;
        if (!st) { if (s0[key].length >= 6) { say('칸은 6개까지예요'); return true; } const p = +pOf(e.clientX).toFixed(3); let j = 0; stkEdit(S => { const A = S.L[i][key]; A.push([p, grdV(A, p)]); A.sort((a, b) => a[0] - b[0]); j = A.findIndex(c => c[0] === p); }); P.grSel = { i, k, j }; stkProps(); return true; }
        const j = +st.dataset.gs.split(':')[1], A0 = s0[key], lo = j ? A0[j - 1][0] : 0, hi = j < A0.length - 1 ? A0[j + 1][0] : 1, x0 = e.clientX, y0 = e.clientY; let moved = false, out = false; P.grSel = { i, k, j };
        const mv = ev => { if (Math.abs(ev.clientX - x0) + Math.abs(ev.clientY - y0) > 3) moved = true; if (!moved) return; out = A0.length > 2 && Math.abs(ev.clientY - y0) > 30; st.style.opacity = out ? .3 : '';
            if (!out) { const p = +Math.max(lo, Math.min(hi, pOf(ev.clientX))).toFixed(3); stkEdit(S => { S.L[i][key][j][0] = p; }, true); grdPaint(i); } };
        const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up);
            if (out) { P.grSel = null; stkEdit(S => { S.L[i][key].splice(j, 1); }); return; }
            if (!moved && k === 'c') { const inp = document.createElement('input'); inp.type = 'color'; inp.value = A0[j][1]; inp.style.cssText = 'position:fixed;left:' + x0 + 'px;top:' + y0 + 'px;opacity:0;width:1px;height:1px'; document.body.appendChild(inp); P.stkH = 0;
                inp.oninput = () => { stkEdit(S => { S.L[i].gc[j][1] = inp.value; }, true); grdPaint(i); }; inp.onchange = inp.onblur = () => { inp.remove(); }; inp.click(); return; }
            stkProps(); };
        addEventListener('pointermove', mv); addEventListener('pointerup', up); return true; }
    const sfQ = (s, d, k) => d.ps.find(x => x[0] === k) || null;
    function laneTick() {                                                       // 화면에 보이는 줄 = 장마다 다시 (빨간 선이 움직여요)
        requestAnimationFrame(laneTick); if (!P.on || document.hidden) return; const cs = document.querySelectorAll('#ppProp canvas.pp-mylane'), gs = document.querySelectorAll('#ppProp .pp-grd'); if (!cs.length && !gs.length) return;
        const F = window.StackFx, st = stkOf(fltL()), sc = shpCur(), K = window.ShapeKit;
        gs.forEach(g => { const s = st && st.L[+g.dataset.sfgr], ph = g.querySelector('.pp-grdph'); if (s && ph) ph.style.left = (sfNowOf(s) * 100) + '%'; });   // 🎨 막대 위 지금 자리
        cs.forEach(c => { const d = c.dataset;
            if (d.sftc && st && F) { const [i, k] = d.sftc.split(':'), s = st.L[+i], q = s && sfQ(s, F.dOf(s), k); if (!q) return; const nw = sfNowOf(s);
                if (F.isTrk(q)) { const [lo, hi, z, col] = q[2].tr; laneDraw(c, s.v[k], lo, hi, z, col, nw); } else laneDraw(c, s.at[k] && s.at[k].v, q[3], q[4], s.v[k], '#8fd0ff', nw); }
            if (d.shtc && sc && K) { const stp = sc.sh.steps[+d.i], f = stp && K.fOf(stp).find(q => q[0] === d.shtc); if (!f) return; const F2 = shpPosF(f, sc.sh), ts = K.tsOf(sc.sh) * 1000; laneDraw(c, stp.ak && stp.ak[d.shtc] && stp.ak[d.shtc].v, F2[2], F2[3], stp.v[d.shtc], '#8fd0ff', (performance.now() % ts) / ts); } }); }
    function curveEdit(o) {   // 〰 커브 창 : o = { nm, sub, lo, hi, z, col, dec, vals, set, undo, after, now }
        const { nm, lo, hi, z, col, after } = o, lab = ['처음', '¼', '½', '¾', '끝'];
        let vals = o.vals.slice(), pts = [], hand = false, sel = -1, drag = false, last = null, vlo = lo, vhi = hi, raf = 0;
        const fit = () => { [vlo, vhi] = MYV(vals, lo, hi, z, o.mh || 0); };
        const live = () => { o.set(vals.map(v => +(+v).toFixed(o.dec))); if (after) after(); };
        const toPts = () => { const n = MYE.n; pts = Array.from({ length: n }, (_, i) => { const u = i / n, j = Math.round(u * MYN) % MYN; return { u, v: vals[j] }; }); sel = -1; };   // 지금 줄에서 점을 고르게 (줄은 그대로)
        const fromPts = () => { const Q = pts.slice().sort((a, b) => a.u - b.u), K = Q.length, at = j => { const q = Q[((j % K) + K) % K]; return { u: q.u + Math.floor(j / K), v: q.v }; };   // 점을 지나는 부드러운 줄 (한 바퀴 이어져요)
            const tan = j => { const a = at(j - 1), b = at(j + 1); return (b.v - a.v) / ((b.u - a.u) || 1e-6); };
            vals = Array.from({ length: MYN }, (_, i) => { const u = i / MYN; let j = 0; while (j < K && at(j + 1).u <= u) j++; if (at(j).u > u) j--; const a = at(j), b = at(j + 1), w = (b.u - a.u) || 1e-6, t = (u - a.u) / w, t2 = t * t, t3 = t2 * t;
                return mcl((2 * t3 - 3 * t2 + 1) * a.v + (t3 - 2 * t2 + t) * w * tan(j) + (-2 * t3 + 3 * t2) * b.v + (t3 - t2) * w * tan(j + 1), lo, hi); }); live(); };
        const W = document.createElement('div'); W.className = 'myed-w';
        W.innerHTML = `<div class="myed" role="dialog"><div class="myed-hd"><b>〰 ${esc(nm)}</b><small>${esc(o.sub || `한 바퀴 동안 · ${lo} ~ ${hi}`)}</small><button type="button" class="myed-x" data-q="no">✕</button></div><canvas class="myed-cv" width="1200" height="460"></canvas>
            <div class="myed-tools"><button type="button" class="pill" data-t="hand">✏️ 손으로 긋기</button><button type="button" class="pill" data-t="soft">🪄 부드럽게</button><button type="button" class="pill" data-t="add">＋ 점 추가</button><button type="button" class="pill" data-t="del">－ 점 빼기</button></div>
            <div class="myed-tools"><span class="hint">점 개수</span><input type="number" class="nb" min="3" max="24" step="1" value="${MYE.n}"><span class="hint" style="margin-left:10px">점 움직이기</span><div class="seg"><button type="button" data-xy="0">↕ 위아래만</button><button type="button" data-xy="1">✥ 자유롭게</button></div></div>
            <div class="myed-ft"><div class="myed-out"><span>줄 값</span><code></code></div><button type="button" class="pill" data-q="no">취소</button><button type="button" class="pill on" data-q="ok">✅ 넣기</button></div></div>`;
        const big = W.querySelector('canvas'), cnt = W.querySelector('input.nb'), out = W.querySelector('code');
        const PADY = 30, LX = 90, X = u => LX + u * (big.width - LX - 16), Y = v => PADY + (1 - (v - vlo) / (vhi - vlo)) * (big.height - PADY * 2);
        function paint() { const g = big.getContext('2d'), Wd = big.width, Hd = big.height; g.clearRect(0, 0, Wd, Hd); g.font = '22px Jua, sans-serif'; g.textBaseline = 'middle';
            for (let i = 0; i <= 4; i++) { const v = vlo + (vhi - vlo) * i / 4; g.strokeStyle = Math.abs(v - z) < 1e-9 ? 'rgba(255,255,255,.35)' : 'rgba(255,255,255,.1)'; g.lineWidth = 1; g.beginPath(); g.moveTo(LX, Y(v)); g.lineTo(Wd - 16, Y(v)); g.stroke(); g.fillStyle = 'rgba(255,255,255,.65)'; g.textAlign = 'right'; g.fillText(String(+v.toFixed(o.dec > 1 ? 2 : 1)), LX - 10, Y(v)); }
            g.textAlign = 'center'; lab.forEach((t, i) => { g.strokeStyle = 'rgba(255,255,255,.08)'; g.beginPath(); g.moveTo(X(i / 4), PADY); g.lineTo(X(i / 4), Hd - PADY); g.stroke(); g.fillStyle = 'rgba(255,255,255,.45)'; g.fillText(t, X(i / 4), Hd - 11); });
            g.save(); g.beginPath(); g.rect(LX, PADY - 14, Wd, Hd - PADY * 2 + 28); g.clip();
            g.strokeStyle = col; g.lineWidth = 5; g.lineJoin = 'round'; g.beginPath(); vals.forEach((v, i) => i ? g.lineTo(X((i + .5) / MYN), Y(v)) : g.moveTo(X((i + .5) / MYN), Y(v))); g.stroke();
            if (!hand) pts.forEach((p, i) => { g.fillStyle = i === sel ? '#ff6f9c' : '#fff'; g.strokeStyle = '#ff6f9c'; g.lineWidth = 3; g.beginPath(); g.arc(X(p.u + .5 / MYN), Y(p.v), i === sel ? 13 : 10, 0, Math.PI * 2); g.fill(); g.stroke(); });
            g.restore(); const t = o.now ? o.now() : 0; g.strokeStyle = '#ff5a7a'; g.lineWidth = 2; g.beginPath(); g.moveTo(X(t), PADY); g.lineTo(X(t), Hd - PADY); g.stroke(); }
        function sync() { W.querySelectorAll('[data-t="hand"]').forEach(b => b.classList.toggle('on', hand)); W.querySelectorAll('[data-xy]').forEach(b => b.classList.toggle('on', (b.dataset.xy === '1') === MYE.xy));
            if (document.activeElement !== cnt) cnt.value = MYE.n; out.textContent = vals.map(v => +(+v).toFixed(o.dec)).join(', '); paint(); }
        const evp = e => { const r = big.getBoundingClientRect(); return { u: ((e.clientX - r.left) / r.width * big.width - LX) / (big.width - LX - 16), v: mcl(vlo + (1 - ((e.clientY - r.top) / r.height * big.height - PADY) / (big.height - PADY * 2)) * (vhi - vlo), lo, hi) }; };
        const near = p => { let b = -1, bd = 1e9; const R = big.getBoundingClientRect(); pts.forEach((q, i) => { const dx = (X(q.u + .5 / MYN) - X(p.u)) / big.width * R.width, dy = (Y(q.v) - Y(p.v)) / big.height * R.height, dd = MYE.xy ? Math.hypot(dx, dy) : Math.abs(dx); if (dd < bd) { bd = dd; b = i; } }); return bd < (MYE.xy ? 26 : 9999) ? b : -1; };
        const move = p => { const q = pts[sel]; q.v = p.v; if (MYE.xy) { const S2 = pts.map((x, i) => [x.u, i]).sort((a, b) => a[0] - b[0]), at = S2.findIndex(x => x[1] === sel), K = S2.length, pu = at > 0 ? S2[at - 1][0] : S2[K - 1][0] - 1, nu = at < K - 1 ? S2[at + 1][0] : S2[0][0] + 1;
            q.u = mcl(p.u - .5 / MYN, Math.max(-.5, pu + .01), Math.min(1.5, nu - .01)); q.u = ((q.u % 1) + 1) % 1; } fromPts(); };
        function stroke(p) { const i = mcl(Math.floor(p.u * MYN), 0, MYN - 1), v = p.v; if (last) { const a = Math.min(last[0], i), b = Math.max(last[0], i); for (let j = a; j <= b; j++) vals[j] = a === b ? v : last[1] + (v - last[1]) * (j - last[0]) / (i - last[0]); } else vals[i] = v; last = [i, v]; live(); }
        big.onpointerdown = e => { try { big.setPointerCapture(e.pointerId); } catch (er) { } const p = evp(e); if (hand) { drag = true; last = null; stroke(p); } else { sel = near(p); drag = sel >= 0; if (drag) move(p); } sync(); };
        big.onpointermove = e => { if (!drag || !e.buttons) return; const p = evp(e); if (hand) stroke(p); else move(p); sync(); };
        big.onpointerup = () => { if (drag && hand) toPts(); drag = false; last = null; fit(); sync(); };
        cnt.oninput = () => { const n = mcl(Math.round(+cnt.value || 0), 3, 24); if (n !== MYE.n && +cnt.value >= 3) { MYE.n = n; toPts(); sync(); } }; cnt.onkeydown = e => e.stopPropagation();
        const close = ok => { W.remove(); cancelAnimationFrame(raf); if (ok) { live(); say('〰 줄에 넣었어요', 1200); } else { o.undo(); if (after) after(); } if (o.done) o.done(); };
        W.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
            if (d.q) { close(d.q === 'ok'); return; }
            if (d.xy) { MYE.xy = d.xy === '1'; sync(); return; }
            if (d.t === 'hand') { hand = !hand; if (!hand) toPts(); }
            else if (d.t === 'soft') { const v = vals; vals = v.map((_, i) => (v[(i - 2 + MYN) % MYN] + 2 * v[(i - 1 + MYN) % MYN] + 3 * v[i] + 2 * v[(i + 1) % MYN] + v[(i + 2) % MYN]) / 9); live(); toPts(); }
            else if (d.t === 'add') { MYE.n = Math.min(24, MYE.n + 1); toPts(); } else if (d.t === 'del') { MYE.n = Math.max(3, MYE.n - 1); toPts(); }
            sync(); });
        W.onpointerdown = e => { if (e.target === W) close(false); };
        document.body.appendChild(W); fit(); toPts(); sync(); const tick = () => { paint(); raf = requestAnimationFrame(tick); }; if (o.now) tick(); }
    function shpPosF(f, sh) {                                                  // 📏 자리 막대 = 종이 크기만큼 (도련 12-21 '종이 가운데인데 더 못 내려가') · 그 밖 막대 = 그대로
        if (!sh || !(PART_K.test(f[0]) || f[0] === 'cx' || f[0] === 'cy')) return f; const X = f[0][0] === 'x' || f[0] === 'cx', half = (X ? P.W : P.H) / 2 / shpU() / (X ? shpSX(sh) : shpSY(sh)) + Math.abs(X ? sh.ox || 0 : sh.oy || 0) + 40, m = Math.max(Math.abs(f[2]), Math.abs(f[3]), Math.ceil(half));
        return [f[0], f[1], -m, m].concat(f.slice(4)); }
    function shpFix(st) { const K = window.ShapeKit, p = K.P[st.t], s0 = shpCur(); p.f.map(f => shpPosF(f, s0 && s0.sh)).forEach(([k, , mn, mx, sp]) => { if (typeof st.v[k] !== 'number' || isNaN(st.v[k])) return; st.v[k] = Math.round(Math.max(mn, Math.min(mx, st.v[k])) / sp) * sp; st.v[k] = Math.round(st.v[k] * 1000) / 1000; }); }
    function shpSyncSl(i) { const s = shpCur(); if (!s) return; const st = s.sh.steps[i], K = window.ShapeKit; document.querySelectorAll(`#ppProp input[data-shk][data-i="${i}"]`).forEach(r => { const v = st.v[r.dataset.shk]; if (typeof v !== 'number') return; r.value = v; const f = K.fOf(st).find(q => q[0] === r.dataset.shk), b = r.parentElement.querySelector('b'); if (b) b.textContent = Math.round(v * 100) / 100 + (f && f[5] || ''); }); }
    let shpHist = false;
    function shpProp(e) {
        { const t0 = e.target; if (e.type === 'click' && t0.dataset && t0.dataset.bc) { shpColSet(t0.dataset.bc); return; } if (t0.dataset && t0.dataset.bcx != null && (e.type === 'input' || e.type === 'change')) { shpColSet(t0.value, e.type === 'input'); return; } }   // 🎨 블록 안 색
        if (dtCol(e)) return;   // 🟪 칸 도트 색
        const K = window.ShapeKit, s = shpCur(); if (!s || !K) return; const sh = s.sh, L = P.cur, t = e.target;
        if (t.closest && t.closest('.pp-cbsel')) { cbDo(() => onProp(e), e.type === 'click' ? 2 : 1); if (e.type === 'click') paintProps(); return; }   // ✒️ 고른 선 칸
        if (t.closest && t.closest('.pp-cbopt')) { onOpt(e); if (e.type === 'click' && (t.closest('[data-pm]') || t.matches('[data-allpt], [data-hsep]'))) paintProps(); drawOv(); return; }   // 〰 곡선 블록 = 곡선 도구 칸 그대로 (점 고치기 방법 · 점 모두 보기 · 손잡이 따로 · 단순화 · 범위)
        if (e.type === 'input' && t.dataset && t.dataset.shtxt != null) { const st = sh.steps[+t.dataset.shtxt]; if (!st) return; if (!shpHist) { histVec(L); shpHist = true; } clearTimeout(shpProp.t); shpProp.t = setTimeout(() => { shpHist = false; }, 600); st.v.txt = t.value; shpRegen(true); return; }   // 🔤 글자
        if (e.type === 'input') { const r = t.closest('[data-shk]'); if (!r) return; if (!shpHist) { histVec(L); shpHist = true; } const b = r.parentElement.querySelector('b');
            if (r.dataset.i === 'g') { sh[r.dataset.shk] = +r.value; if (b) b.textContent = (+r.value) + (r.dataset.shk === 'r' ? '°' : r.dataset.shk === 'ts' ? '초' : ''); }
            else { const st = sh.steps[+r.dataset.i]; st.v[r.dataset.shk] = +r.value; if (K.P[st.t].tile) delete st.v.af; else if (sh.steps.some(q => q.v.af)) { tileFit(sh); sh.steps.forEach((q, j) => { if (q.v.af) shpSyncSl(j); }); } if (b) { const f = K.fOf(st).find(q => q[0] === r.dataset.shk); b.textContent = (Math.round(+r.value * 100) / 100) + (f && f[5] || ''); } }
            clearTimeout(shpProp.t); shpProp.t = setTimeout(() => { shpHist = false; }, 600); shpRegen(true); return; }
        if (t.closest('[data-shone]')) { histVec(L); sh.one = t.checked; shpRegen(false); return; }   // 🔍 한 칸만
        { const b = t.closest('[data-pslot], [data-pcadd], [data-pcdel]'); if (b) { if (!sh.cols) sh.cols = [sh.c];   // 🎨 패턴 색 칸
            if (b.dataset.pslot != null) P.patSlot = +b.dataset.pslot; else { histVec(L); if (b.dataset.pcadd) { sh.cols.push(SHP_COLS.find(c => !sh.cols.includes(c)) || '#ffffff'); P.patSlot = sh.cols.length - 1; } else { sh.cols.pop(); P.patSlot = Math.min(P.patSlot || 0, sh.cols.length - 1); } shpRegen(false); }
            paintProps(); return; } }
        { const z = t.closest('[data-sti], [data-sta]'); if (z) P.grEd = false; }
        { const xs = e.type === 'click' && t.closest('[data-xsel]'); if (xs) { xselTog(); return; } }   // 🌐 전체 틀
        { const w = e.type === 'click' && t.closest('[data-dtt]'); if (w) { P.dtT = w.dataset.dtt; P.shpHd = P.shpSt; P.xsel = false; paintProps(); drawOv(); return; } }   // 🟪 찍기 · 지우기
        { const w = e.type === 'click' && t.closest('[data-cbt]'); if (w) { if (P.pen) cbDo(penEnd, 2); P.cbT = w.dataset.cbt; if (P.cbT === 'curve') trNeed().catch(() => {}); paintProps(); paintFloats(); drawOv(); return; } }   // 〰 곡선 블록 도구
        { const w = e.type === 'click' && t.closest('[data-srcsw]'); if (w) { P.dd = null; srcSwap(+w.dataset.i, w.dataset.srcsw); return; } }   // 🧺 블록 안 종류
        { const w = e.type === 'click' && t.closest('[data-mxa], [data-mxb], [data-mxkv], [data-mxc]'); if (w) { const st = sh.steps[P.shpSt]; if (!st || (st.t !== 'mix' && st.t !== 'soft' && st.t !== 'blend')) return; histVec(L); const d = w.dataset, v = st.v;   // 🔗 섞기 · 🫧 말랑 블록 안
            if (d.mxa) { v.a = d.mxa; if (v.b === v.a) v.b = st.t === 'blend' ? '' : 'all'; } else if (d.mxb) v.b = d.mxb; else if (d.mxkv) { const [k, vv] = d.mxkv.split(':'); v.keep = k; v.vis = +vv; } else if (d.mxc != null) v.mc = d.mxc; P.dd = null; shpRegen(false); paintProps(); return; } }
        { const w = e.type === 'click' && t.closest('[data-dd]'); if (w) { P.dd = P.dd === w.dataset.dd ? null : w.dataset.dd; paintProps(); return; } }   // ▾ 펼침 열기 · 닫기
        { const w = e.type === 'click' && t.closest('[data-shtc], [data-shclr]'); if (w) { const i = +w.dataset.i, k = w.dataset.shtc || w.dataset.shclr, st0 = sh.steps[i], f = st0 && K.fOf(st0).find(q => q[0] === k); if (!f) return; const F2 = shpPosF(f, sh);   // 🎞 모양 값 = 커브 창
            const put = v => { const st = shpCur() && shpCur().sh.steps[i]; if (!st) return; const ak = Object.assign({}, st.ak); if (v && v.some(x => x !== v[0])) ak[k] = { v }; else delete ak[k]; if (Object.keys(ak).length) st.ak = ak; else delete st.ak; shpRegen(true); envLoop(); };
            if (w.dataset.shclr) { histVec(L); put(null); paintProps(); return; }
            histVec(L); const old = st0.ak && st0.ak[k] ? st0.ak[k].v.slice() : null, z = st0.v[k];
            curveEdit({ nm: K.P[st0.t].n + ' · ' + f[1], lo: F2[2], hi: F2[3], z, col: '#8fd0ff', dec: 2, vals: old || new Array(MYN).fill(z), set: put, undo: () => put(old), now: () => { const ts = K.tsOf(sh) * 1000; return (performance.now() % ts) / ts; }, done: () => paintProps() }); return; } }
        const a = t.closest('[data-sta], [data-sti], [data-shs], [data-shlc], [data-shgk], [data-shgh], [data-shgp], [data-shgadd], [data-shgdel], [data-shg2], [data-shcol], [data-shact], [data-shdc], [data-shrs], [data-shpart]'); if (!a) return; const i = +(a.dataset.i != null ? a.dataset.i : a.dataset.sti != null ? a.dataset.sti : a.dataset.shdc != null ? a.dataset.shdc : a.dataset.shrs);
        if (a.dataset.sta) { e.stopPropagation(); histVec(L); const S = sh.steps, k = a.dataset.sta;
            if (k === 'on') S[i].on = !S[i].on; else if (k === 'del') { S.splice(i, 1); P.shpSt = Math.min(P.shpSt, S.length - 1); if (!S.length) { shpDel(); return; } } else if (k === 'up' && i > 0) { [S[i], S[i - 1]] = [S[i - 1], S[i]]; P.shpSt = i - 1; } else if (k === 'dn' && i < S.length - 1) { [S[i], S[i + 1]] = [S[i + 1], S[i]]; P.shpSt = i + 1; }
            K.fixModes(S); shpRegen(false); paintProps(); paintTools(); return; }
        if (a.dataset.sti != null) { if (P.pen && cbSt()) cbDo(penEnd, 2); P.cbF = null; if (P.shpSt === i && P.shpHd !== i) P.shpHd = i; else { P.shpSt = P.shpSt === i ? -1 : i; P.shpHd = P.shpSt; } if (P.shpHd >= 0) P.xsel = false; paintTools(); paintProps(); drawOv(); return; }   // 단계 카드 톡 = 그 단계 손잡이만 (고른 카드 = 테두리 · 도련 12-20)
        if (a.dataset.shs) { histVec(L); sh.steps[i].v[a.dataset.shs] = a.dataset.v; shpRegen(false); paintProps(); return; }
        if (a.dataset.shgk) { const G = sh.steps.find(q => q.t === 'kgrad'); if (!G) return; histVec(L); G.v.g = shpGrNew(shpCur(), a.dataset.shgk); P.grEd = true; P.grPt = 0; shpRegen(false); paintProps(); return; }   // 🌈 종류 = 그라데이션 블록 안   // 🌈 종류 (12-20)
        if (a.dataset.shgh != null) { P.grEd = !P.grEd; paintProps(); drawOv(); return; }
        if (a.dataset.shgp != null) { P.grPt = +a.dataset.shgp; paintProps(); drawOv(); return; }
        if (a.dataset.shgadd != null && sh.gr) { histVec(L); const b = shpBoxD(shpCur()); sh.gr.pts.push({ p: [Math.round(b.cx), Math.round(b.cy)], c: SHP_COLS.find(c => !sh.gr.pts.some(o => o.c === c)) || '#ffffff' }); P.grPt = sh.gr.pts.length - 1; P.grEd = true; shpRegen(false); paintProps(); return; }
        if (a.dataset.shgdel != null && sh.gr) { histVec(L); sh.gr.pts.splice(Math.min(P.grPt || 0, sh.gr.pts.length - 1), 1); P.grPt = 0; shpRegen(false); paintProps(); return; }
        if (a.dataset.shact === 'tile') { patTileSave(s); return; }
    }
    function shpDel() { const s = shpCur(); if (!s) return; histVec(P.cur); P.cur.shapes.splice(P.cur.shapes.indexOf(s), 1); P.sel = null; P.cur.dirtyV = true; P.dirty = true; renderAll(); paintProps(); paintTools(); drawOv(); }
    /* 🕹 손잡이 (모션 알갱이처럼 종이에서 끌어요) : 펼친 단계 점 + 모양 전체 (↘ 크기 · ⟳ 돌리기) · 자리 = 종이 px */
    const SHP_HC = { y: '#ffd23f', g: '#5fcfa8', b: '#6fb8f2', p: '#ff8fb8' };
    function shpHandles() {
        const K = window.ShapeKit, s = shpCur(); if (!s || !K) return []; const sh = s.sh, out = [], i = P.shpSt, st = sh.steps[i], p = st && K.P[st.t];
        if (P.grEd && sh.gr) return shpGrHandles(sh);   // 🌈 손잡이 보기 = 그라데이션 손잡이만
        if (sh.sd > 0 && !P.xsel && !sh.cols) { const d = shpSdGeo(s); out.push({ k: 'sd', id: 'sd', p: [d.C[0] + Math.cos(d.a) * (d.R0 + d.L), d.C[1] + Math.sin(d.a) * (d.R0 + d.L)], o: d.C, c: shpDark(sh.c), lab: '그림자' }); }   // 🌑 그림자 점 = 끌면 방향 · 거리 (그림자를 켜면 · 틀을 켜면 숨겨요 · 도련 12-21 시안)
        if (!stHd()) return out;   // 💠 단계 손잡이 = 단계 카드를 눌러 고를 때만 (처음엔 안 보여요 · 도련 12-20)
        const map = q => shpToPx(sh, K.fwd(sh.steps, i, q));
        if (p && st.on && p.hd) { const Bz = shpBz(s, i), A = p.hd(st.v, Bz);   // 묶음 단추 없이 점은 다 (도련 12-21 · 겹치지 않게 배치)
            A.forEach(h => { const tr = h.tr || hPaths(p, st.v, Bz, h); out.push({ k: 'st', i, h, p: map(h.p), o: h.o && map(h.o), c: SHP_HC[h.c] || SHP_HC.p, lab: h.lab, val: h.val, tr: tr && tr.length ? tr.map(L => L.map(map)) : null }); }); }
        return out;
    }
    function shpB(s, i) {                                                        // 🕹 이 단계 좌표로 잰 모양 상자 (손잡이를 모양 위에 · B.pre = 이 단계 앞)
        const K = window.ShapeKit, sh = s && s.sh; if (!K || !sh) return null; let b = null; try { b = bbox(s); } catch (e) { b = null; } if (!b || !isFinite(b.x) || !isFinite(b.w)) return null;
        const C = [[b.x, b.y], [b.x + b.w, b.y], [b.x, b.y + b.h], [b.x + b.w, b.y + b.h], [b.x + b.w / 2, b.y], [b.x + b.w, b.y + b.h / 2], [b.x + b.w / 2, b.y + b.h], [b.x, b.y + b.h / 2]].map(q => K.back(sh.steps, i, shpFromPx(sh, q)));
        const box = Q => { const xs = Q.map(q => q[0]), ys = Q.map(q => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys); return { x0, x1, y0, y1, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 }; };
        const B = box(C), st = sh.steps[i], p = st && K.P[st.t]; if (p && p.bw && st.on) { try { B.pre = box(C.map(p.bw(st.v))); } catch (e) { /* 그대로 */ } } if (st) B.v0 = JSON.parse(JSON.stringify(st.v)); return B; }
    function shpBz(s, i) { const d = P.drag, z = d && d.bz; if (z && z.sh === s.sh && z.i === i) return z.B; return shpB(s, i); }   // 끄는 동안 = 잡을 때 잰 상자 그대로 (점이 들쑥날쑥하지 않게 · 도련 12-20)
    function hPaths(p, v, B, h, full) { const o = []; (h.k || []).forEach(key => { const f = (p.f || []).find(q => q[0] === key); if (!f) return; let L = []; const seg = [];   // 🕹 점이 다니는 길 = 값을 바꿔 보며 점 자리를 이어요 (점선 · 지금 값 둘레만 · 짧으면 끝까지)
            const sp = (f[3] - f[2]) * (f[5] === '°' ? .5 : .3), lo = full ? f[2] : Math.max(f[2], v[key] - sp), hi = full ? f[3] : Math.min(f[3], v[key] + sp);
            for (let j = 0; j <= 24; j++) { const t = JSON.parse(JSON.stringify(v)); t[key] = lo + (hi - lo) * j / 24; let H = null; try { H = p.hd(t, B).find(q => q.id === h.id); } catch (e) { H = null; } if (H && H.p && isFinite(H.p[0]) && isFinite(H.p[1])) L.push(H.p); }
            const st = []; for (let j = 1; j < L.length; j++) st.push(Math.hypot(L[j][0] - L[j - 1][0], L[j][1] - L[j - 1][1])); const md = st.slice().sort((a, b) => a - b)[st.length >> 1] || 0; let cur = L.length ? [L[0]] : [];
            for (let j = 1; j < L.length; j++) { if (st[j - 1] > md * 4 + 2) { if (cur.length > 1) seg.push(cur); cur = []; } cur.push(L[j]); } if (cur.length > 1) seg.push(cur);
            seg.forEach(S => { const T = S.reduce((a, q, j) => j ? a + Math.hypot(q[0] - S[j - 1][0], q[1] - S[j - 1][1]) : 0, 0); if (T > 6) o.push(S); }); });
        return o.length || full ? o : hPaths(p, v, B, h, true); }
    const ovK = () => 1 / Math.max(.05, scale());
    function shpSdGeo(s) { const sh = s.sh, u = shpU(), b = grBox((s.items || [s]).filter(q => !q.fx)), C = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]; return { C, R0: Math.max(b[2] - b[0], b[3] - b[1]) / 2 + 18, L: (sh.sd || 0) * u * 2.5, a: (sh.sa == null ? 45 : sh.sa) * Math.PI / 180, u }; }
    function shpHit(p) { const k = ovK(); let best = null, bd = 16 * k; shpHandles().forEach(h => { const d = Math.hypot(h.p[0] - p.x, h.p[1] - p.y); if (d < bd) { bd = d; best = h; } }); return best; }
    /* ✋ 선택 = 도안앱 공용 (도련 12-20 '고른 메뉴만 테두리 · GUI 메뉴를 고르면 그 GUI 만 · 관련 있는 것끼리 묶기 · 카테고리로 생각하지 말기')
       그림 ✋ 선택 (레이어 그림 전체를 떼어 틀) · ➰ 올가미 · 곡선 ↖ 선택 · 모양 · 패턴 · CSS · SVG = 도구 칸 맨 위 ✋ 선택 · 고르기 전엔 조절 틀이 안 보여요
       💠 단계 손잡이 = 단계 카드를 눌러 고를 때만 (P.shpHd) · 따라 보기 중엔 늘 보여요 */
    const tourOn = () => !!(window.padTour && padTour.state.on);
    const selOn = () => tourOn() || (P.mode === 'px' ? P.tool === 'lasso' || P.tool === 'move' : P.mode === 'vec' ? P.tool === 'select' : P.mode === 'css' || P.mode === 'svg' ? true : !!P.xsel);   // CSS · SVG = 상자 · 고른 모양에 틀 (✋ 선택 칸은 뺐어요 · 12-21)
    const stHd = () => tourOn() || (P.shpHd != null && P.shpHd === P.shpSt && P.shpSt >= 0);
    function xselTog(on) { P.xsel = on == null ? !P.xsel : !!on; if (P.xsel) { P.shpHd = -1; P.grEd = false; } say(P.xsel ? '✋ 선택 · 모서리 = 돌리기 · 변 = 늘이기 · 안 = 옮기기' : '✋ 선택 껐어요', 1500); paintTools(); paintProps(); drawOv(); }
    function lbDraw(x, t, tx, ty, w, k) { x.save(); x.shadowColor = 'rgba(120,60,90,.22)'; x.shadowBlur = 4 * k; x.shadowOffsetY = 1 * k; x.fillStyle = '#fff'; const h = 18 * k, r = 6 * k, X = tx - 5 * k, Y = ty - h / 2, W = w + 10 * k;   // 🏷 이름표 = 흰 알약 + 진한 글씨 (또렷하게 · 12-21)
        x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + W, Y, X + W, Y + h, r); x.arcTo(X + W, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + W, Y, r); x.closePath(); x.fill(); x.restore(); x.fillStyle = '#3d1f30'; x.textBaseline = 'middle'; x.fillText(t, tx, ty); }
    function shpDown(p) {                                                       // ✋ 종이 = 손잡이 끌기 · 모양 고르기 · 끌어 옮기기
        const H = shpCur() && !P.cur.lock ? shpHit(p) : null;
        if (H) { if (P.rTab === 'ly') { P.rTab = 'bk'; paintProps(); } histVec(P.cur); P.drag = { shp: 1, h: H, p0: p, last: p, moved: false, bz: H.k === 'st' ? { sh: shpCur().sh, i: H.i, B: shpB(shpCur(), H.i) } : null }; if (H.k === 'gr' && H.id[0] === 'p') { P.grPt = +H.id.slice(1); paintProps(); } drawOv(); return; }
        if (dtDown(p)) return;   // 🟪 칸 도트 = 모눈 안을 찍어요
        if (shpCur() && !P.cur.lock && xfDown(p)) return;   // 🕹 모양 전체 틀 (모서리 = 돌리기 · 변 = 크기 · 🔗)
        const L = P.cur && P.cur.type === 'vec' ? P.cur : null, s = L && L.vis ? [...L.shapes].reverse().find(q => q.sh && hitShape(q, p)) : null;
        if (s && s === P.sel && P.xsel && !L.lock) { histVec(L); P.drag = { shp: 1, whole: 1, p0: p, last: p, moved: false, ox0: s.sh.ox, oy0: s.sh.oy, ex: 0, ey: 0 }; drawOv(); return; }   // 🕹 틀을 켠 채 모양 안 = 모양 전체 옮기기
        const pi = s ? shpPartAt(s, p) : -1;   // 🧩 누른 자리의 놓기 부품 = 그 단계 GUI · 끌면 그 부품만 (도련 12-21 '같은 모양 안에서 메뉴처럼 각자')
        if (s && pi >= 0) { if (s !== P.sel) { P.sel = s; paintTools(); } P.xsel = false; P.shpSt = pi; P.shpHd = pi; P.rTab = 'bk'; paintProps();   // 종이에서 고르면 = 만들기 탭 (💠 모양 · 🔲 패턴 옵션 · 도련 12-24)
            if (!L.lock) { const K = window.ShapeKit; histVec(L); P.drag = { shp: 1, part: pi, q0: K.back(s.sh.steps, pi, shpFromPx(s.sh, [p.x, p.y])), v0: JSON.parse(JSON.stringify(s.sh.steps[pi].v)), p0: p, last: p, moved: false }; }
            drawOv(); return; }
        if (s) P.rTab = 'bk';   // 종이에서 고르면 = 만들기 탭
        if (s !== P.sel) { P.sel = s || null; P.shpSt = s ? s.sh.steps.length - 1 : -1; P.shpHd = P.shpSt; P.xsel = false; paintProps(); paintTools(); }   // 👆 모양을 누르면 = 그 모양 GUI 바로 (도련 12-21 '모양을 터치하면 그 UI')
        else if (s) { if (P.shpSt < 0) P.shpSt = s.sh.steps.length - 1; P.shpHd = P.shpSt; paintProps(); }
        if (s && !L.lock) { histVec(L); P.drag = { shp: 1, whole: 1, p0: p, last: p, moved: false, ox0: s.sh.ox, oy0: s.sh.oy, ex: 0, ey: 0 }; }
        drawOv();
    }
    function shpPartAt(s, p) {                                                 // 🧩 이 자리에 있는 놓기 부품 번호 (그 부품만 켜고 계산 · 위에 쌓인 것부터 · 없으면 -1)
        const K = window.ShapeKit, sh = s.sh; if (!K) return -1; const q = shpFromPx(sh, [p.x, p.y]), tol = 3 / Math.max(.05, shpU() * scale()); let near = -1, nd = 6 / Math.max(.05, shpU() * scale());
        for (let i = sh.steps.length - 1; i >= 0; i--) { const st = sh.steps[i], pp = K.P[st.t]; if (!st.on || !pp || !pp.prim) continue;
            const F = K.compile(sh.steps.map((t, j) => j !== i && K.P[t.t] && K.P[t.t].prim ? Object.assign({}, t, { on: false }) : t), { one: sh.one }); if (!F) continue; const d = F(q[0], q[1]);
            if (d <= tol) return i; if (d < nd) { nd = d; near = i; } }
        return near; }
    const PART_K = /^[xy][0-3]?$/;
    function patTileSave(s) {                                                  // 🧩 패턴 한 칸 = 이음새 없이 반복되는 그림 (네모 · 육각 · 삼각 · 마름모 · 벽지 · 칸마다 같은 것만 · 도련 12-21 시안)
        const K = window.ShapeKit, sh = s.sh, L = P.cur, T = sh.steps.find(t => t.on && K.P[t.t] && (K.P[t.t].tile || t.t === 'wallpaper') && t.t !== 'tring');
        if (!T) { say(sh.steps.some(t => t.on && ['tring', 'poisson', 'gridRep'].includes(t.t)) ? '🧩 동그랗게 · 고르게 뿌리기 · 몇 개만 은 되풀이 칸이 없어 한 칸이 없어요' : '🧩 칸 부품 (네모 · 육각 · 삼각 · 마름모 · 벽지) 이 있어야 한 칸이 생겨요', 2400); return; }
        if (sh.steps.some(t => t.on && K.P[t.t] && (K.P[t.t].cat === '다르게' || (t.t === 'calt' && ['무작위', '방향 띠', '동심원'].includes(t.v.k)) || (K.P[t.t].cat === '무늬' && K.P[t.t].prim)))) { say('🧩 칸마다 달라지는 부품 (다르게 · 무작위 색 · 무늬 원리) 이 있으면 이음새가 생겨요', 2600); return; }
        if (sh.r) { say('🧩 돌린 모양은 한 칸으로 못 잘라요 (돌리기 0°)', 2200); return; }
        const u = shpU(), v = T.v, R3 = Math.sqrt(3); let pw, ph;
        if (T.t === 'tsq') { const sk = v.sk || 0, nY = !sk ? 1 : Math.abs(1 / sk - Math.round(1 / sk)) < .01 ? Math.round(1 / sk) : 0; if (!nY) { say('🧩 줄마다 밀기는 0 · 0.5 · 0.25 … 일 때만 한 칸이 돼요', 2400); return; }
            const fit = (g, span) => v.fit === '종이에 딱 맞게' ? span / Math.max(1, Math.round(span / g)) : g; pw = fit(v.dx, P.W / u / shpSX(sh)); ph = fit(v.dy, P.H / u / shpSY(sh)) * nY; }
        else if (T.t === 'thex' || T.t === 'ttri') { pw = v.a; ph = v.a * R3; }
        else if (T.t === 'tdia') { pw = v.w; ph = v.h; }
        else { if (/^p(3|6)/.test(v.g)) { pw = v.a; ph = v.a * R3; } else { pw = ph = v.a; } pw *= 2; ph *= 2; }
        const rep = (v.alt && v.alt !== '그대로' ? 2 : 1) * (sh.steps.some(t => t.on && t.t === 'calt') ? (sh.cols || [1]).length : 1), w = pw * u * shpSX(sh) * rep, h = ph * u * shpSY(sh) * rep;
        if (w > P.W || h > P.H || w < 2 || h < 2) { say('🧩 한 칸이 종이보다 커요 · 칸을 줄여 보세요', 2000); return; }
        const x0 = (P.W - w) / 2, y0 = (P.H - h) / 2, img = layerImg(L), c = mkCv(Math.round(w), Math.round(h)); c.getContext('2d').drawImage(img, x0, y0, w, h, 0, 0, c.width, c.height);   // 되풀이 한 벌 크기면 어디를 잘라도 이음새 없이 이어져요
        c.toBlob(b => { if (!b) return; const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = (L.name || '모양') + ' 한 칸.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); say(`🧩 한 칸 저장 (${c.width} × ${c.height})`, 1800); }, 'image/png'); }
    function shpSnap(s, i) {                                                   // 🧲 자석 = 부품 가운데가 종이 가운데 · 다른 부품 가운데에 가까우면 톡 (도련 12-21 시안)
        P.snapG = null; const K = window.ShapeKit, sh = s.sh, st = sh.steps[i]; if (typeof st.v.x !== 'number' || typeof st.v.y !== 'number') return;
        const C = j => { const v = sh.steps[j].v; return shpToPx(sh, K.fwd(sh.steps, j, [v.x, v.y])); }, c = C(i), tol = 7 / Math.max(.05, scale()), TX = [P.W / 2, ...(P.gdOn ? gdOk().x : [])], TY = [P.H / 2, ...(P.gdOn ? gdOk().y : [])];
        sh.steps.forEach((t, j) => { if (j !== i && t.on && K.P[t.t] && K.P[t.t].prim && typeof t.v.x === 'number' && typeof t.v.y === 'number') { const q = C(j); TX.push(q[0]); TY.push(q[1]); } });
        const bx = TX.reduce((b, t) => Math.abs(t - c[0]) < Math.abs(b - c[0]) ? t : b, 1e9), by = TY.reduce((b, t) => Math.abs(t - c[1]) < Math.abs(b - c[1]) ? t : b, 1e9), G = {};
        const mv = (px, py) => { const a = K.back(sh.steps, i, shpFromPx(sh, c)), b = K.back(sh.steps, i, shpFromPx(sh, [px, py])); return [b[0] - a[0], b[1] - a[1]]; };
        if (Math.abs(bx - c[0]) < tol) { const [ux, uy] = mv(bx, c[1]); Object.keys(st.v).forEach(k => { if (PART_K.test(k) && typeof st.v[k] === 'number') st.v[k] = Math.round((st.v[k] + (k[0] === 'x' ? ux : uy)) * 10) / 10; }); G.x = bx; }
        if (Math.abs(by - c[1]) < tol) { const c2 = C(i), [ux, uy] = mv(c2[0], by); Object.keys(st.v).forEach(k => { if (PART_K.test(k) && typeof st.v[k] === 'number') st.v[k] = Math.round((st.v[k] + (k[0] === 'x' ? ux : uy)) * 10) / 10; }); G.y = by; }
        if (G.x != null || G.y != null) P.snapG = G; }   // 🧩 부품 자리 키 (x · y · 베지어 x0 ~ y3)
    function shpMove(p) { const d = P.drag, s = shpCur(); if (!s) return; d.moved = true;
        if (d.part != null) { const K = window.ShapeKit, st = s.sh.steps[d.part], q = K.back(s.sh.steps, d.part, shpFromPx(s.sh, [p.x, p.y])), dx = q[0] - d.q0[0], dy = q[1] - d.q0[1];
            Object.keys(d.v0).forEach(k => { if (PART_K.test(k) && typeof d.v0[k] === 'number') st.v[k] = Math.round((d.v0[k] + (k[0] === 'x' ? dx : dy)) * 10) / 10; }); shpSnap(s, d.part); shpFix(st); shpSyncSl(d.part); d.last = p; shpRegen(true); return; }
        if (d.h) { const K = window.ShapeKit, sh = s.sh, H = d.h;
            if (H.k === 'st') { const st = sh.steps[H.i], q = K.back(sh.steps, H.i, shpFromPx(sh, [p.x, p.y])); H.h.set(st.v, q); shpFix(st); shpSyncSl(H.i); if (K.P[st.t].tile) delete st.v.af; else if (sh.steps.some(q2 => q2.v.af)) tileFit(sh); }
            if (H.k === 'gr' && sh.gr) { shpGrSet(sh, H.id, shpFromPx(sh, [p.x, p.y])); }
            if (H.k === 'sd') { const g = d.sdg || (d.sdg = shpSdGeo(s)), vx = p.x - g.C[0], vy = p.y - g.C[1]; const Sd = sh.steps.find(q => q.t === 'kshadow'); if (Sd) { Sd.v.a = (Math.round(Math.atan2(vy, vx) * 180 / Math.PI / 5) * 5 + 360) % 360; Sd.v.d = Math.max(0, Math.min(30, Math.round((Math.hypot(vx, vy) - g.R0) / (g.u * 2.5)))); lookSync(sh); const j = sh.steps.indexOf(Sd); if (j === P.shpSt) shpSyncSl(j); } }   // 🌑 그림자 점 = 그림자 블록 값
            d.last = p; shpRegen(true); return; }
        let ex = p.x - d.p0.x, ey = p.y - d.p0.y; { P.snapG = null; const box = q => { const b = grBox((q.items || [q]).filter(z => !z.fx)); return [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]; }; if (!d.c0) d.c0 = box(s); const c = [d.c0[0] + ex, d.c0[1] + ey], tol = 7 / Math.max(.05, scale()), TX = [P.W / 2, ...(P.gdOn ? gdOk().x : [])], TY = [P.H / 2, ...(P.gdOn ? gdOk().y : [])];   // 🧲 모양 전체 = 종이 가운데 · 다른 모양 가운데에 톡
            P.cur.shapes.forEach(q => { if (q !== s && q.sh) { const m = box(q); TX.push(m[0]); TY.push(m[1]); } }); const bx = TX.reduce((b, t) => Math.abs(t - c[0]) < Math.abs(b - c[0]) ? t : b, 1e9), by = TY.reduce((b, t) => Math.abs(t - c[1]) < Math.abs(b - c[1]) ? t : b, 1e9), G = {};
            if (Math.abs(bx - c[0]) < tol) { ex += bx - c[0]; G.x = bx; } if (Math.abs(by - c[1]) < tol) { ey += by - c[1]; G.y = by; } if (G.x != null || G.y != null) P.snapG = G; }
        moveShape(s, ex - (d.ex || 0), ey - (d.ey || 0)); d.ex = ex; d.ey = ey; d.last = p; const u = shpU(); s.sh.ox = d.ox0 + ex / u; s.sh.oy = d.oy0 + ey / u; P.cur.dirtyV = true; renderAll(); drawOv(); }   // 🔗 모양 · GUI = 같은 자리 (끄는 동안에도 손잡이가 같이 · 도련 12-21)
    function shpUp() { const d = P.drag, s = shpCur(); P.drag = null; P.snapG = null; if (!s || !d.moved) return; if (d.h || d.part != null) { shpRegen(false); paintProps(); return; } s.sh.ox = Math.round(s.sh.ox * 10) / 10; s.sh.oy = Math.round(s.sh.oy * 10) / 10; shpRegen(false); paintProps(); }
    function shpOv(x, k) {                                                      // 🕹 손잡이 · 안내선 그리기
        const K = window.ShapeKit, s = shpCur(); if (!s || !K) return; if (s.items && !s.items.length && !s.pts) return; const sh = s.sh;
        if (P.snapG && P.drag && (P.drag.part != null || P.drag.whole)) { x.save(); x.strokeStyle = '#ff6fa5'; x.lineWidth = 1.5 * k; x.setLineDash([5 * k, 4 * k]); if (P.snapG.x != null) { x.beginPath(); x.moveTo(P.snapG.x, 0); x.lineTo(P.snapG.x, P.H); x.stroke(); } if (P.snapG.y != null) { x.beginPath(); x.moveTo(0, P.snapG.y); x.lineTo(P.W, P.snapG.y); x.stroke(); } x.restore(); }   // 🧲 자석 선
        if (window.XForm && !P.cur.lock && selOn()) { const F = shpFrame(s); if (F) XForm.draw(x, F, k); }   // 🕹 모양 전체 틀
        dtGrid(x, k); x.save();
        const st = sh.steps[P.shpSt], p = st && K.P[st.t];
        if (p && st.on && p.gd && stHd()) { x.strokeStyle = 'rgba(155,124,242,.55)'; x.lineWidth = 1.3 * k; x.setLineDash([4 * k, 4 * k]); p.gd(st.v).forEach(G => { if (!G || G.length < 2) return; x.beginPath(); G.forEach((q, n) => { const w = shpToPx(sh, K.fwd(sh.steps, P.shpSt, q)); n ? x.lineTo(w[0], w[1]) : x.moveTo(w[0], w[1]); }); x.stroke(); }); }
        if (P.grEd && sh.gr) { const g = sh.gr, X = q => shpToPx(sh, q), uu = shpU() * (shpSX(sh) + shpSY(sh)) / 2; x.lineWidth = 1.4 * k; x.strokeStyle = '#5b8def';   // 🌈 손잡이 선 · 원
            if (g.k === 'lin') { const A = X(g.a), B = X(g.b); x.strokeStyle = '#fff'; x.lineWidth = 4 * k; x.beginPath(); x.moveTo(...A); x.lineTo(...B); x.stroke(); x.strokeStyle = '#8a4b66'; x.lineWidth = 1.5 * k; x.stroke(); }
            if (g.k === 'rad') { const C = X(g.c), F = X(g.f); x.beginPath(); x.arc(C[0], C[1], g.r * uu, 0, 7); x.stroke(); x.setLineDash([4 * k, 3 * k]); x.beginPath(); x.arc(F[0], F[1], Math.max(2 * k, g.fr * uu), 0, 7); x.stroke(); x.setLineDash([]); } }
        const Hs = shpHandles(); x.setLineDash([4 * k, 4 * k]); x.lineWidth = 1.5 * k;
        Hs.forEach(h => { if (!h.tr) return; x.save(); x.globalAlpha = .55; x.strokeStyle = h.c; x.lineWidth = 2 * k; x.setLineDash([3 * k, 5 * k]); h.tr.forEach((L, n) => { if (n) x.setLineDash([]); x.beginPath(); L.forEach((q, j) => j ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.stroke(); }); x.restore(); });   // 🕹 점이 다니는 길 (고리 · 눈금 · 점선 길)
        Hs.forEach(h => { if (!h.o) return; x.strokeStyle = h.c; x.beginPath(); x.moveTo(h.o[0], h.o[1]); x.lineTo(h.p[0], h.p[1]); x.stroke(); });
        x.setLineDash([]); x.font = `700 ${12 * k}px 'Pretendard', 'Apple SD Gothic Neo', 'Malgun Gothic', 'Noto Sans KR', sans-serif`; x.textBaseline = 'middle';   // 또렷한 글꼴 (도련 12-21 '글씨가 잘 안 보여')
        const LB = [];
        Hs.forEach(h => { const dr = P.drag && P.drag.h && P.drag.h.lab === h.lab && P.drag.h.k === h.k, r = (h.k === 'st' ? 7 : 6) * k * (dr ? 1.3 : 1);
            x.fillStyle = h.c; x.strokeStyle = '#fff'; x.lineWidth = 2.4 * k; x.beginPath(); if (h.k === 'gs' || h.sq) x.rect(h.p[0] - r, h.p[1] - r, r * 2, r * 2); else x.arc(h.p[0], h.p[1], r, 0, Math.PI * 2); x.fill(); x.stroke();
            if (h.lab) { const t = h.lab + (dr && h.val ? ' ' + h.val : ''),   /* 값은 끄는 동안만 (글자끼리 덜 겹치게 · 12-21) */ tx = h.p[0] + r + 4 * k, w = x.measureText(t).width; let ty = h.p[1]; for (let n = 0; n < 8 && LB.some(b => tx < b[0] + b[2] && b[0] < tx + w && Math.abs(ty - b[1]) < 15 * k); n++) ty += 15 * k; LB.push([tx, ty, w]);   // 이름표끼리 겹치면 아래로
                lbDraw(x, t, tx, ty, w, k); } });
        x.restore();
    }
    /* 💡 예시 보기가 쓰는 손잡이 자리 (js/padtour.js · 종이 비율 0 ~ 1) : id = 펼친 단계 손잡이 · vals = 이 값이면 어디 (끌 곳) */
    function shpFrame(s) {                                                      // 🕹 모양 전체 틀 = 모양 제 돌기 축으로 잰 상자
        const sh = s.sh, O = shpToPx(sh, [0, 0]), a = -(sh.r || 0) * Math.PI / 180, c = Math.cos(a), n = Math.sin(a); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
        (function walk(q) { if (q.bl) return; (q.pts || []).forEach(p => { const dx = p.x - O[0], dy = p.y - O[1], X = dx * c - dy * n, Y = dx * n + dy * c; if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y; }); (q.items || []).forEach(walk); })(s);
        if (x0 > x1) return null; const lc = [(x0 + x1) / 2, (y0 + y1) / 2], r = (sh.r || 0) * Math.PI / 180, wc = [O[0] + lc[0] * Math.cos(r) - lc[1] * Math.sin(r), O[1] + lc[0] * Math.sin(r) + lc[1] * Math.cos(r)];
        return { cx: wc[0], cy: wc[1], w: x1 - x0, h: y1 - y0, r: sh.r || 0, _o: O, _c: lc };
    }
    window.ppShpTour = { at(q) { const s = shpCur(); if (!s) return [.5, .5]; const w = shpToPx(s.sh, q); return [w[0] / P.W, w[1] / P.H]; }, gh(id) { const s = shpCur(); if (!s) return [.5, .5]; const h = shpGrHandles(s.sh).find(q => q.id === id); return h ? [h.p[0] / P.W, h.p[1] / P.H] : [.5, .5]; }, h(id, vals) { const K = window.ShapeKit, s = shpCur(); if (!s || !K) return [.5, .5]; const sh = s.sh, i = P.shpSt, st = sh.steps[i]; if (!st) return [.5, .5]; const v = Object.assign(JSON.parse(JSON.stringify(st.v)), vals || {}), h = (K.P[st.t].hd ? K.P[st.t].hd(v, shpBz(s, i)) : []).find(q => q.id === id); if (!h) return [.5, .5]; const w = shpToPx(sh, K.fwd(sh.steps, i, h.p)); return [w[0] / P.W, w[1] / P.H]; },
        get st() { const s = shpCur(); return s ? { i: P.shpSt, steps: s.sh.steps } : null; } };
    function simpHit(p) {                                                       // 🖌 단순화 브러시에 닿은 점
        const L = P.cur, d = P.drag, r = d.r; L.shapes.forEach(s => { if (s.k !== 'path') return; s.pts.forEach((a, i) => { if (Math.hypot(a.x - p.x, a.y - p.y) <= r) { if (!d.hit.has(s)) d.hit.set(s, new Set()); d.hit.get(s).add(i); } }); });
    }
    async function simpApply(d) {                                               // 🖌 문지른 곳의 이어진 점 3개 이상 = 더 적은 점으로 다시 맞춰요 (js/trace1.js fit) · 끝 점은 그대로
        if (!d.hit.size) { renderAll(); return; }
        const L = P.cur, cb = !!P.cbSw;   // 〰 곡선 블록 = 빌린 레이어 (기다리는 동안 바뀌어도)
        try { await trNeed(); } catch (e) { say('⚠ 단순화 엔진을 불러오지 못했어요'); return; }
        const err = (P.simpE || 3) / 1, U = v => { const n = Math.hypot(v[0], v[1]) || 1; return [v[0] / n, v[1] / n]; }; let n0 = 0, n1c = 0;
        d.hit.forEach((H, s) => {
            const A = s.pts, n = A.length, idx = [...H].sort((a, b) => a - b), runs = []; let st = null, pv = null;
            idx.forEach(i => { if (st == null) { st = pv = i; return; } if (i === pv + 1) { pv = i; return; } if (pv - st >= 2) runs.push([st, pv]); st = pv = i; }); if (st != null && pv - st >= 2) runs.push([st, pv]);
            for (const [a, b] of runs.reverse()) {
                const pts = []; for (let j = a; j < b; j++) { const u = A[j], v = A[j + 1], c1 = u.ho || u, c2 = v.hi || v; for (let q = 0; q < 8; q++) { const t = q / 8, m = 1 - t; pts.push([m * m * m * u.x + 3 * m * m * t * c1.x + 3 * m * t * t * c2.x + t * t * t * v.x, m * m * m * u.y + 3 * m * m * t * c1.y + 3 * m * t * t * c2.y + t * t * t * v.y]); } }
                pts.push([A[b].x, A[b].y]);
                const t1 = U(A[a].ho ? [A[a].ho.x - A[a].x, A[a].ho.y - A[a].y] : [pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]]), t2 = U(A[b].hi ? [A[b].hi.x - A[b].x, A[b].hi.y - A[b].y] : [pts[pts.length - 2][0] - A[b].x, pts[pts.length - 2][1] - A[b].y]);
                const segs = Trace1.fit(pts, t1, t2, err); if (!segs.length) continue;
                const mid = []; A[a].ho = { x: segs[0][1][0], y: segs[0][1][1] };
                for (let q = 0; q < segs.length - 1; q++) mid.push({ x: segs[q][3][0], y: segs[q][3][1], hi: { x: segs[q][2][0], y: segs[q][2][1] }, ho: { x: segs[q + 1][1][0], y: segs[q + 1][1][1] }, sm: true });
                A[b].hi = { x: segs[segs.length - 1][2][0], y: segs[segs.length - 1][2][1] };
                n0 += b - a - 1; n1c += mid.length; A.splice(a + 1, b - a - 1, ...mid);
            }
        });
        L.dirtyV = true; P.dirty = true; if (cb && P.cbF === L) cbPut(L, true); renderAll(); say(n0 > n1c ? `🖌 점 ${n0} → ${n1c}개로 줄였어요` : '🖌 더 줄일 점이 없어요', 1600);
    }
    /* 📁 폴더 (도련 12-28 '포토샵처럼 폴더' · 예전 🔗 묶기를 이걸로) : P.flds = [{ id, name, vis, lock, open, at 바로 아래 레이어 id }] · L.grp = 폴더 번호 · L.gm = 그 레이어 배치 [a, b, c, d, e, f] (캔버스 변환 · 원래 그림은 그대로)
       - 보일 때 · 저장 · 썸네일 = layerImg 가 배치를 입혀요 · 고칠 때 = 손 자리를 거꾸로 (toDoc) · 점 · 손잡이도 같이 (drawOv)
       - 종이만 빼고 다 담아요 · 같이 옮기기 = 그림 · 곡선 · 모양 · 사진 · 폴더를 없애도 배치는 그대로
       - 폴더 눈 · 잠금을 끄고 켜도 레이어 제 눈 · 잠금은 그대로 (L.ov · L.ok = 폴더에 가려진 동안의 제 값) */
    const GM_OK = L => L && (L.type === 'px' || L.type === 'vec' || L.type === 'photo');
    const gmOn = L => !!(L && L.gm && (L.gm[0] !== 1 || L.gm[1] || L.gm[2] || L.gm[3] !== 1 || L.gm[4] || L.gm[5]));
    const gmMul = (A, B) => [A[0] * B[0] + A[2] * B[1], A[1] * B[0] + A[3] * B[1], A[0] * B[2] + A[2] * B[3], A[1] * B[2] + A[3] * B[3], A[0] * B[4] + A[2] * B[5] + A[4], A[1] * B[4] + A[3] * B[5] + A[5]];
    const gmInv = (m, p) => { const d = m[0] * m[3] - m[1] * m[2] || 1, x = p.x - m[4], y = p.y - m[5]; return Object.assign({}, p, { x: (m[3] * x - m[2] * y) / d, y: (-m[1] * x + m[0] * y) / d }); };
    function gmImg(L, src) { if (!gmOn(L) || !src) return src; const c = L._gc && L._gc.width === P.W && L._gc.height === P.H ? L._gc : (L._gc = mkCv(P.W, P.H)), x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, P.W, P.H); x.setTransform(...L.gm); x.drawImage(src, 0, 0, P.W, P.H); x.setTransform(1, 0, 0, 1, 0, 0); return c; }
    const layerImg = L => gmImg(L, layerImg0(L));
    const seen = L => !!L && L.vis;   // 보이는 레이어
    function eyeAct(L) { L.vis = !L.vis; }                                     // 👁 = 그 줄만 (원본 · 효과 따로)
    const fxSrcOk = L => !!L && (L.type === 'px' || L.type === 'photo' || L.type === 'vec');   // 🪄 필터가 바로 붙는 곳 = 그림 · 곡선 · 모양 · 사진 레이어
    const layerImg0 = L => { if (L.type === 'fx') return L._fe && L._fe.width === P.W && L._fe.height === P.H ? L._fe : (L._fe = mkCv(P.W, P.H));   /* 🪄 빈 필터 줄 (원본 없이 시작 · 눈 · 배경) = 빈 칸 */ if (L.type === 'vec') { if (L.dirtyV) vecPaint(L); return L.cache; } return L.cv; };

    /* ================= 화면 (작업대 세 칸) ================= */
    /* 🎨 화면 꾸미기 (도련 12-26 '보기 편한 창으로 · 색도') = 창 배치 4 · 색 4 · 기기에 기억 (localStorage) · 예시 보기는 이름표로 메뉴를 찾아서 배치가 바뀌어도 그대로 */
    const UI_LY = [['', '기본', '18px 1fr 22px'], ['l', '왼손잡이', '22px 1fr 18px'], ['w', '종이 크게', '1fr 18px 22px'], ['a', '모두 왼쪽', '18px 22px 1fr']];
    const UI_TH = [['', '딸기', '#ffd6e5', '#ee86ac'], ['cream', '크림', '#f6ecdc', '#c9a87c'], ['lav', '라벤더', '#e6dcff', '#9d86ee'], ['night', '밤', '#7a6d86', '#463d50']];
    function uiGet() { if (P.ui) return P.ui; let u = {}; try { u = JSON.parse(localStorage.getItem('ppUi') || '{}') || {}; } catch (e) { u = {}; } P.ui = { ly: UI_LY.some(q => q[0] === u.ly) ? u.ly : '', th: UI_TH.some(q => q[0] === u.th) ? u.th : '' }; return P.ui; }
    function uiApply() { const W = $('tbWs'), u = uiGet(); if (!W) return; UI_LY.forEach(q => q[0] && W.classList.toggle('ly-' + q[0], u.ly === q[0])); UI_TH.forEach(q => q[0] && W.classList.toggle('th-' + q[0], u.th === q[0]));
        if (u.th && !document.getElementById('ppThemeCss')) { const t = document.getElementById('keepFiles'), l0 = t && t.content.querySelector('link[href^="css/pptheme.css"]'), l = document.createElement('link'); l.rel = 'stylesheet'; l.id = 'ppThemeCss'; l.href = l0 ? l0.getAttribute('href') : 'css/pptheme.css'; document.head.appendChild(l); } }   /* 색 css = 고를 때만 읽어요 */
    function uiPop() { const u = uiGet(); return `<div class="pp-uipop"><b>🧩 창 배치</b><div class="pp-uily">${UI_LY.map(([k, n, g]) => `<button type="button" data-uily="${k}" class="${u.ly === k ? 'on' : ''}"><i style="grid-template-columns:${g}">${g.split(' ').map(c => `<s class="${c === '1fr' ? 'p' : ''}"></s>`).join('')}</i>${n}</button>`).join('')}</div>
        <b>🎨 색</b><div class="pp-uith">${UI_TH.map(([k, n, a, c]) => `<button type="button" data-uith="${k}" class="${u.th === k ? 'on' : ''}"><i style="background:linear-gradient(135deg,${a},${c})"></i>${n}</button>`).join('')}</div></div>`; }
    function uiClick(e) { const b = e.target.closest('[data-ui], [data-uily], [data-uith]'); if (!b) return false; const bar = $('ppBarX'), old = bar.querySelector('.pp-uipop'), u = uiGet();
        if (b.dataset.ui) { if (old) old.remove(); else { b.insertAdjacentHTML('afterend', uiPop()); uiAt(); setTimeout(() => document.addEventListener('pointerdown', function off(ev) { if (ev.target.closest('.pp-uipop, [data-ui]')) return; document.removeEventListener('pointerdown', off); const p = $('ppBarX') && $('ppBarX').querySelector('.pp-uipop'); if (p) p.remove(); }), 0); } return true; }
        if (b.dataset.uily != null) u.ly = b.dataset.uily; else u.th = b.dataset.uith; try { localStorage.setItem('ppUi', JSON.stringify(u)); } catch (e2) { } uiApply(); if (old) { old.outerHTML = uiPop(); uiAt(); } return true; }
    function uiAt() { const p = $('ppBarX').querySelector('.pp-uipop'), r = $('ppBarX').querySelector('[data-ui]').getBoundingClientRect(); if (p) { p.style.left = Math.max(8, Math.min(innerWidth - 470, r.left + r.width / 2 - 230)) + 'px'; p.style.top = (r.bottom + 8) + 'px'; } }   /* 단추 밑 (막대 칸을 밀지 않게 fixed) */
    function buildUI() {
        const o = P.o;
        document.querySelectorAll('#ppBarX, #ppSpecPop, #ppSizePop').forEach(e => e.remove());   // 예전 막대 · 창은 지우고
        const bar = o.bar, x = document.createElement('div'); x.id = 'ppBarX'; x.className = 'pp-barx';
        x.innerHTML = `<div class="pp-mode">${SLOT.map(([m, n, t]) => (m === 'flt' ? '<i class="pp-msep" title="왼쪽 = 만들기 · 오른쪽 = 가져와서 바꾸기"></i>' : '') + `<button type="button" data-m="${m}">${n}<small>${t}</small></button>`).join('')}</div><button type="button" class="pp-tourb" data-tour="1" title="예시를 고르면 마우스가 움직이며 만드는 과정을 보여 줘요">💡 예시 보기</button><button type="button" class="pp-specb pp-uib" data-ui="1" title="창 배치 · 색을 골라요">🎨 화면 꾸미기</button>
${P.kind === 'leaf' ? '<button type="button" class="pp-specb" data-q="seal" title="속지 규격 (다이어리 규격 중에서)"></button><button type="button" class="pp-specb" data-q="spec" title="만든 속지를 다이어리에 끼워 보고 · 그 다이어리 크기로 맞춰요"></button><button type="button" class="pp-specb pp-two" data-q="two" title="📄 한 페이지 디자인 (양쪽에 같이도) · 📖 양쪽 디자인 (왼쪽 · 오른쪽 따로)"></button>' : ''}${P.kind === 'paper' ? '<button type="button" class="pp-specb" data-q="seal" title="모조지 크기 (mm)"></button><button type="button" class="pp-specb" data-q="spec" title="만든 모조지를 다이어리 옆에 실제 크기 비율로 놓아 봐요"></button>' : ''}${P.kind === 'seal' ? '<button type="button" class="pp-specb" data-q="seal" title="씰 시트 크기 (mm)"></button><button type="button" class="pp-specb" data-q="spec" title="만든 씰 스티커를 다이어리에 실제 크기 비율로 붙여 봐요"></button>' : ''}${P.kind === 'piece' ? '<button type="button" class="pp-specb" data-q="seal" title="조각 판 크기 (mm)"></button><button type="button" class="pp-specb" data-q="spec" title="만든 조각을 다이어리에 실제 크기 비율로 붙여 봐요"></button>' : ''}${P.kind === 'tk' || P.kind === 'tape' ? `<button type="button" class="pp-specb" data-q="size" title="${P.kind === 'tape' ? '테이프' : '떡메모지'} 실제 크기 (mm)"></button><button type="button" class="pp-specb" data-q="spec" title="만든 ${P.kind === 'tape' ? '테이프' : '떡메'}를 다이어리에 실제 크기로 붙여 봐요"></button>` : ''}<div class="pp-qa"><button type="button" data-q="undo" title="되돌리기 (Ctrl+Z)">↶</button><button type="button" data-q="redo" title="다시 (Ctrl+Y)">↷</button></div>`;
        bar.appendChild(x); uiApply();
        x.addEventListener('click', e => { if (e.target.closest('[data-tour]')) { if (window.padTour) padTour.open(); return; } if (uiClick(e)) return; const m = e.target.closest('[data-m]'), qq = e.target.closest('[data-q]'); if (m) setMode(m.dataset.m); if (qq && qq.dataset.q === 'seal') { paperPop(); return; } if (qq && qq.dataset.q === 'two') { twoFlip(); return; } if (qq) qq.dataset.q === 'spec' ? (P.kind === 'tk' || P.kind === 'tape' ? tkPastePop() : P.kind === 'seal' || P.kind === 'piece' || P.kind === 'paper' ? sealPastePop() : specPop()) : qq.dataset.q === 'size' ? sizePop() : (qq.dataset.q === 'undo' ? undo : redo)(); });
        o.L.innerHTML = `<section class="pp-card pp-c-src"><h4 id="ppSrcT">📥 가져오기</h4><div class="pp-src"><button type="button" data-a="photo">📎 사진</button></div>
</section>
            <section class="pp-card pp-c-tool"><h4 id="ppToolT"></h4><div class="pp-tools" id="ppTools"></div></section><section class="pp-card pp-c-opt"><div id="ppOpt"></div></section>
            <section class="pp-card pp-c-col"><div class="pp-top"><span id="ppNow" aria-label="지금 색"></span><div class="mys"><span id="ppMy"></span><button type="button" class="pp-myadd" data-myadd="now" title="지금 색을 내 색에 넣어요">＋</button></div></div>
            <div class="pp-pick" id="ppPick" aria-label="색 고르기"><div class="sv"><i></i></div><div class="hu" style="background:linear-gradient(90deg,#ff5c5c,#ffff5c,#5cff5c,#5cffff,#5c5cff,#ff5cff,#ff5c5c)"><i></i></div></div>
            <div class="pp-cass"><div class="shd" id="ppShd"></div><div class="hrm" id="ppHrm"></div></div></section>
            <input type="file" accept="image/*" id="ppFile" hidden>`;
        o.C.innerHTML = `<div class="pp-stage" id="ppStage"><div class="pp-doc${P.kind === 'tk' ? ' pp-tkdoc' : ''}${P.kind === 'tape' ? ' pp-tpdoc' : ''}" id="ppDoc">${P.kind === 'tk' ? '<i class="pp-gluebar" id="ppGlueBar"></i>' : ''}${P.kind === 'tape' ? `<canvas class="pp-ghost l" id="ppGhL" width="${P.W}" height="${P.H}"></canvas><canvas class="pp-ghost r" id="ppGhR" width="${P.W}" height="${P.H}"></canvas>` : ''}<canvas id="ppCv" width="${P.W}" height="${P.H}"></canvas><canvas id="ppHi" width="1" height="1" hidden></canvas><canvas id="ppOv" width="${P.W}" height="${P.H}"></canvas></div>
                <i class="pp-brush" id="ppBr"></i><div class="pp-fl" id="ppFlS" hidden></div><div class="pp-say" id="ppSay"></div></div>
            <div class="pp-view">${PaperView.viewBar('ppZ')}<button type="button" data-v="guide" title="종이 위 · 왼쪽 눈금에서 끌어 안내선 · 종이 밖으로 끌면 빼요 · 🧲 모양이 붙어요">📏 안내선</button>${P.kind === 'tape' ? '<button type="button" data-v="wrap" class="on" title="왼쪽 끝 · 오른쪽 끝이 이어져요">🔁 이어그리기</button>' : ''}</div>`;
        o.R.innerHTML = (P.kind === 'piece' ? `<h4>🧩 담은 조각<em id="ppPcN">0 / 4</em></h4><div class="ipd-pcs" id="ppPcs"></div><button type="button" class="pp-pcadd" id="ppPcAdd">➕ 이 조각 담기</button>` : '') + (P.kind === 'tape' ? `<h4>🎀 테이프 미리보기</h4><div class="pp-tapepv" id="ppTapePv"></div>` : '') + (P.kind === 'tk' ? `<h4>💗 풀칠 띠 색</h4><div class="pp-glue" id="ppGlue">${GLUES.map(([v, n]) => `<button type="button" data-g="${v}"><i style="background:${v || 'var(--dy-accent, #ff8fb1)'}"></i>${n}</button>`).join('')}</div>` : '') + `<div class="pp-rtab" id="ppRTab" role="tablist"><button type="button" data-rt="ly" role="tab">레이어</button><button type="button" data-rt="pr" role="tab">고른 레이어</button><button type="button" data-rt="cut" role="tab">칼선 · 완성</button><button type="button" data-rt="bk" role="tab">🧩 기능</button></div><div class="pp-rbox"><div class="pp-lysec pp-rcard"><h4>🗂️ 레이어</h4><div class="pp-layers" id="ppLy"></div>
            <div class="pp-lyb"><button type="button" class="add" data-l="px">＋ 그림</button><button type="button" class="add sh" data-l="shp">＋ 모양</button><button type="button" class="add gp" data-l="fold" title="여러 레이어를 폴더에 담아요">＋ 폴더</button></div></div>
            <div class="pp-rcard" id="ppPropC"><h4 id="ppPropT"></h4><div id="ppProp" class="pp-prop"></div></div><div class="pp-rcard" id="ppProp2C" hidden><h4 id="ppPropT2"></h4><div id="ppProp2" class="pp-prop"></div></div><div class="pp-rcard" id="ppCutC"><div id="ppCut" class="pp-prop pp-cutsec"></div></div></div>
            <div class="pp-end pp-end1"><button type="button" class="shm-go pp-go" id="ppGo">✅ 도안완성</button></div>
            <p class="pp-tmpt" id="ppTmpT">💾 임시보관 (자동으로도 저장돼요)</p>
            `;   // 💾 임시보관 버튼 · 설명 줄 없앴어요 (도련 12-18 · 닫을 때 이 기기에 저장해요)   // 도련 11-15 : 버튼 밑 두 줄
        o.L.onclick = e => { const a = e.target.closest('[data-a]'); if (a && a.dataset.a === 'photo') $('ppFile').click(); };
        if (P.kind === 'piece') { $('ppPcAdd').onclick = pcAdd; $('ppPcs').onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; P.pcs.splice(+b.dataset.i, 1); P.dirty = true; pcPaint(); }; pcPaint(); }
        $('ppFile').onchange = e => { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (f) addPhoto(f); };
        $('ppTools').onclick = e => { if (ndTool(e)) return; if (P.mode === 'flt' && stkTool(e)) return; const sr = e.target.closest('[data-src]'); if (sr) { srcAdd(sr.dataset.src); return; } const sp = e.target.closest('[data-shp]'); if (sp) { shpAdd(sp.dataset.shp); return; } const b = e.target.closest('[data-t]'); if (b) setTool(b.dataset.t); };
        $('ppToolT').onclick = e => { if (P.mode === 'flt') stkTool(e); };   // 🪄 필터 모드 탭 (부품 · 내 필터)
        $('ppOpt').oninput = $('ppOpt').onclick = e => P.mode === 'flt' ? stkTool(e) : isShp() ? null : onOpt(e);
        o.C.querySelector('.pp-view').onclick = e => { const b = e.target.closest('[data-v]'); if (b) onView(b.dataset.v); };
        o.R.querySelector('.pp-lyb').parentElement.addEventListener('click', e => { const b = e.target.closest('[data-l]'); if (b) layerAct(b.dataset.l); });
        $('ppRTab').onclick = e => { const b = e.target.closest('[data-rt]'); if (!b) return; P.rTab = b.dataset.rt; paintProps(); };   // 오른쪽 탭 (🗂️ 레이어 | 💠 모양 · 🔲 패턴 · 🪄 필터)
        rszWire();
           // 🎬 모션 칸에서도 이 단추 그대로 · 고치던 모션을 레이어에 담고 (1823)
        $('ppGo').onclick = () => save(); 
        { const W = $('ppMy') && $('ppMy').closest('.pp-c-col'); if (W) { W.addEventListener('click', e => myAct(e)); W.addEventListener('dblclick', e => myAct(e)); } myPaint(); }
        ['ppProp', 'ppProp2'].forEach(id => { const b = $(id); if (b) b.addEventListener('click', e => { if (myAct(e)) e.stopImmediatePropagation(); }, true); });   // ⭐ 내 색 넣기 = 블록 색 줄에서도
        $('ppProp').addEventListener('pointerdown', e => { if (P.mode === 'flt' && !grdDown(e)) cvDown(e); });   // ✏️ 줄 그리기
        if (!window.ppLaneOn) { window.ppLaneOn = 1; requestAnimationFrame(laneTick); }   // 🎞 작은 줄 빨간 선
        $('ppProp').oninput = $('ppProp').onclick = $('ppProp').onchange = e => P.mode === 'flt' ? stkProp(e) : e.type === 'change' ? (P.shpPanel && dtCol(e), 0) : P.shpPanel ? shpProp(e) : onProp(e); $('ppProp2').oninput = $('ppProp2').onclick = $('ppCut').oninput = $('ppCut').onclick = onProp;
        colorWire(); paintTools(); modeBtns(); specBtn(); glueShow();
        if ($('ppGlue')) $('ppGlue').onclick = e => { const b = e.target.closest('[data-g]'); if (!b) return; P.glue = b.dataset.g; P.dirty = true; glueShow(); };
        const st = $('ppStage');
        st.addEventListener('pointerdown', down); st.addEventListener('pointermove', move); st.addEventListener('pointerup', up); st.addEventListener('pointercancel', up);
        st.addEventListener('pointerleave', () => { $('ppBr').hidden = true; });
        PaperView.attach(st, { V: () => P, apply: view, skip: '.pp-fl', hand: () => P.hand, space: () => P.space, cancel: dragCancel });   // 🖱 휠 · 가운데 단추 · ✋ · 👆👆 = js/paperview.js (모션과 한 벌 · 도련 12-14)
        if (P.ro) P.ro.disconnect(); P.ro = PaperView.watch(st, { V: () => P, apply: view, first: () => { fit(); requestAnimationFrame(() => realSize(true)); } });   // 칸 · 창 크기가 바뀌어도 종이 크기 그대로 · 가운데 기준
        st.addEventListener('dblclick', e => { if (P.tool === 'pen' && P.pen) penEnd(); });
        if (!window._ppPopDrag) { window._ppPopDrag = 1; document.addEventListener('pointerdown', e => {   // ✋ 그림판 창 (📐 크기 · 📔 끼워 보기 …) = 머리줄을 끌면 옮겨요 (도련 11-20)
            const h = e.target.closest && e.target.closest('.pp-pop .pp-pop-h'); if (!h || e.target.closest('button, input, select')) return;
            const w = h.closest('.pp-pop'), r = w.getBoundingClientRect(), x0 = e.clientX, y0 = e.clientY; e.preventDefault();
            Object.assign(w.style, { left: r.left + 'px', top: r.top + 'px', transform: 'none', margin: '0' }); w.classList.add('moving');
            const mv = ev => { w.style.left = Math.max(-r.width + 60, Math.min(innerWidth - 60, r.left + ev.clientX - x0)) + 'px'; w.style.top = Math.max(0, Math.min(innerHeight - 40, r.top + ev.clientY - y0)) + 'px'; };
            const up = () => { document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up); w.classList.remove('moving'); };
            document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
        }, true); }
        $('ppFlS').onclick = e => { const f = e.target.closest('[data-fx]'); if (f) flAct(f.dataset.fx); };   // 📋 붙인 그림 조절만 (고른 선 팝업 = 지움 · 도련 12-26)
    }
    /* 🗂 자리표 (도련 12-24 '모양 · 패턴 · 모션 칸을 ⚡ 로 · 옛 것은 격리') = 위 막대에 보이는 칸은 이 표뿐이에요
       [모드, 이름, 설명] · 격리한 기능 (💠 모양 · 🔲 패턴 · 🧩 CSS · 🌀 SVG = 자바스크립트로 그리던 것) 은 ../격리/ 폴더 · 되살리기 = 폴더에서 꺼내고 여기 한 줄 (격리 폴더 메모) */
    const SLOT = [
        ['px', '🖌️ 그림', '손으로 쓱쓱 · 펜 있으면 좋아요'],
        ['gshp', '💠 모양', '원리 부품을 쌓아 모양을 만들어요'],
        ['flt', '🪄 필터', '부품을 쌓아 나만의 필터를'],
    ];
    window.ppSlots = SLOT.map(q => q[0]);
    function modeBtns() { document.querySelectorAll('#ppBarX [data-m]').forEach(b => b.classList.toggle('on', b.dataset.m === P.mode)); }
    function setMode(m) {
        if (P.mode === m) return; commitFloat(); penEnd(); if (P.cur && P.cur.shp && P.sel && P.cur.shapes.includes(P.sel)) HSEL.set(P.cur, P.sel); P.mode = m; P.sel = null; P.pt = null; P.many = []; P.mpts = []; P.addSel = false; paintFloats();
        const want = shpM(m) ? 'vec' : m;   // 💠 모양 = 그 레이어 (곡선 + shp)
        if (shpM(m)) { /* 안 맞으면 부품을 누를 때 새로 (lyAuto) */ }
        else if (m === 'flt') { if (!fltL()) say(stkNo(), 2600); }
        else if (!P.cur || P.cur.type !== want) { /* 안 맞으면 그릴 때 새로 (lyAuto) */ }
        P.tool = m === 'flt' ? 'flt' : m === 'px' ? 'brush' : shpM(m) ? 'shp' : 'pen'; P.shpSt = -1; P.shpHd = -1; P.xsel = false;
        modeBtns(); paintTools(); renderAll(); paintLayers(); paintProps(); fltKnobs();
    }
    const lyName = t => t === 'gshp' ? '💠모양 ' + (P.layers.filter(l => l.gsh && l.shp).length + 1) : t === 'fx' ? '필터 ' + (P.layers.filter(l => l.type === 'fx').length + 1) : t === 'shp' ? '모양 ' + (P.layers.filter(l => l.shp && !l.gsh).length + 1) : t === 'svg' ? 'SVG ' + (P.layers.filter(l => l.type === 'svg').length + 1) : t === 'px' ? '그림 ' + (P.layers.filter(l => l.type === 'px').length + 1) : t === 'css' ? 'CSS ' + (P.layers.filter(l => l.type === 'css').length + 1) : '곡선 ' + (P.layers.filter(l => l.type === 'vec' && !l.shp && !l.shp).length + 1);
    function setTool(t) {
        if (t === P.tool) return; P.flStamp = t === 'stamp' && P.fl ? P.fl.cv : null; commitFloat(); penEnd(); P.tool = t; if (t === 'move' && P.mode === 'px') liftAll();   // ✋ 선택 = 레이어 그림 전체를 틀로 (12-20)   // 🖼 떼어 낸 그림을 들고 ⭐ 스탬프로 오면 = 그 그림으로 스탬프를 만들 수 있어요
        P.joinA = null; P.mpts = []; if (t === 'direct') { P.pm = 'move'; P.addHover = null; $('ppStage').dataset.pm = 'move'; } if (!['select', 'direct'].includes(t)) { P.pt = null; } if (!['select', 'direct', 'paint'].includes(t)) P.sel = null;   // ◦ 점 고치기 = 처음엔 ✋ 옮기기 · 주석 뒤에 숨어 있던 줄을 앞으로 (12-21)
        paintTools(); drawOv(); paintFloats(); paintProps();
        $('ppStage').dataset.tool = t;
    }
    const sl = (k, n, v, min, max, step, unit) => `<label class="pp-sl">${n}<input type="range" data-k="${k}" min="${min}" max="${max}" step="${step || 1}" value="${v}"><b>${unit === '%' ? Math.round(v * 100) + '%' : v + (unit || '')}</b></label>`;
    function vecSelH(s) {   // ✒️ 고른 선 칸 (곡선 블록 · 곡선 같이)
        return `<div class="r"><span>칠하기</span><div>${chip('vf', 'cur', `<i style="background:${s.fill || 'transparent'}"></i>${s.fill ? '바꾸기' : '지금 색'}`, !!s.fill)}${chip('vf', 'none', '없음', !s.fill)}</div></div>
                <div class="r"><span>선</span><div>${chip('vs', 'cur', `<i style="background:${s.stroke || 'transparent'}"></i>${s.stroke ? '바꾸기' : '지금 색'}`, !!s.stroke)}${chip('vs', 'none', '없음', !s.stroke)}${chip('vd', 1, '점선', s.dash)}</div></div>
                <div class="r"><span>선 끝</span><div>${chip('vc', 'round', '둥글게', s.cap === 'round')}${chip('vc', 'butt', '각지게', s.cap !== 'round')}</div></div>
                <label class="pp-sl">선 굵기<input type="range" data-pk="sw" min="0" max="40" value="${s.sw || 0}"><b>${s.sw || 0}px</b></label>
                <label class="pp-sl">투명도<input type="range" data-pk="op" min=".05" max="1" step=".05" value="${s.op == null ? 1 : s.op}"><b>${Math.round((s.op == null ? 1 : s.op) * 100)}%</b></label>
                <div class="r"><span>그라데이션</span><div>${chip('vg', 'on', s.grad ? '🌈 켜짐' : '꺼짐', !!s.grad)}${s.grad ? chip('vg', 'c2', `<i style="background:${s.grad.c2}"></i>끝 색 = 지금 색`, false) : ''}</div></div>
                ${s.grad ? `<label class="pp-sl">방향<input type="range" data-pk="ga" min="0" max="360" value="${s.grad.ang}"><b>${s.grad.ang}°</b></label>` : ''}${s.k === 'group' ? `<p class="pp-hint">${s.bop === 'none' ? '📦 그룹' : s.bop === 'union' ? '⊕ 합친 모양' : s.bop === 'sub' ? '⊖ 뺀 모양' : '⊗ 겹친 곳'}</p>` : ''}`; }
    function vecOptH(t, mid) {                                                // ✒️ 곡선 도구 칸 (곡선 카테고리 · 💠 〰 곡선 블록 같이 · 도련 12-26 '똑같이') · mid = 선 굵기 · 투명도 자리
        const dir = t === 'direct', pm = P.pm || 'move';
        return (dir ? `<h4>점 고치기 방법</h4><div class="pp-chips pick pp-pm">${PM.map(([k, n]) => `<button type="button" data-pm="${k}" class="${k === pm ? 'on' : ''}">${n}</button>`).join('')}</div><label class="pp-allpt" title="고르지 않아도 모든 점이 보여요 · 보이는 점은 바로 눌러 고쳐요"><input type="checkbox" data-allpt${P.allPts ? ' checked' : ''}> 점 모두 보기</label><label class="pp-allpt" title="손잡이 (파란 선) 기울기를 왼쪽 · 오른쪽 따로 (끈 점은 꺾인 점이 돼요)"><input type="checkbox" data-hsep${P.hSep ? ' checked' : ''}> 손잡이 따로 (기울기)</label>` : '')
            + (mid || '')
            + (dir && pm === 'simp' ? sl('simpE', '🖌 단순화 세기', P.simpE || 3, 1, 10, 1, '') + sl('simpR', '🖌 브러시 크기', P.simpR || 20, 6, 60, 1, 'px') : '')
            + (dir && ['move', 'rm', 'sm', 'cn', 'cut', 'join'].includes(pm) ? sl('pickR', '🎯 범위', P.pickR || 14, 6, 40, 1, 'px') : ''); }
    function paintTools() { if (P.cbSw) return;
        P.o.L.classList.toggle('pp-cssm', P.mode === 'css' || P.mode === 'svg' || P.mode === 'flt' || isShp()); P.o.L.classList.toggle('pp-sfm', P.mode === 'flt');
        P.o.L.classList.toggle('pp-pxm', P.mode === 'px'); P.o.L.classList.toggle('pp-shpm', isShp());                                         // 🖌️ 그림 모드 = 📎 사진만 (🌀 그림 → 곡선 · 🖌️ 그림 → 곡선 = 곡선 모드에 · 도련 11-29)                  // 🧩 블록 모드 = 📥 사진 · 🎨 색 칸 없이 (그림 · 곡선에 있어요 · 도련 11-18)
        if (P.mode === 'flt') { stkTools(); return; }
        if (isShp()) { shpTools(); return; }
        const V = P.mode === 'vec', T = V ? T_VC : T_PX;
        $('ppToolT').innerHTML = V ? '✒️ 곡선 도구' : '🖌️ 그림 도구';
        $('ppTools').innerHTML = T.map(([k, i, n]) => `<button type="button" data-t="${k}" data-e="${i}" class="${k === P.tool ? 'on' : ''}">${icTile(k, i)}<small>${n}</small></button>`).join('');
        let h = '';
        if (V) h = vecOptH(P.tool, sl('vsw', '선 굵기', P.vsw, 0, 40, 1, 'px') + sl('op', '투명도', P.op, .05, 1, .05, '%'));
        else {
            if (P.tool === 'brush') h += `<h4>붓 모양</h4><div class="pp-brushes">${BRUSH.map(([k, n]) => `<button type="button" data-b="${k}" class="${k === P.brush ? 'on' : ''}"><canvas width="160" height="52" data-pv="${k}"></canvas><span>${n}</span></button>`).join('')}</div>`;
            if (P.tool === 'stamp') h += `<h4>스탬프 모양</h4><div class="pp-chips pick">${STAMPS.map(([k, n]) => `<button type="button" data-stk="${k}" class="${k === (P.stampK || 'heart') ? 'on' : ''}">${n}</button>`).join('')}<button type="button" data-stj="1" class="${P.stampJ !== false ? 'on' : ''}">🎲 흩뿌리기</button></div>` + myStampUI();
            if (P.tool === 'grad') { const [a, z] = gradCols(), dot = (k, c) => `<button type="button" class="pp-gdot${gradK() === k ? ' on' : ''}" data-gp="${k}" style="${gradDot(c)}" aria-label="${k === 'a' ? '시작 색' : '끝 색'}"></button>`;   // 🌈 색 두 개 = 동그라미를 누르고 색을 골라요 (도련 12-28 '색 2개 고르면 끝')
                h += `<h4>그라데이션</h4><div class="pp-gbig">${dot('a', a)}<span class="pp-gband"><i style="background:linear-gradient(90deg,${a},${z})"></i></span>${dot('b', z)}</div><div class="pp-gshp"><button type="button" data-gs="linear" class="${P.gradS === 'radial' ? '' : 'on'}" title="직선" aria-label="직선"><i></i></button><button type="button" data-gs="radial" class="${P.gradS === 'radial' ? 'on' : ''}" title="원형" aria-label="원형"><i class="r"></i></button></div>`; }
            if (['brush', 'pencil', 'marker'].includes(P.tool)) h += `<div class="pp-chips pick"><button type="button" data-qs="1" class="${P.qshape !== false ? 'on' : ''}">✨ 선 정리 (그리다 멈추면 반듯하게)</button></div>`;
            if (P.tool === 'dot') h += `<div class="pp-chips pick"><button type="button" data-dter="0" class="${!P.dotEr ? 'on' : ''}">🟪 칠하기</button><button type="button" data-dter="1" class="${P.dotEr ? 'on' : ''}">🧽 칸 지우기</button></div>`;
            h += (P.tool === 'grad' ? '' : sl('size', P.tool === 'dot' ? '칸 크기' : '크기', P.size, 1, 120, 1, 'px')) + (P.tool === 'grad' ? (k => sl(k, k === 'gradOB' ? '끝 색 투명도' : '시작 색 투명도', gradO(k), 0, 1, .05, '%'))(gradK() === 'b' ? 'gradOB' : 'gradOA') : sl('op', '투명도', P.op, .05, 1, .05, '%'));   // 🌈 = 고른 쪽만 (도련 12-28 '한쪽 투명')
            if (!['fill', 'drop', 'lasso', 'move', 'grad', 'smudge'].includes(P.tool)) { const B = brushOf(), softOK = !B.hard && !B.pix && !B.tex && !B.stamp && B.soft == null;   // 쓰는 붓에 먹는 것만 보여요 (도련 11-29 · 연필 · 그림 · 크레용 · 수채 · 스탬프 = 가장자리가 정해진 붓)
                h += (softOK ? sl('soft', '번짐', P.soft, 0, 1, .05, '%') : '') + (P.tool === 'air' ? sl('flow', '뿌리는 양', P.flow == null ? .12 : P.flow, .02, .5, .02, '%') : '') + sl('stab', '떨림 보정', P.stab, 0, .95, .05, '%');
                if (P.qshape !== false && ['brush', 'pencil', 'marker'].includes(P.tool)) h += sl('qsK', '✨ 정리 세기', P.qsK || 5, 1, 10, 1, ''); }
            if (P.tool === 'smudge') h += sl('smk', '문지르는 힘', P.smk == null ? .6 : P.smk, .1, 1, .05, '%');
        }
        $('ppOpt').innerHTML = h; colPaint();
        $('ppOpt').querySelectorAll('canvas[data-pv]').forEach(c => brushPreview(c, c.dataset.pv));
    }
    function onOpt(e) {
        const r = e.target.closest('input[type=range]');
        if (r && e.type === 'input') {
            const k = r.dataset.k, v = +r.value; P[k] = v; r.nextElementSibling.textContent = k === 'gradOA' || k === 'gradOB' || k === 'op' || k === 'soft' || k === 'stab' || k === 'smk' || k === 'flow' ? Math.round(v * 100) + '%' : v + (k === 'size' || k === 'vsw' || k === 'simpR' ? 'px' : '');
            if (k === 'gradOA' || k === 'gradOB') { colPaint(); const [a, z] = gradCols(), O = $('ppOpt'), B = O.querySelector('.pp-gband i'); if (B) B.style.background = `linear-gradient(90deg,${a},${z})`; O.querySelectorAll('.pp-gdot').forEach(d => { d.style.cssText = gradDot(d.dataset.gp === 'b' ? z : a); }); P.dirty = true; return; }
            if (k === 'size' && P.tool === 'dot') drawOv();   // 🟪 칸 줄 다시
            if (P.mode === 'vec' && P.sel) { histVec(P.cur); if (k === 'vsw') P.sel.sw = v; if (k === 'op') P.sel.op = v; P.cur.dirtyV = true; renderAll(); }
            return;
        }
        if (e.type !== 'click') return;
        const b = e.target.closest('[data-b]'); if (b) { P.brush = b.dataset.b; paintTools(); }
        const stk = e.target.closest('[data-stk]'); if (stk) { P.stampK = stk.dataset.stk; paintTools(); }
        if (e.target.closest('[data-stj]')) { P.stampJ = P.stampJ === false; paintTools(); }
        const sdel = e.target.closest('[data-stdel]'); if (sdel) { myStampDel(+sdel.dataset.stdel); return; }
        if (e.target.closest('[data-stmk]')) { myStampMake(); return; }
        if (e.target.closest('[data-sttint]')) { P.stampTint = !P.stampTint; paintTools(); }
        const gs = e.target.closest('[data-gs]'); if (gs) { P.gradS = gs.dataset.gs; paintTools(); }
        const gp = e.target.closest('[data-gp]'); if (gp) { P.gradP = gp.dataset.gp; paintTools(); }
        if (e.target.closest('[data-qs]')) { P.qshape = P.qshape === false; paintTools(); }
        { const d = e.target.closest('[data-dter]'); if (d) { P.dotEr = d.dataset.dter === '1'; paintTools(); } }
        const pmb = e.target.closest('[data-pm]'); if (pmb) pmSet(pmb.dataset.pm);
        if (e.target.matches && e.target.matches('[data-allpt]')) { P.allPts = e.target.checked; paintTools(); drawOv(); }   // 👁 점 모두 보기
        if (e.target.matches && e.target.matches('[data-hsep]')) { P.hSep = e.target.checked; paintTools(); }   // ✂️ 손잡이 따로 (기울기)
    }

    /* ---------- 🎨 색 ---------- */
    function rgbHsv(r, g, b) { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let h = 0; if (d) { h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; if (h < 0) h += 360; } return [h, mx ? d / mx : 0, mx]; }
    const hsvRgb = (h, s, v) => { const f = n => { const k = (n + h / 60) % 6; return v * (1 - s * Math.max(0, Math.min(k, 4 - k, 1))) * 255; }; return [f(5), f(3), f(1)]; };   // 🎨 색 고르기 판 (rgbHsv 반대 · 12-24 빠져 있던 것)
    /* 🎨 색 칸 (도련 12-28 시안 75) : 큰 동그라미 = 지금 색 + 내 색 (시안 77 가) · 네모 판 = 진하기 · 밝기 · 무지개 줄 = 색 · 그림자 ~ 빛 다섯 칸 · 어울리는 색 세 쌍 (비슷한 · 반대 · 세 가지) · 🌈 그라데이션 도구 = 고른 동그라미 (시작 · 끝) 의 색을 바꿔요 */
    const HEX6 = /^#[0-9a-f]{6}$/i, gradOn = () => P.mode === 'px' && P.tool === 'grad';
    const gradK = () => P.gradP === 'b' ? 'b' : 'a', gradO = k => P[k] != null && Number.isFinite(+P[k]) ? Math.max(0, Math.min(1, +P[k])) : 1;   // 고른 쪽 · 그쪽 투명도
    const gradHex = k => k === 'b' ? (HEX6.test(P.gradB || '') ? P.gradB : '#a8d8ff') : P.color;
    function gradCols() { return ['a', 'b'].map(k => { const [R, G, B] = hexRgb(gradHex(k)); return `rgba(${R},${G},${B},${gradO(k === 'b' ? 'gradOB' : 'gradOA')})`; }); }   // [시작, 끝] = 색 + 투명도
    const gradDot = c => `background:linear-gradient(${c},${c}),repeating-conic-gradient(#e9dfe4 0 25%,#fff 0 50%) 0 0/12px 12px`;   // 투명한 만큼 바둑판이 비쳐요
    function colNow() { return gradOn() ? gradHex(gradK()) : P.color; }
    function colPut(c, hold) { P.colH = hold ? { b: hold, c: c.toLowerCase() } : null; if (!gradOn()) { setColor(c); return; } if (gradK() === 'b') P.gradB = c; else P.color = c; P.dirty = true; paintTools(); }
    /* 도우미 색 = 사람 눈에 고른 밝기로 (OKLCH) : 그림자 = 보라 쪽으로 · 빛 = 노랑 쪽으로 조금 돌려요 (검정 · 하양만 섞으면 탁해서) */
    const okRaw = (L, C, h) => { const a = C * Math.cos(h * Math.PI / 180), b = C * Math.sin(h * Math.PI / 180), l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, q = (L - .0894841775 * a - 1.291485548 * b) ** 3; return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * q, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * q, -.0041960863 * l - .7034186147 * m + 1.707614701 * q]; };
    const okHex = (L, C, h) => { L = Math.max(.12, Math.min(.985, L)); let v = okRaw(L, C, h); for (let n = 0; n < 30 && v.some(z => z < -.002 || z > 1.002); n++) { C *= .93; v = okRaw(L, C, h); } return rgbHex(...v.map(z => { z = Math.max(0, Math.min(1, z)); return Math.round((z <= .0031308 ? 12.92 * z : 1.055 * z ** (1 / 2.4) - .055) * 255); })); };   // 화면에 없는 색 = 진하기를 줄여요
    const okOf = c => { const [R, G, B] = hexRgb(c).map(z => { z /= 255; return z <= .04045 ? z / 12.92 : ((z + .055) / 1.055) ** 2.4; }), l = Math.cbrt(.4122214708 * R + .5363325363 * G + .0514459929 * B), m = Math.cbrt(.2119034982 * R + .6806995451 * G + .1073969566 * B), q = Math.cbrt(.0883024619 * R + .2817188376 * G + .6299787005 * B), a = 1.9779984951 * l - 2.428592205 * m + .4505937099 * q, b = .0259040371 * l + .7827717662 * m - .808675766 * q; return [.2104542553 * l + .793617785 * m - .0040720468 * q, Math.hypot(a, b), (Math.atan2(b, a) * 180 / Math.PI + 360) % 360]; };
    const okTurn = (h, t, d) => { const q = ((t - h + 540) % 360) - 180; return h + Math.sign(q) * Math.min(Math.abs(q), d); };
    function colShades(c) { const [L, C0, h] = okOf(c), C = C0 < .03 ? .02 : C0; return [okHex(L - .24, C * 1.05, okTurn(h, 300, 42)), okHex(L - .12, C * 1.08, okTurn(h, 300, 22)), c, okHex(L + (1 - L) * .42, C0 * .75, okTurn(h, 100, 12)), okHex(L + (1 - L) * .75, C0 * .42, okTurn(h, 100, 20))]; }
    function colHarm(c) { const [L, C, h] = okOf(c), l = Math.max(.62, Math.min(.88, L)), k = Math.max(C, .085); return [[okHex(l + .02, k, h - 38), okHex(l + .02, k, h + 38)], [okHex(l, k, h + 180), okHex(Math.min(.94, l + .1), k * .55, h + 180)], [okHex(l, k, h + 120), okHex(l, k, h + 240)]]; }
    function colPaint() {                                                      // 지금 색 → 큰 동그라미 · 내 색 · 판 · 도우미
        const W = $('ppPick'); if (!W) return; const c = colNow(), cl = (v, a) => Math.max(a, Math.min(1 - a, v)) * 100 + '%';
        if (rgbHex(...hsvRgb(...P.hsv)).toLowerCase() !== c.toLowerCase()) { const q = rgbHsv(...hexRgb(c)); P.hsv = [q[1] && q[2] ? q[0] : P.hsv[0], q[2] ? q[1] : P.hsv[1], q[2]]; }   // 하양 · 검정 = 무지개 줄 자리는 그대로
        const sv = W.firstElementChild, hu = W.lastElementChild, a = sv.firstElementChild, b = hu.firstElementChild, pure = rgbHex(...hsvRgb(P.hsv[0], 1, 1));
        sv.style.background = `linear-gradient(0deg,#000,rgba(0,0,0,0)),linear-gradient(90deg,#fff,rgba(255,255,255,0)),${pure}`; a.style.left = cl(P.hsv[1], .04); a.style.top = cl(1 - P.hsv[2], .08); a.style.background = c; b.style.left = cl(P.hsv[0] / 360, .04); b.style.background = pure;
        const H = P.colH && P.colH.c === c.toLowerCase() ? P.colH : null, base = H ? H.b : c, on = q => q.toLowerCase() === c.toLowerCase(), box = q => `<i data-hc="${q}" class="${on(q) ? 'on' : ''}" style="background:${q}"></i>`;   // 도우미 색을 눌러도 줄은 그대로 (처음 색 기준)
        $('ppShd').innerHTML = colShades(base).map(box).join(''); $('ppHrm').innerHTML = colHarm(base).map(p => `<span>${p.map(box).join('')}</span>`).join(''); W._b = base;
        const n = $('ppNow'); n.style.color = P.color; n.style.background = gradOn() ? `linear-gradient(90deg,${gradCols().join(',')}),repeating-conic-gradient(#e9dfe4 0 25%,#fff 0 50%) 0 0/12px 12px` : P.color;   // 큰 동그라미 = 지금 색 (휴대폰 색 점은 style.color 를 봐요) · 🌈 = 두 색
        myPaint();
    }
    function colorWire() {
        const W = $('ppPick');
        W.addEventListener('pointerdown', e => { const T = e.target.closest('.sv, .hu'); if (!T) return; e.preventDefault(); try { W.setPointerCapture(e.pointerId); } catch (er) {} const r = T.getBoundingClientRect(), sv = T.classList.contains('sv');
            const mv = ev => { const X = Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)), Y = Math.max(0, Math.min(1, (ev.clientY - r.top) / r.height)); P.hsv = sv ? [P.hsv[0], X, 1 - Y] : [X * 359.9, Math.max(P.hsv[1], .35), Math.max(P.hsv[2], .6)]; colPut(rgbHex(...hsvRgb(...P.hsv))); };
            mv(e); W.onpointermove = mv; W.onpointerup = W.onpointercancel = () => { W.onpointermove = null; }; });
        W.addEventListener('input', () => { if (HEX6.test(W.value || '')) colPut(W.value); });   // 💡 예시 보기가 색을 골라요 (js/padtour.js)
        ['ppShd', 'ppHrm'].forEach(k => { $(k).onclick = e => { const i = e.target.closest('[data-hc]'); if (i) colPut(i.dataset.hc, W._b); }; });
        setColor(P.color);
    }
    function setColor(c) { P.color = c; colPaint(); }

    /* ================= 보기 (확대 · 손바닥 · 맞춤) ================= */
    function fit() {
        const st = $('ppStage'); if (!st || !st.clientWidth) return;
        PaperView.fit(P, st.clientWidth, st.clientHeight); view();   // 🧻 js/paperview.js
    }
    function view() {
        const d = $('ppDoc'); if (!d) return; const k = P.base * P.z;
        Object.assign(d.style, { width: P.W + 'px', height: P.H + 'px', transform: PaperView.css(P) });   // 옮기기 · 확대 · 돌리기 = js/paperview.js
        const mw = mmW(), kr = mw ? MM_PX * mw / P.W : 0;                 // 📏 100% = 실제 크기 (도련 11-14 · 실제 mm 를 모르는 종이만 맞춤 기준)
        $('ppZ').textContent = Math.round((kr ? k / kr : P.z) * 100) + '%'; $('ppZ').title = kr ? '100% = 실제 크기' : '100% = 맞춤'; paintFloats(); hiSoon();
        { const st = $('ppStage'); if (st) PaperView.share(P, P.W, P.W / 2, P.H / 2, st.clientWidth, st.clientHeight); }
    }
    function zoomAt(f, cx, cy) {
        const E = $('ppStage'), st = E.getBoundingClientRect(); PaperView.zoomAt(P, f, cx == null ? null : cx - st.left - E.clientLeft, cy == null ? null : cy - st.top - E.clientTop, E.clientWidth, E.clientHeight); view();
    }
    function onView(v) {
        if (v === 'in') zoomAt(1.25); if (v === 'out') zoomAt(1 / 1.25); if (v === 'fit') fit(); if (v === 'real') realSize();
        if (v === 'hand') { P.hand = !P.hand; }
        if (v === 'wrap') { P.wrap = !P.wrap; say(P.wrap ? '🔁 이어그리기 : 오른쪽 끝을 넘으면 왼쪽에서 이어져요' : '이어그리기 끔'); }
        if (v === 'guide') { P.gdOn = !P.gdOn; say(P.gdOn ? '📏 종이 위 · 왼쪽 눈금에서 끌면 안내선 · 종이 밖으로 끌면 빼요' : '📏 안내선 숨김', 1800); }
        if (v === 'grid') P.grid = !P.grid; if (v === 'sym') { const S = [[false, 0], [true, 0], [false, 2], [false, 4], [false, 6], [false, 8]], i = S.findIndex(q => q[0] === !!P.sym && q[1] === (P.symN || 0)), n = S[(i + 1) % S.length]; P.sym = n[0]; P.symN = n[1];
            say(P.sym ? '⇋ 대칭 : 왼쪽 · 오른쪽에 같이 그려져요' : P.symN ? `🌸 만화경 ${P.symN}조각 : 돌리고 뒤집어 같이 그려져요` : '대칭 끔'); const b = document.querySelector('.pp-view [data-v="sym"]'); if (b) b.textContent = P.symN ? `🌸 만화경 ${P.symN}` : '⇋ 대칭'; }
        viewFlags(true); drawOv();
    }
    const toDoc0 = e => { const E = $('ppStage'), s = E.getBoundingClientRect(); return PaperView.inv(P, e.clientX - s.left - E.clientLeft, e.clientY - s.top - E.clientTop); };   // 돌려도 맞아요 (js/paperview.js)
    const toDoc = e => { const p = toDoc0(e); return !P.gsel && gmOn(P.cur) ? gmInv(P.cur.gm, p) : p; };   // 🔗 배치된 레이어를 고칠 때 = 그 레이어 자리로   // 돌려도 맞아요 (js/paperview.js)
    const scale = () => PaperView.K(P);   // 화면 px / 종이 px
    const toScr = p => PaperView.fwd(P, p.x, p.y);

    /* ================= 그리기 (합치기) ================= */
    let raf = 0;
    function renderAll() { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; render(); drawOv(); thumbsSoon(); if (P.cut && P.cut.on && !P.drag) cutSoon(); }); }
    let clipC = null, clipH = null;
    function clipTo(img, base, R) {                                            // 📎 클리핑 = 아래 레이어 그림 모양 안에만 (base 와 같은 공간 · R = 🔍 선명하게 보기)
        let c = R ? clipH : clipC; if (!c || c.width !== base.width || c.height !== base.height) { c = mkCv(base.width, base.height); if (R) { c._hi = 1; clipH = c; } else clipC = c; } const x = c.getContext('2d');
        x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, c.width, c.height); spDraw(x, img, 0, 0, R); x.globalCompositeOperation = 'destination-in'; x.drawImage(base, 0, 0); x.globalCompositeOperation = 'source-over'; return c;
    }
    /* 🔍 선명하게 보기 (도련 12-01 '곡선인데 확대하면 흐려요') : 화면 = 종이 크기 캔버스(ppCv)를 CSS 로 키워요 → 확대하면 흐려요
       → 보이는 곳만 화면 해상도(× 기기 배율)로 다시 그린 캔버스 ppHi 를 위에 · ✒️ 곡선 레이어 = 그 배율로 새로 그려 늘 선명 · 그림 레이어 = 원래 그림이라 키우기만
       · 겹 그림 ppOv (점 · 손잡이) 도 같은 칸 · ppCv 는 그대로 (좌표 · 미리보기 · 저장은 종이 크기) · R = { x, y 종이 px · w, h 캔버스 px · s 배율 } */
    function spDraw(cx, img, dx, dy, R) {                                      // 종이 좌표 그림 → 이 공간 (R 없으면 그대로 · R = 화면 배율로 · _hi = 이미 화면 공간)
        if (R && !img._hi) { cx.save(); cx.setTransform(R.s, 0, 0, R.s, -R.x * R.s, -R.y * R.s); cx.drawImage(img, dx || 0, dy || 0); cx.restore(); }
        else cx.drawImage(img, (dx || 0) * (R ? R.s : 1), (dy || 0) * (R ? R.s : 1));
    }
    function hiBox(all) {                                                      // 🔍 보이는 종이 칸 (기기 픽셀에 맞춰) · 못 재면 null · all = 종이 밖까지 보이는 칸 다 (손잡이 · 틀 = 종이와 상관없이 · 도련 12-21)
        const st = $('ppStage'), cv = $('ppCv'); if (!st || !cv || !P.W || P.rot) return null;   // 돌린 종이 = 큰 칸 그림 안 써요
        const rs = st.getBoundingClientRect(), rd = cv.getBoundingClientRect(); if (rd.width < 1 || rs.width < 1) return null;
        const dpr = window.devicePixelRatio || 1, k = rd.width / P.W; let s = k * dpr;
        const x0 = Math.max(all ? -1e9 : 0, (rs.left - rd.left) / k), y0 = Math.max(all ? -1e9 : 0, (rs.top - rd.top) / k), x1 = Math.min(all ? 1e9 : P.W, (rs.right - rd.left) / k), y1 = Math.min(all ? 1e9 : P.H, (rs.bottom - rd.top) / k); if (x1 <= x0 || y1 <= y0) return null;
        const big = (x1 - x0) * (y1 - y0) * s * s; if (big > 12e6) s *= Math.sqrt(12e6 / big);   // 아주 큰 화면 = 가볍게
        const ox = rd.left * dpr, oy = rd.top * dpr, dl = Math.floor(ox + x0 * s), dt = Math.floor(oy + y0 * s), w = Math.max(1, Math.ceil(ox + x1 * s) - dl), h = Math.max(1, Math.ceil(oy + y1 * s) - dt);
        return { x: (dl - ox) / s, y: (dt - oy) / s, w, h, s };
    }
    function hiPlace(c, R) {                                                   // 캔버스를 보이는 칸에 (종이 좌표 · 부모가 확대해 줘요)
        if (c.width !== R.w) c.width = R.w; if (c.height !== R.h) c.height = R.h;
        Object.assign(c.style, { left: R.x + 'px', top: R.y + 'px', width: R.w / R.s + 'px', height: R.h / R.s + 'px', right: 'auto', bottom: 'auto' });
    }
    function layerHi(L, R) {                                                   // ✒️ 곡선 레이어 = 화면 배율로 새로 (바뀌었거나 칸이 바뀔 때만) · 그 밖 = 종이 크기 그림 그대로
        const img = layerImg(L); if (L.type !== 'vec') return img;
        const key = [L._ver, R.x, R.y, R.w, R.h, R.s, !!(P.drag && P.drag.anchor), L.gm ? L.gm.join(':') : ''].join(); if (L._hc && L._hk === key) return L._hc;
        const c = L._hc && L._hc.width === R.w && L._hc.height === R.h ? L._hc : mkCv(R.w, R.h), x = c.getContext('2d'); c._hi = 1;
        if (L.gsh) { if (gmOn(L)) return img; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, R.w, R.h); gsPaint(x, L, R); L._hc = c; L._hk = key; return c; }   // ⚡ 모양 = 화면 배율로 셰이더가 바로 (선명해요)
        x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, R.w, R.h); x.setTransform(R.s, 0, 0, R.s, -R.x * R.s, -R.y * R.s); if (gmOn(L)) x.transform(...L.gm);
        L.shapes.forEach(s => drawShape(x, s)); L._hc = c; L._hk = key; return c;
    }
    function compose(x, withStroke, R) {                                      // R = 🔍 화면 공간 (보이는 곳만 · 화면 배율) · 없으면 종이 크기
        const W = R ? R.w : P.W, H = R ? R.h : P.H, put = (img, dx, dy) => spDraw(x, img, dx, dy, R), vis = P.layers.filter(l => l.vis && l.type !== 'paper');
        x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); let base = null;
        const pp = P.layers.find(l => l.type === 'paper'); if ((!pp || !pp.vis) && P.cut && P.cut.on && P.cutImg) put(P.cutImg);   // ✂️ 종이를 꺼도 칼선은 그림 밑에 (도련 11-20 : 종이 끄고 흰 테두리가 안 보였어요)
        for (const L of P.layers) {
            if (!L.vis) continue;
            if (L.type === 'paper') { x.globalAlpha = L.op; x.globalCompositeOperation = L.blend; put(layerImg(L)); if (P.cut && P.cut.on && P.cutImg) { x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; put(P.cutImg); } continue; }
            if (withStroke && L === P.liveL) continue;                     // 🎬 움직이는 블록 레이어 = 위 진짜 css 가 보여요
            const ev = envOn(L); let img = ev ? envImg(L) : R ? layerHi(L, R) : layerImg(L);
            if (withStroke && L === P.cur && P.drag && P.drag.stroke) img = gmImg(L, strokePreview(L));
            if (withStroke && L === P.cur && P.fl && gmOn(L)) { const t = mkCv(P.W, P.H), tx = t.getContext('2d'); tx.drawImage(layerImg0(L), 0, 0); tx.drawImage(P.fl.cv, P.fl.dx, P.fl.dy); img = gmImg(L, t); }
            else if (withStroke && L === P.cur && P.fl) { const t = R ? (tmpH = tmpH && tmpH.width === W && tmpH.height === H ? tmpH : Object.assign(mkCv(W, H), { _hi: 1 })) : tmp(); const tx = t.getContext('2d'); tx.clearRect(0, 0, W, H); spDraw(tx, img, 0, 0, R); spDraw(tx, P.fl.cv, P.fl.dx, P.fl.dy, R); img = t; }
            if (withStroke && L === P.cur && P.drag && P.drag.moveL) { x.globalAlpha = L.op; x.globalCompositeOperation = L.blend; put(img, P.drag.dx, P.drag.dy); continue; }
            const nx = vis[vis.indexOf(L) + 1];                             // 바로 위 레이어가 📎 클리핑일 때만 모양을 남겨요
            if (L.clip && base) img = clipTo(img, base, R); else if (!L.clip) { base = null; if (nx && nx.clip) { const k = R ? '_bh' : '_bc'; if (!L[k] || L[k].width !== W || L[k].height !== H) L[k] = Object.assign(mkCv(W, H), R ? { _hi: 1 } : {}); const bx = L[k].getContext('2d'); bx.clearRect(0, 0, W, H); spDraw(bx, img, 0, 0, R); base = L[k]; } }
            x.globalAlpha = L.op; x.globalCompositeOperation = L.blend; put(img);
        }
        x.restore();
    }
    let tmpH = null;
    function renderHi() {                                                     // 🔍 선명하게 보기 : 곡선 레이어가 보이고 화면이 종이보다 촘촘할 때만 (그 밖 = ppCv 그대로)
        const h = $('ppHi'), c = $('ppCv'); if (!h || !c) return; clearTimeout(hiT);
        const R = hiBox(), on = !!R && R.s > 1.02 && P.layers.some(l => l.vis && l.type === 'vec' && l.shapes && l.shapes.length);
        if (!on) { if (!h.hidden) { h.hidden = true; h.width = h.height = 1; } c.style.visibility = ''; return; }
        hiPlace(h, R); compose(h.getContext('2d'), true, R); h.hidden = false; c.style.visibility = 'hidden';
    }
    let hiT = 0;
    function hiSoon() { const h = $('ppHi'), c = $('ppCv'); if (h && c && !h.hidden) c.style.visibility = ''; clearTimeout(hiT); hiT = setTimeout(renderAll, 90); }   // 옮기거나 키우는 동안 = 밑 그림도 보여요 · 멈추면 다시 선명하게
    function render() {
        const c = $('ppCv'); if (!c) return; if (!P.envTk) { P.envV = (P.envV || 0) + 1; envLoop(); } compose(c.getContext('2d'), true); renderHi();
        const dc = $('ppDoc'), pp = P.layers.find(l => l.type === 'paper'); if (dc) dc.classList.toggle('pp-clear', !!pp && (!pp.vis || pp.op < 1));   /* 투명도를 낮춰도 바둑판이 비쳐요 (도련 11-20 : 하얀 바탕이라 안 바뀐 것 같았어요) */   // 👁 종이를 끄면 = 투명 바탕 (바둑판 · 도련 11-20)
        if (P.kind === 'tape') { ['ppGhL', 'ppGhR'].forEach(id => { const g = $(id); if (g) { const x = g.getContext('2d'); x.clearRect(0, 0, P.W, P.H); x.drawImage(c, 0, 0); } }); tapePvSoon(); }   // 🎀 양옆 = 이어지는 칸 (흐리게)
    }
    let tpvT = 0;
    function tapePvSoon() { clearTimeout(tpvT); tpvT = setTimeout(tapePv, 160); }
    function tapePv() {                                                        // 🎀 오른쪽 미리보기 = 진짜 테이프 모양 (지그재그 끝 · 반투명)
        const el = $('ppTapePv'), cv = $('ppCv'); if (!el || !cv || typeof tapeUrl !== 'function') return;
        const c = mkCv(Math.max(1, Math.round(64 * P.W / P.H)), 64); c.getContext('2d').drawImage(cv, 0, 0, c.width, c.height);
        el.style.backgroundImage = tapeBg(c.toDataURL('image/png'));
    }
    function tapeBg(u) { const h = 34, w = h * P.W / P.H; return `url("${tapeUrl({ id: 'pv', name: '', bg: 'none', w, h, p: (window.svgNest && svgNest(u, w, h, 'tv')) || `<image href="${u}" width="${w}" height="${h}" preserveAspectRatio="none"/>` })}")`; }   // 🎬 움직이는 한 칸이면 움직이는 그대로   // 🎀 진짜 테이프 모양 (지그재그 끝 · 반투명 · 한 칸이 쭉 이어져요)
    let tmpCv = null; const tmp = () => (tmpCv && tmpCv.width === P.W && tmpCv.height === P.H) ? tmpCv : (tmpCv = mkCv(P.W, P.H));
    let tmp2 = null; const tmpB = () => (tmp2 && tmp2.width === P.W && tmp2.height === P.H) ? tmp2 : (tmp2 = mkCv(P.W, P.H));
    let tmpGc = null; const tmpG = () => (tmpGc && tmpGc.width === P.W && tmpGc.height === P.H) ? tmpGc : (tmpGc = mkCv(P.W, P.H));
    let grainPat = null;
    function grain() {                                                         // ✏️ 연필 종이 결 (종이에 붙어 있어요 · 같은 자리는 같은 결 · 도련 12-16)
        if (grainPat) return grainPat; const N = 192, c = mkCv(N, N), x = c.getContext('2d'), id = x.createImageData(N, N), v = new Float32Array(N * N);
        for (let i = 0; i < N * N; i++) v[i] = Math.random();
        for (let y = 0; y < N; y++) for (let X = 0; X < N; X++) { const i = y * N + X, a = (v[i] * 2 + v[y * N + (X + 1) % N] + v[((y + 1) % N) * N + X]) / 4, t = Math.max(0, Math.min(1, (a - .22) / .55)); id.data[i * 4 + 3] = Math.round(255 * (.18 + .82 * t)); }
        x.putImageData(id, 0, 0); return (grainPat = c);
    }
    function strokeImg(d) {                                                    // 붓 자국 그대로 · ✏️ 연필이면 종이 결을 입혀요
        if (!d.B.grain) return d.cv; const g = tmpG(), x = g.getContext('2d'); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, P.W, P.H); x.drawImage(d.cv, 0, 0);
        x.globalCompositeOperation = 'destination-in'; x.fillStyle = x.createPattern(grain(), 'repeat'); x.fillRect(0, 0, P.W, P.H); x.globalCompositeOperation = 'source-over'; return g;
    }
    function strokePreview(L) {
        const d = P.drag, t = tmpB(), x = t.getContext('2d'); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, P.W, P.H); x.drawImage(L.cv, 0, 0);
        if (d.erase) { x.globalCompositeOperation = 'destination-out'; x.drawImage(d.cv, 0, 0); }
        else { x.globalAlpha = d.alpha; x.globalCompositeOperation = d.comp; x.drawImage(strokeImg(d), 0, 0); }
        x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; return t;
    }
    /* 겹 그림 (격자 · 대칭선 · 올가미 · 점 · 손잡이) */
    function drawOv() {
        fltKnobs();
        const c = $('ppOv'); if (!c) return; const x = c.getContext('2d'), k = 1 / Math.max(.05, scale()), R = hiBox(true);   // 🔍 점 · 손잡이도 화면 배율로 (보이는 칸 · 종이 밖까지)
        if (R) { hiPlace(c, R); x.setTransform(R.s, 0, 0, R.s, -R.x * R.s, -R.y * R.s); } else { if (c.width !== P.W) c.width = P.W; if (c.height !== P.H) c.height = P.H; Object.assign(c.style, { left: '', top: '', width: '', height: '', right: '', bottom: '' }); x.setTransform(1, 0, 0, 1, 0, 0); } if (R) x.clearRect(R.x, R.y, R.w / R.s, R.h / R.s); else x.clearRect(0, 0, P.W, P.H);
        gdDraw(x, k);   // 📏 안내선 = 늘 종이 자리
        if (P.mode === 'flt') { sfPnDraw(x); sfPthDraw(x, k); sfEmDraw(x, k); sfWxDraw(x, k); }   // ✏️ 고치는 길 = 점선 + 점
        if (P.gsel) { grpOv(x, k); return; } if (gmOn(P.cur)) x.transform(...P.cur.gm);   // 🔗 묶음 틀만 · 배치된 레이어 = 점 · 손잡이도 그 자리에
        if (P.mode === 'px' && P.tool === 'dot' && dotS() >= 6) { const s = dotS(); x.save(); x.strokeStyle = 'rgba(224,120,154,.35)'; x.lineWidth = k; x.beginPath(); for (let i = s; i < P.W; i += s) { x.moveTo(i, 0); x.lineTo(i, P.H); } for (let j = s; j < P.H; j += s) { x.moveTo(0, j); x.lineTo(P.W, j); } x.stroke(); x.restore(); }   // 🟪 도트 칸 줄
        if (P.grid) { x.strokeStyle = 'rgba(107,68,56,.14)'; x.lineWidth = k; for (let i = 50; i < P.W; i += 50) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, P.H); x.stroke(); } for (let j = 50; j < P.H; j += 50) { x.beginPath(); x.moveTo(0, j); x.lineTo(P.W, j); x.stroke(); } }
        const dg = isShp() && !P.xsel && dtSt();   // 🟪 도트 = 기준선은 모눈 가운데에 (dtGrid)
        if (P.symN && !dg) { x.save(); x.strokeStyle = 'rgba(255,111,145,.55)'; x.setLineDash([8 * k, 6 * k]); x.lineWidth = 1.5 * k; const R = Math.hypot(P.W, P.H); for (let i = 0; i < P.symN * 2; i++) { const a = i * Math.PI / P.symN; x.beginPath(); x.moveTo(P.W / 2, P.H / 2); x.lineTo(P.W / 2 + Math.cos(a) * R, P.H / 2 + Math.sin(a) * R); x.stroke(); } x.restore(); }
        if (P.drag && P.drag.gradPv) { x.save(); x.strokeStyle = '#4aa8ff'; x.lineWidth = 2 * k; x.setLineDash([6 * k, 4 * k]); x.beginPath(); x.moveTo(P.drag.a.x, P.drag.a.y); x.lineTo(P.drag.b.x, P.drag.b.y); x.stroke(); x.setLineDash([]); x.fillStyle = gradHex('a'); x.beginPath(); x.arc(P.drag.a.x, P.drag.a.y, 7 * k, 0, 7); x.fill(); x.stroke(); x.restore(); }
        if (P.sym && !dg) { x.strokeStyle = 'rgba(74,168,255,.6)'; x.setLineDash([8 * k, 6 * k]); x.lineWidth = 1.5 * k; x.beginPath(); x.moveTo(P.W / 2, 0); x.lineTo(P.W / 2, P.H); x.stroke(); x.setLineDash([]); }
        if (P.lasso && P.lasso.length > 1) { x.setLineDash([6 * k, 5 * k]); x.strokeStyle = '#4aa8ff'; x.lineWidth = 1.6 * k; x.beginPath(); P.lasso.forEach((p, i) => i ? x.lineTo(p.x, p.y) : x.moveTo(p.x, p.y)); x.stroke(); x.setLineDash([]); }
        if (P.fl) { if (window.XForm && (P.tool === 'lasso' || P.tool === 'move')) XForm.draw(x, flFrame(), k); else { x.setLineDash([6 * k, 5 * k]); x.strokeStyle = '#4aa8ff'; x.lineWidth = 1.6 * k; const b = P.fl.box; x.strokeRect(b.x + P.fl.dx, b.y + P.fl.dy, b.w, b.h); x.setLineDash([]); } }   // 🕹 조절 틀
        if (P.mode === 'vec') vecOv(x, k);
        if (isShp()) { if (cbSt()) cbDo(() => vecOv(x, k)); else shpOv(x, k); }   // 〰 곡선 블록이 펼쳐져 있으면 = 그 블록의 점 · 손잡이
    }
    /* ================= 🖌️ 그림 붓 ================= */
    function brushOf() {                                                       // 지금 도구 → 붓 설정
        const t = P.tool, b = t === 'brush' ? P.brush : t === 'pencil' ? 'pencil' : t === 'dot' ? 'pixel' : t === 'marker' ? 'hi' : t === 'air' ? 'air' : t === 'erase' ? 'erase' : t === 'stamp' ? 'stamp' : 'round';
        const R = { pencil: { hard: 1, sp: .15, min: .6, grain: 1 }, round: { sp: .1, taper: 1 }, water: { a: .1, sp: .08, soft: 1 }, crayon: { tex: 1, sp: .2 }, hi: { flat: 1, comp: 'multiply', a: .55, sp: .08, pool: 1 }, glit: { sp: .12, glit: 1 }, air: { air: 1 }, erase: { sp: .1 }, stamp: { stamp: 1, sp: 1.5 }, pixel: { pix: 1, sp: .3 } }[b] || {};
        return Object.assign({ k: b }, R);
    }
    /* 🖼 내 그림 스탬프 (도련 12-16 '자신이 그린걸 스템프로 찍을 수 있었으면') : ➰ 올가미로 떼어 낸 그림 · 없으면 고른 레이어 그림 → 스탬프 · 이 기기에 기억 (앱 안 · 8개까지) */
    const MYST_K = 'malang_pp_mystamps';
    function myStamps() { if (P.myStamps) return P.myStamps; P.myStamps = []; try { (JSON.parse(localStorage.getItem(MYST_K) || '[]')).forEach(q => { const m = { id: q.id, u: q.u, c: null }; const im = new Image(); im.onload = () => { const c = mkCv(im.width, im.height); c.getContext('2d').drawImage(im, 0, 0); m.c = c; if (P.tool === 'stamp') paintTools(); }; im.src = q.u; P.myStamps.push(m); }); } catch (e) { } return P.myStamps; }
    function myStampKeep() { try { localStorage.setItem(MYST_K, JSON.stringify(myStamps().map(m => ({ id: m.id, u: m.u })))); } catch (e) { say('🖼 이 기기에 기억할 자리가 모자라요 · 지금만 쓸 수 있어요'); } }
    function myStampUI() {
        const M = myStamps();
        return `<h4>🖼 내 그림 스탬프</h4><div class="pp-chips pick pp-myst">${M.map(m => `<button type="button" data-stk="my${m.id}" class="${P.stampK === 'my' + m.id ? 'on' : ''}" title="내 그림 스탬프">${m.u ? `<img src="${m.u}" alt="">` : '…'}<i data-stdel="${m.id}" title="지우기">✕</i></button>`).join('')}<button type="button" data-stmk="1" class="pp-mystmk">＋ 내 그림으로 만들기</button>${M.length ? `<button type="button" data-sttint="1" class="${P.stampTint ? 'on' : ''}">🎨 고른 색으로 찍기</button>` : ''}</div>`;
    }
    function myStampMake() {
        const f = P.fl, src = f ? f.cv : P.flStamp ? P.flStamp : (P.cur && P.cur.type !== 'paper' ? layerImg(P.cur) : null); if (!src) { say('🖼 그림을 그린 레이어를 고르거나 ➰ 올가미로 떼어 내요'); return; }
        const W = src.width, H = src.height, dt = src.getContext ? src.getContext('2d').getImageData(0, 0, W, H).data : null; if (!dt) return;
        let x0 = W, y0 = H, x1 = -1, y1 = -1; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (dt[(y * W + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
        if (x1 < 0) { say('🖼 그린 그림이 없어요'); return; }
        const w = x1 - x0 + 1, h = y1 - y0 + 1, k = Math.min(1, 256 / Math.max(w, h)), c = mkCv(Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k))); c.getContext('2d').drawImage(src, x0, y0, w, h, 0, 0, c.width, c.height);
        const M = myStamps(), id = Date.now() % 1e9; M.unshift({ id, c, u: c.toDataURL('image/png') }); M.splice(8); myStampKeep();
        if (f) commitFloat(); P.flStamp = null; P.stampK = 'my' + id; if (P.tool !== 'stamp') setTool('stamp'); paintTools(); say('🖼 내 그림 스탬프를 만들었어요 · 종이를 눌러 찍어요');
    }
    function myStampDel(id) { const M = myStamps(), i = M.findIndex(m => m.id === id); if (i < 0) return; M.splice(i, 1); myStampKeep(); if (P.stampK === 'my' + id) P.stampK = 'heart'; paintTools(); }
    function myTint(m, col) { if (m.tc && m.tcol === col) return m.tc; const c = mkCv(m.c.width, m.c.height), x = c.getContext('2d'); x.drawImage(m.c, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height); m.tc = c; m.tcol = col; return c; }
    function stampPath(k) {                                                    // ⭐ 스탬프 모양 (반지름 1)
        const q = new Path2D();
        if (k === 'heart') { q.moveTo(0, .9); q.bezierCurveTo(-1.3, -.05, -.9, -1.15, 0, -.45); q.bezierCurveTo(.9, -1.15, 1.3, -.05, 0, .9); }
        else if (k === 'star') for (let i = 0; i < 10; i++) { const rr = i % 2 ? .45 : 1, a = -Math.PI / 2 + i * Math.PI / 5; q.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
        else if (k === 'spark') for (let i = 0; i < 8; i++) { const rr = i % 2 ? .22 : 1, a = -Math.PI / 2 + i * Math.PI / 4; q.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
        else if (k === 'flower') { for (let i = 0; i < 5; i++) { const a = i * 2 * Math.PI / 5; q.moveTo(Math.cos(a) * .55 + .42, Math.sin(a) * .55); q.arc(Math.cos(a) * .55, Math.sin(a) * .55, .42, 0, 7); } }
        else if (k === 'drop') { q.moveTo(0, -1); q.bezierCurveTo(.4, -.4, .75, 0, .75, .3); q.arc(0, .3, .75, 0, Math.PI); q.bezierCurveTo(-.75, 0, -.4, -.4, 0, -1); }
        else q.arc(0, 0, 1, 0, 7);
        q.closePath(); return q;
    }
    const dotS = () => Math.max(2, Math.round(P.size / 2) * 2);   // 🟪 도트 한 칸 크기
    function dab(x, px, py, r, B, col) {
        if (B.pix) { const s = dotS(), X = Math.floor(px / s) * s, Y = Math.floor(py / s) * s; x.globalAlpha = 1; x.fillStyle = col; x.fillRect(X, Y, s, s); return; }   // 👾 픽셀 아트 = 칸에 딱 · 번짐 없이
        if (B.stamp && /^my/.test(P.stampK || '')) { const m = (P.myStamps || []).find(q => 'my' + q.id === P.stampK); if (m && m.c) { const j = P.stampJ !== false, k = j ? .7 + Math.random() * .5 : 1, c = m.c, f = 2 * r * k / Math.max(c.width, c.height); x.save(); x.translate(px + (j ? (Math.random() - .5) * r : 0), py + (j ? (Math.random() - .5) * r : 0)); x.rotate(j ? (Math.random() - .5) * 1.2 : 0); x.scale(f, f); x.drawImage(P.stampTint ? myTint(m, col) : c, -c.width / 2, -c.height / 2); x.restore(); return; } }   // 🖼 내 그림 스탬프 (도련 12-16 '자신이 그린걸 스템프로') · 🎨 고른 색으로 = 모양만 따서 지금 색
        if (B.stamp) { const j = P.stampJ !== false, k = j ? .6 + Math.random() * .7 : 1; x.save(); x.translate(px + (j ? (Math.random() - .5) * r : 0), py + (j ? (Math.random() - .5) * r : 0)); x.rotate(j ? (Math.random() - .5) * 1.4 : 0); x.scale(r * k, r * k); x.fillStyle = col; x.fill(stampPath(P.stampK || 'heart')); x.restore(); return; }
        if (B.air) { const sf = .35 + .65 * P.soft, fl = P.flow == null ? .12 : P.flow, [R, G, Bc] = hexRgb(col), g = x.createRadialGradient(px, py, r * (1 - sf) * .95, px, py, r);   // 💨 에어 = 포토샵 에어브러시처럼 부드러운 둥근 점을 연하게 · 누르고 있으면 쌓여요 (도련 11-29 · 예전 = 아주 작은 점이 거의 안 보였어요)
            g.addColorStop(0, `rgba(${R},${G},${Bc},${fl})`); g.addColorStop(1, `rgba(${R},${G},${Bc},0)`); x.fillStyle = g; x.beginPath(); x.arc(px, py, r, 0, 6.283); x.fill();
            x.fillStyle = `rgba(${R},${G},${Bc},${Math.min(.9, fl * 3)})`; for (let i = 0, n = 3 + r * .18; i < n; i++) { const a = Math.random() * 6.283, dd = r * (.35 + Math.pow(Math.random(), .6) * .95), s2 = .5 + Math.random() * Math.max(.6, r * .025); x.fillRect(px + Math.cos(a) * dd, py + Math.sin(a) * dd, s2, s2); } return; }   // 💨 가장자리에 고운 입자가 흩날려요 (진짜 에어브러시처럼 · 도련 12-16 '도구 차이')
        if (B.tex) { for (let i = 0; i < Math.max(6, r * 2); i++) { const a = Math.random() * 6.283, d = Math.sqrt(Math.random()) * r; x.globalAlpha = .5 + Math.random() * .5; x.fillStyle = col; x.fillRect(px + Math.cos(a) * d, py + Math.sin(a) * d, 1.4 + Math.random(), 1.4 + Math.random()); } x.globalAlpha = 1; return; }
        if (B.flat) { const sf = P.soft; if (sf > .02) { const [R, G, Bc] = hexRgb(col); const rr = r * (1 + sf * .5); x.save(); x.translate(px, py); x.rotate(-.6); x.scale(.38, 1); const g = x.createRadialGradient(0, 0, rr * (1 - sf) * .95, 0, 0, rr); g.addColorStop(0, col); g.addColorStop(1, `rgba(${R},${G},${Bc},0)`); x.fillStyle = g; x.beginPath(); x.arc(0, 0, rr, 0, 6.283); x.fill(); x.restore(); } else { x.save(); x.translate(px, py); x.rotate(-.6); x.fillStyle = col; x.fillRect(-r * .2, -r, r * .4, r * 2); x.restore(); } return; }   // 🖍 비스듬한 납작 촉 (도련 12-16 · 가로로 그으면 굵고 · 세로로 그으면 가늘어요)   // 🖍 형광펜 끝 · 가장자리 부드럽게 (도련 11-29)
        const soft = B.hard ? 0 : B.soft != null ? B.soft : P.soft;
        if (soft > .02) { const g = x.createRadialGradient(px, py, r * (1 - soft) * .95, px, py, r); const [R, G, Bc] = hexRgb(col); g.addColorStop(0, `rgba(${R},${G},${Bc},${B.a || 1})`); g.addColorStop(1, `rgba(${R},${G},${Bc},0)`); x.fillStyle = g; }
        else { x.globalAlpha = B.a && !B.flat ? B.a : 1; x.fillStyle = col; }
        x.beginPath(); x.arc(px, py, Math.max(.4, r), 0, 6.283); x.fill(); x.globalAlpha = 1;
        if (B.glit && Math.random() < .25) { x.fillStyle = '#fff'; const a = Math.random() * 6.283, d = Math.random() * r * 1.2; star(x, px + Math.cos(a) * d, py + Math.sin(a) * d, 1.5 + Math.random() * 2.5); }
    }
    function star(x, cx, cy, r) { x.beginPath(); for (let i = 0; i < 8; i++) { const rr = i % 2 ? r * .35 : r, a = i * Math.PI / 4; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } x.closePath(); x.fill(); }
    function brushPreview(c, k) {
        const x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); const save = P.brush; P.brush = k; const t = P.tool; P.tool = 'brush'; const B = brushOf(); P.tool = t; P.brush = save;
        const s = mkCv(c.width, c.height), sx = s.getContext('2d'), col = { pencil: '#5b3f4a', round: '#ff5d8f', water: '#4aa8ff', crayon: '#ff9a3c', hi: '#ffd23f', glit: '#9b7bff' }[k];
        let last = null; for (let i = 0; i <= 60; i++) { const tt = i / 60, px = 12 + tt * 136, py = 26 + Math.sin(tt * 6.283) * 12, r = k === 'pencil' ? 1.4 : k === 'hi' ? 7 : 5;
            if (last) { const d = Math.hypot(px - last[0], py - last[1]), n = Math.max(1, Math.ceil(d / Math.max(.6, r * (B.sp || .12)))); for (let j = 1; j <= n; j++) dab(sx, last[0] + (px - last[0]) * j / n, last[1] + (py - last[1]) * j / n, r, B, col); } last = [px, py]; }
        x.globalAlpha = B.a && B.comp ? B.a : 1; x.drawImage(s, 0, 0);
    }
    function strokeStart(e, p) {
        pxAuto(); const L = P.cur; if (!canPaint(L)) return false;
        if (P.tool === 'smudge') { histPx(L); P.drag = { smudge: 1, last: p, pen: e.pointerType === 'pen' }; smudgeTo(p, e.pressure); return true; }   // 👆 문지르기 = 레이어 위 색을 끌고 가요
        const B = brushOf(), cv = tmp(); const x = cv.getContext('2d'); x.clearRect(0, 0, P.W, P.H);
        histPx(L);
        P.drag = { stroke: 1, B, cv, last: p, sm: { x: p.x, y: p.y }, erase: B.k === 'erase' || (!!B.pix && !!P.dotEr), alpha: P.op * (B.comp ? (B.a || 1) : 1), comp: L.aLock ? 'source-atop' : (B.comp || 'source-over'), pen: e.pointerType === 'pen', p0: { x: p.x, y: p.y }, pts: P.qshape !== false && ['brush', 'pencil', 'marker'].includes(P.tool) && !B.pix ? [{ x: p.x, y: p.y }] : null };
        stroke(p, e.pressure);
        if (B.air) P.drag.airT = setInterval(() => { if (P.drag && P.drag.stroke) { airDab(P.drag.sm); renderAll(); } }, 40);
        return true;
    }
    function symPts(px, py, cx = P.W / 2, cy = P.H / 2) {                        // ⇋ 좌우 · 🌸 만화경 (돌리고 뒤집기) = 같이 그릴 자리
        const o = []; if (P.sym) o.push([2 * cx - px, py]);
        if (P.symN) { const n = P.symN; for (let i = 0; i < n; i++) { const a = i * 2 * Math.PI / n, co = Math.cos(a), si = Math.sin(a); [[px, py], [2 * cx - px, py]].forEach(([u, v], m) => { if (!i && !m) return; const dx = u - cx, dy = v - cy; o.push([cx + dx * co - dy * si, cy + dx * si + dy * co]); }); } }
        return o;
    }
    function symShps(s) {                                                      // ⇋ 🌸 곡선 길 → 같이 그릴 길 (점 · 손잡이 같이)
        if (!s || s.k !== 'path') return []; return symPts(0, 0).map((_, j) => { const T = q => { if (!q) return null; const a = symPts(q.x, q.y)[j]; return { x: a[0], y: a[1] }; }, c = clone(s); c.id = uid++; c.pts = s.pts.map(a => Object.assign(T(a), { hi: T(a.hi), ho: T(a.ho), sm: a.sm })); return c; });
    }
    function symAdd(L, s) { if (L && L.shapes && L.shapes.includes(s)) L.shapes.push(...symShps(s)); }
    function airDab(p) { const d = P.drag, x = d.cv.getContext('2d'), r = Math.max(1, P.size * .6); wdab(x, p.x, p.y, r, d.B, P.color); symPts(p.x, p.y).forEach(([u, v]) => wdab(x, u, v, r, d.B, P.color)); }
    function wdab(x, px, py, r, B, col) {                                      // 🔁 이어그리기 (🎀 테이프) = 끝을 넘은 붓 자국은 반대쪽에도 · 칸이 이어져 보여요
        dab(x, px, py, r, B, col);
        if (!P.wrap) return; const m = r * 1.4 + 2;
        if (px < m) dab(x, px + P.W, py, r, B, col); if (px > P.W - m) dab(x, px - P.W, py, r, B, col);
    }
    function smudgeTo(p, pressure) {                                           // 👆 문지르기 (도련 12-16 '문지른다는 느낌') : 포토샵 손가락 도구처럼 = 손끝에 묻은 색 (투명도 같이) 을 끌고 가며 · 지나가는 자리의 원래 색이 손끝에 섞여서 점점 옅어져요
        const d = P.drag, L = P.cur, lx = L.cv.getContext('2d'), r = Math.max(3, P.size / 2), D = Math.ceil(r * 2) + 1, a = d.last, dd = Math.hypot(p.x - a.x, p.y - a.y), sp = Math.max(.7, r * .08), T0 = [];   // 늘 같은 간격으로 (이벤트마다 간격이 달라지면 줄무늬가 생겨요)
        if (!d.carry) T0.push(0); else { let u = sp - (d.rem || 0); for (; u <= dd; u += sp) T0.push(u / Math.max(dd, 1e-6)); d.rem = dd - (u - sp); }
        const k0 = P.smk == null ? .6 : P.smk, k = Math.min(.97, (.45 + .5 * k0) * (d.pen ? .5 + .5 * Math.max(.1, pressure || .5) : 1)), lock = L.aLock;
        if (!d.fall || d.fall.D !== D) { const f = new Float32Array(D * D); for (let y = 0; y < D; y++) for (let x = 0; x < D; x++) { const q = Math.hypot(x - r, y - r) / r; const t = Math.max(0, (q - .45) / .55); f[y * D + x] = q >= 1 ? 0 : 1 - t * t * (3 - 2 * t); } f.D = D; d.fall = f; d.carry = null; }
        const F = d.fall;
        for (const f of T0) { const cx = Math.round(a.x + (p.x - a.x) * f - r), cy = Math.round(a.y + (p.y - a.y) * f - r);
            const img = lx.getImageData(cx, cy, D, D), q = img.data;
            if (!d.carry) { const c = new Float32Array(D * D * 4); for (let j = 0; j < D * D; j++) { const al = q[j * 4 + 3] / 255; c[j * 4] = q[j * 4] * al; c[j * 4 + 1] = q[j * 4 + 1] * al; c[j * 4 + 2] = q[j * 4 + 2] * al; c[j * 4 + 3] = al; } d.carry = c; d.orig = lx.getImageData(0, 0, P.W, P.H).data; continue; }   // 처음 = 누른 자리 색을 손끝에 묻혀요
            const c = d.carry, O = d.orig, W = P.W, H = P.H;
            for (let j = 0; j < D * D; j++) { const w = F[j]; if (!w) continue; const o = j * 4, al = q[o + 3] / 255, pr = q[o] * al, pg = q[o + 1] * al, pb = q[o + 2] * al, t = k * w;
                const nr = pr + (c[o] - pr) * t, ng = pg + (c[o + 1] - pg) * t, nb = pb + (c[o + 2] - pb) * t, na = lock ? al : al + (c[o + 3] - al) * t * (c[o + 3] < .06 && al > .06 ? .3 : 1);   // 손끝 색 → 종이 (세기만큼) · 빈 손끝으로 밀어도 그림이 덜 지워져요
                const X = cx + j % D, Y = cy + ((j / D) | 0), oi = (X >= 0 && Y >= 0 && X < W && Y < H) ? (Y * W + X) * 4 : -1, oa = oi < 0 ? 0 : O[oi + 3] / 255, u = (1 - k) * .16;
                c[o] += ((oi < 0 ? 0 : O[oi] * oa) - c[o]) * u; c[o + 1] += ((oi < 0 ? 0 : O[oi + 1] * oa) - c[o + 1]) * u; c[o + 2] += ((oi < 0 ? 0 : O[oi + 2] * oa) - c[o + 2]) * u; c[o + 3] += ((lock ? al : oa) - c[o + 3]) * u;   // 처음 그림 (문지르기 전) 색이 손끝에 조금씩 묻어요 → 빈 곳으로 갈수록 옅어져요
                const A = lock ? al : na, Z = Math.max(A, .002), dz = Math.random(); if (A > .002) { q[o] = nr / Z + dz - .5; q[o + 1] = ng / Z + dz - .5; q[o + 2] = nb / Z + dz - .5; } q[o + 3] = Math.floor(A * 255 + dz); }   // 🎲 반올림을 흩뜨려서 줄무늬 없이 부드럽게
            lx.putImageData(img, cx, cy); }
        d.last = p; renderAll();
    }
    function qsArm() {                                                         // ✨ 선 정리 : 그리다가 멈추면 (0.6초) 곧은 선 · 부드러운 곡선 · 동그라미로
        const d = P.drag; clearTimeout(d.qsT); if (d.qsDone) return;
        if (!window.Trace1 && !d.qsLoad) { d.qsLoad = 1; trNeed().catch(() => {}); }   // 〰 곡선 맞춤 = js/trace1.js Trace1.fit (트레이싱과 한 벌 · 처음 그릴 때 미리 불러요)
        d.qsT = setTimeout(() => { if (P.drag !== d || !d.pts || d.pts.length < 6) return; const A = d.pts, f = A[0], l = A[A.length - 1];
            let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; A.forEach(q => { x0 = Math.min(x0, q.x); y0 = Math.min(y0, q.y); x1 = Math.max(x1, q.x); y1 = Math.max(y1, q.y); });
            const diag = Math.hypot(x1 - x0, y1 - y0) || 1, closed = Math.hypot(l.x - f.x, l.y - f.y) < diag * .2, P2 = [];
            const len = Math.hypot(l.x - f.x, l.y - f.y) || 1, sd = A.map(q => ((q.x - f.x) * (l.y - f.y) - (q.y - f.y) * (l.x - f.x)) / len), dev = Math.max(...sd.map(Math.abs));   // 곧은 선에서 얼마나 벗어났나 (± = 어느 쪽)
            let bend = 0, dir = 0, ext = 0; const hy = dev * .25; sd.forEach(v => { if (!dir) { if (Math.abs(v - ext) > hy) { dir = Math.sign(v - ext); ext = v; } return; } if ((v - ext) * dir > 0) ext = v; else if (Math.abs(v - ext) > hy) { bend++; dir = -dir; ext = v; } });   // 굽은 곳 수 (작은 떨림은 빼고)
            const curve = !closed && dev > Math.max(6, len * .04) && bend <= 2;       // 크게 휘었고 굽은 곳이 1 (활) · 2 (S) 개면 = 부드러운 곡선 · 더 많이 왔다 갔다 = 떨린 곧은 선 (도련 11-29)
            if (curve && !window.Trace1) return;                                       // 엔진을 아직 못 받았으면 그대로 둬요
            if (curve) {
                const QK = P.qsK || 5, S = A.map((q, i) => { const k = Math.min(Math.max(1, Math.round(QK * .6)), i, A.length - 1 - i); let x = 0, y = 0; for (let j = -k; j <= k; j++) { x += A[i + j].x; y += A[i + j].y; } return [x / (2 * k + 1), y / (2 * k + 1)]; });   // 떨림 고르기 (끝은 그대로)
                const at = i => S[Math.max(0, Math.min(S.length - 1, i))], m = Math.min(6, S.length >> 2) || 1, U = Trace1.unit;
                const segs = Trace1.fit(S, U([at(m)[0] - S[0][0], at(m)[1] - S[0][1]]), U([at(S.length - 1 - m)[0] - S[S.length - 1][0], at(S.length - 1 - m)[1] - S[S.length - 1][1]]), Math.max(2, diag * .04 * Math.pow(2, (QK - 5) / 2.5)));   // ✨ 정리 세기 1 = 그린 대로 · 10 = 아주 매끈하게 (도련 11-29)
                segs.forEach(c => { for (let i = 0; i <= 30; i++) { const t = i / 30, u = 1 - t; P2.push({ x: u * u * u * c[0][0] + 3 * u * u * t * c[1][0] + 3 * u * t * t * c[2][0] + t * t * t * c[3][0], y: u * u * u * c[0][1] + 3 * u * u * t * c[1][1] + 3 * u * t * t * c[2][1] + t * t * t * c[3][1] }); } });
            } else if (closed) { let cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rx = (x1 - x0) / 2, ry = (y1 - y0) / 2; if (Math.abs(rx - ry) < Math.max(rx, ry) * .18) rx = ry = (rx + ry) / 2; for (let i = 0; i <= 120; i++) { const t = i / 120 * Math.PI * 2; P2.push({ x: cx + Math.cos(t) * rx, y: cy + Math.sin(t) * ry }); } }
            else for (let i = 0; i <= 60; i++) P2.push({ x: f.x + (l.x - f.x) * i / 60, y: f.y + (l.y - f.y) * i / 60 });
            const x = d.cv.getContext('2d'); x.clearRect(0, 0, P.W, P.H); const r = d.r || P.size / 2;
            for (let i = 1; i < P2.length; i++) { const a = P2[i - 1], b = P2[i], n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / Math.max(.5, r * (d.B.sp || .12)))); for (let j = 1; j <= n; j++) { const xx = a.x + (b.x - a.x) * j / n, yy = a.y + (b.y - a.y) * j / n; wdab(x, xx, yy, r, d.B, d.erase ? '#000' : P.color); symPts(xx, yy).forEach(([u, v]) => wdab(x, u, v, r, d.B, d.erase ? '#000' : P.color)); } }
            d.qsDone = true; say(closed ? '✨ 동그라미로 정리했어요' : curve ? '✨ 부드러운 곡선으로 정리했어요' : '✨ 곧은 선으로 정리했어요', 1000); renderAll(); }, 600);
    }
    function gradApply(a, b) {                                                 // 🌈 그라데이션 채우기
        pxAuto(); const L = P.cur; if (!canPaint(L)) return; histPx(L); const x = L.cv.getContext('2d'), A = [...hexRgb(gradHex('a')), gradO('gradOA')], Z = [...hexRgb(gradHex('b')), gradO('gradOB')];
        const g = (P.gradS || 'linear') === 'radial' ? x.createRadialGradient(a.x, a.y, 0, a.x, a.y, Math.max(2, Math.hypot(b.x - a.x, b.y - a.y))) : x.createLinearGradient(a.x, a.y, b.x, b.y); for (let i = 0; i <= 16; i++) { const t = i / 16, o = A[3] + (Z[3] - A[3]) * t, m = n => o ? Math.round((A[n] * A[3] * (1 - t) + Z[n] * Z[3] * t) / o) : 0; g.addColorStop(t, `rgba(${m(0)},${m(1)},${m(2)},${o})`); }   // 투명한 쪽 색이 번져 보이지 않게 (미리보기 띠와 같게)
        x.save(); if (L.aLock) x.globalCompositeOperation = 'source-atop'; x.fillStyle = g; x.fillRect(0, 0, P.W, P.H); x.restore(); P.dirty = true; renderAll();
    }
    function stroke(p, pressure) {
        const d = P.drag, x = d.cv.getContext('2d'), B = d.B;
        if (d.qsDone) return;
        const s = d.sm, k = 1 - P.stab * .92; s.x += (p.x - s.x) * k; s.y += (p.y - s.y) * k;   // 〰 떨림 보정
        const pr = d.pen && !B.flat ? Math.max(.1, pressure || .5) : 1; let r = Math.max(.5, (B.k === 'pencil' ? Math.max(1, P.size * .35) : P.size / 2) * (d.pen && !B.flat ? .35 + .65 * pr : 1));
        if (B.taper) { const v = Math.hypot(s.x - d.last.x, s.y - d.last.y), R0 = P.size / 2; d.dist = (d.dist || 0) + v; const st = Math.min(1, .15 + .85 * d.dist / Math.max(6, R0 * 4)); if (!d.pen) { const want = Math.max(.4, Math.min(1, 1.15 - v / Math.max(4, R0 * 5))); d.spd = d.spd == null ? want : d.spd + (want - d.spd) * .35; } r = Math.max(.5, r * st * (d.pen ? 1 : d.spd)); }   // 🖌️ 펜처럼 : 시작은 가늘게 들어가고 · 빠르게 그으면 가늘어져요 (클립스튜디오 G펜 입출 · 도련 12-16)
        if (B.air) { const a = d.last, n = Math.max(1, Math.ceil(Math.hypot(s.x - a.x, s.y - a.y) / Math.max(1, P.size * .15))); for (let i = 1; i <= n; i++) airDab({ x: a.x + (s.x - a.x) * i / n, y: a.y + (s.y - a.y) * i / n }); d.last = { x: s.x, y: s.y }; return; }   // 빨리 움직여도 끊기지 않게
        const a = d.last, dd = Math.hypot(s.x - a.x, s.y - a.y), sp = Math.max(.5, r * (B.sp || .12)), n = Math.max(1, Math.ceil(dd / sp));
        for (let i = 1; i <= n; i++) { const xx = a.x + (s.x - a.x) * i / n, yy = a.y + (s.y - a.y) * i / n; wdab(x, xx, yy, r, B, d.erase ? '#000' : P.color); symPts(xx, yy).forEach(([u, v]) => wdab(x, u, v, r, B, d.erase ? '#000' : P.color)); }
        d.last = { x: s.x, y: s.y }; d.r = r; if (d.pts) { d.pts.push({ x: s.x, y: s.y }); qsArm(); }
    }
    function strokeEnd() {
        const d = P.drag, L = P.cur; if (d.airT) clearInterval(d.airT); clearTimeout(d.qsT);
        const x = L.cv.getContext('2d'); x.save();
        if (d.erase) { x.globalCompositeOperation = 'destination-out'; x.drawImage(d.cv, 0, 0); }
        else { x.globalAlpha = d.alpha; x.globalCompositeOperation = d.comp; x.drawImage(strokeImg(d), 0, 0); if (d.B.pool && d.p0) { x.globalAlpha = d.alpha * .45; const pc = tmpG(), px2 = pc.getContext('2d'); px2.clearRect(0, 0, P.W, P.H); const r = d.r || P.size / 2; [d.p0, d.last].forEach(q => dab(px2, q.x, q.y, r * 1.02, d.B, P.color)); x.drawImage(pc, 0, 0); } }   // 🖍 마커 = 시작 · 끝에 잉크가 고여요 (진하게)
        x.restore(); P.drag = null; P.dirty = true; renderAll();
    }
    function pxAuto() {                                                        // 🖌️ 그림 칸에서 처음 그릴 때 = 그림 레이어가 그때 생겨요 (종이 · 그림 레이어 없음)
        if (P.mode !== 'px' || !P.cur || P.cur.type === 'px') return;
        lyAuto('px', {}, '🖌️ 그림 레이어를 만들었어요');
    }
    function lyAuto(t, o, msg) {                                                // 🧭 카테고리에 맞는 레이어가 아니면 = 고른 레이어 바로 위에 새로 (도련 12-24 '카테고리로 어디 있는지 앱이 알아요') · 붙은 효과 위로
        histSt(); P.cur = addLayer(t, lyName(o.lyk || t), Object.assign({}, o, { lyk: undefined })); delete P.cur.lyk; P.dirty = true; paintLayers(); paintProps(); say(msg, 1600); return P.cur;
    }
    function canPaint(L) {
        if (!L) return false;
        if (L.type === 'paper') { say('🧵 종이예요 · 붓은 그림 레이어에 그려요 (그림 레이어를 고르거나 아래 ＋ 그림)', 2600); return false; }
        if (!seen(L)) { say('👁 숨긴 레이어예요 · 눈을 켜 주세요'); return false; }
        if (L.lock) { say('🔒 잠긴 레이어예요'); return false; }
        if (L.type !== 'px') { say((L.type === 'vec' ? (L.shp ? '💠 모양 레이어' : '✒️ 곡선 레이어') : L.type === 'fx' ? '🪄 필터' : L.type === 'photo' ? '📎 사진 레이어' : '🧵 종이') + '예요 · 붓은 그림 레이어에 그려요 (그림 레이어를 고르거나 아래 ＋ 그림)', 2600); return false; }
        return true;
    }
    /* 🪣 채우기 : 보이는 그림 전체를 경계로 (선 따로 · 색 따로 레이어도 돼요) */
    function flood(p) {
        pxAuto(); const L = P.cur; if (!canPaint(L)) return;
        const c = mkCv(P.W, P.H), cx = c.getContext('2d'); compose(cx, false);
        const W = P.W, H = P.H, src = cx.getImageData(0, 0, W, H).data, sx = Math.floor(p.x), sy = Math.floor(p.y); if (sx < 0 || sy < 0 || sx >= W || sy >= H) return;
        const i0 = (sy * W + sx) * 4, r0 = src[i0], g0 = src[i0 + 1], b0 = src[i0 + 2], a0 = src[i0 + 3], tol = 40;
        const same = i => Math.abs(src[i] - r0) + Math.abs(src[i + 1] - g0) + Math.abs(src[i + 2] - b0) + Math.abs(src[i + 3] - a0) <= tol * 2;
        const m = new Uint8Array(W * H), st = [sx, sy];
        while (st.length) { const y = st.pop(), x0 = st.pop(); let x = x0; while (x >= 0 && !m[y * W + x] && same((y * W + x) * 4)) x--; x++; let up = false, dn = false;
            while (x < W && !m[y * W + x] && same((y * W + x) * 4)) { m[y * W + x] = 1;
                if (y > 0) { const q = ((y - 1) * W + x); if (!m[q] && same(q * 4)) { if (!up) { st.push(x, y - 1); up = true; } } else up = false; }
                if (y < H - 1) { const q = ((y + 1) * W + x); if (!m[q] && same(q * 4)) { if (!dn) { st.push(x, y + 1); dn = true; } } else dn = false; }
                x++; } }
        const o = mkCv(W, H), ox = o.getContext('2d'), id = ox.createImageData(W, H), [R, G, B] = hexRgb(P.color);
        for (let j = 0; j < W * H; j++) if (m[j] || (m[j - 1] || m[j + 1] || m[j - W] || m[j + W])) { const k = j * 4; id.data[k] = R; id.data[k + 1] = G; id.data[k + 2] = B; id.data[k + 3] = 255; }   // 1px 넓혀서 선 둘레 틈 없이
        ox.putImageData(id, 0, 0); histPx(L);
        const x = L.cv.getContext('2d'); x.save(); x.globalAlpha = P.op; if (L.aLock) x.globalCompositeOperation = 'source-atop'; x.drawImage(o, 0, 0); x.restore(); P.dirty = true; renderAll();
    }
    function pick(p) { const c = mkCv(P.W, P.H), x = c.getContext('2d'); compose(x, false); const d = x.getImageData(Math.floor(p.x), Math.floor(p.y), 1, 1).data; if (d[3] < 10) return; setColor(rgbHex(d[0], d[1], d[2])); say('💧 이 색을 골랐어요', 900); }
    /* ⬛ 모양 (그림) */
    /* ➰ 올가미 : 둘러싼 곳을 떼어 옮겨요 (✂ 잘라 붙이기 = 새 레이어로) */
    function lassoClose() {
        const L = P.cur, pts = P.lasso; P.lasso = null; if (!pts || pts.length < 4 || !canPaint(L)) { drawOv(); return; }
        let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; pts.forEach(p => { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); });
        histPx(L);
        const fc = mkCv(P.W, P.H), fx = fc.getContext('2d'); fx.beginPath(); pts.forEach((p, i) => i ? fx.lineTo(p.x, p.y) : fx.moveTo(p.x, p.y)); fx.closePath(); fx.save(); fx.clip(); fx.drawImage(L.cv, 0, 0); fx.restore();
        const lx = L.cv.getContext('2d'); lx.save(); lx.globalCompositeOperation = 'destination-out'; lx.beginPath(); pts.forEach((p, i) => i ? lx.lineTo(p.x, p.y) : lx.moveTo(p.x, p.y)); lx.closePath(); lx.fill(); lx.restore();
        P.fl = { cv: fc, src: fc, dx: 0, dy: 0, box: { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }, box0: { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }, T: { s: 1, sx: 1, sy: 1, r: 0, fx: 1, fy: 1, k: 0 }, L }; say('➰ 떼어 냈어요 · 끌어서 옮기기 · 위 막대로 크기 · 돌리기 · 뒤집기 · 기울이기 · 다른 도구를 고르면 붙어요', 2800); renderAll(); paintFloats();
    }
    function liftAll() {                                                        // ✋ 선택 (그림) = 그려진 곳 둘레로 떼어 조절 틀 (올가미 조각과 같은 길 · 도련 12-20)
        const L = P.cur; if (P.fl || !L || L.type !== 'px' || L.lock || !L.cv) return false; const W = L.cv.width, H = L.cv.height, d = L.cv.getContext('2d').getImageData(0, 0, W, H).data;
        let x0 = W, y0 = H, x1 = -1, y1 = -1; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
        if (x1 < 0) return false; histPx(L); const fc = mkCv(P.W, P.H); fc.getContext('2d').drawImage(L.cv, 0, 0); L.cv.getContext('2d').clearRect(0, 0, W, H);
        P.fl = { cv: fc, src: fc, dx: 0, dy: 0, box: { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 }, box0: { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 }, T: { s: 1, sx: 1, sy: 1, r: 0, fx: 1, fy: 1, k: 0 }, L }; renderAll(); paintFloats(); drawOv(); return true; }
    function commitFloat() { const f = P.fl; if (!f) return; P.fl = null; const x = f.L.cv.getContext('2d'); x.drawImage(f.cv, f.dx, f.dy); P.dirty = true; renderAll(); paintFloats(); }
    function flAct(a) {                                                        // ➰ 고른 부분 바꾸기 (원래 그림에서 다시 그려서 흐려지지 않게)
        const f = P.fl; if (!f) return; const T = f.T;
        if (a === 'big') T.s = Math.min(4, T.s * 1.1); if (a === 'small') T.s = Math.max(.1, T.s / 1.1); if (a === 'rl') T.r -= 15; if (a === 'rr') T.r += 15;
        if (a === 'fx') T.fx *= -1; if (a === 'fy') T.fy *= -1; if (a === 'kl') T.k -= 10; if (a === 'kr') T.k += 10; if (a === 'ok') { commitFloat(); return; }
        flApply();
    }
    function flApply() {                                                       // ➰ T (크기 · 가로 세로 배 · 돌기 · 뒤집기 · 기울이기) 대로 원래 그림에서 다시
        const f = P.fl; if (!f) return; const T = f.T, b = f.box0, cx = b.x + b.w / 2, cy = b.y + b.h / 2, M = new DOMMatrix().translate(cx, cy).rotate(T.r).skewX(T.k).scale(T.s * (T.sx || 1) * T.fx, T.s * (T.sy || 1) * T.fy).translate(-cx, -cy);
        const c = mkCv(P.W, P.H), x = c.getContext('2d'); x.setTransform(M); x.drawImage(f.src, 0, 0); f.cv = c;
        const pts = [[b.x, b.y], [b.x + b.w, b.y], [b.x, b.y + b.h], [b.x + b.w, b.y + b.h]].map(([u, v]) => M.transformPoint(new DOMPoint(u, v)));
        const xs = pts.map(q => q.x), ys = pts.map(q => q.y); f.box = { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
        renderAll(); paintFloats();
    }
    const flFrame = () => { const f = P.fl, b = f.box0, T = f.T; return { cx: b.x + b.w / 2 + f.dx, cy: b.y + b.h / 2 + f.dy, w: b.w * T.s * (T.sx || 1), h: b.h * T.s * (T.sy || 1), r: T.r }; };   // 🕹 ➰ 떼어 낸 그림 틀 (돌린 대로)
    const inFloat = p => { const f = P.fl; if (!f) return false; const b = f.box; return p.x >= b.x + f.dx && p.x <= b.x + b.w + f.dx && p.y >= b.y + f.dy && p.y <= b.y + b.h + f.dy; };
    /* ================= ✒️ 곡선 ================= */
    const V0 = () => ({ id: uid++, fill: null, stroke: P.color, sw: P.vsw, cap: 'round', dash: false, op: P.op });
    function shapePath(s) {
        const p = new Path2D();
        if (s.k === 'path') {
            const a = s.pts; if (!a.length) return p; p.moveTo(a[0].x, a[0].y);
            const seg = (u, v) => p.bezierCurveTo(u.ho ? u.ho.x : u.x, u.ho ? u.ho.y : u.y, v.hi ? v.hi.x : v.x, v.hi ? v.hi.y : v.y, v.x, v.y);
            for (let i = 1; i < a.length; i++) seg(a[i - 1], a[i]); if (s.closed && a.length > 1) { seg(a[a.length - 1], a[0]); p.closePath(); }
            return p;
        }
        return p;
    }
    function fillOf(x, s) {                                                     // 🌈 그라데이션 칠 (모양 크기에 맞춰 · 방향 ga)
        if (!s.grad || !s.fill) return s.fill; if (s.grad.k) return grCanvas(x, s); const b = bbox(s), cx = b.x + b.w / 2, cy = b.y + b.h / 2, a = (s.grad.ang == null ? 90 : s.grad.ang) * Math.PI / 180, L = (Math.abs(b.w * Math.cos(a)) + Math.abs(b.h * Math.sin(a))) / 2;
        const g = x.createLinearGradient(cx - Math.cos(a) * L, cy - Math.sin(a) * L, cx + Math.cos(a) * L, cy + Math.sin(a) * L); g.addColorStop(0, s.fill); g.addColorStop(1, s.grad.c2 || '#ffffff'); return g;
    }
    function maskShape(x, s) {                                                 // 모양 실루엣 (검정) · 합치기 · 빼기 · 겹친 곳 계산용
        x.fillStyle = '#000'; x.strokeStyle = '#000';
        if (s.k === 'group') { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(groupMask(s, x), 0, 0); x.restore(); return; }
        const p = shapePath(s); if (s.closed || s.k !== 'path') x.fill(p); else { x.lineWidth = s.sw || 4; x.lineCap = 'round'; x.stroke(p); }
    }
    function groupMask(g, x0) {                                                // x0 = 그릴 곳 (크기 · 변환을 따라요 · 🔍 화면 배율에서도 선명) · 없으면 종이 크기
        const W = x0 ? x0.canvas.width : P.W, H = x0 ? x0.canvas.height : P.H, tf = x0 ? x0.getTransform() : null, c = mkCv(W, H), x = c.getContext('2d'); if (tf) x.setTransform(tf);
        g.items.forEach((it, i) => { x.globalCompositeOperation = !i || g.bop === 'union' || g.bop === 'none' ? 'source-over' : g.bop === 'sub' ? 'destination-out' : 'destination-in'; if (g.bop === 'int' && i) { const t = mkCv(W, H), tx = t.getContext('2d'); if (tf) tx.setTransform(tf); maskShape(tx, it); x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(t, 0, 0); x.restore(); } else maskShape(x, it); });
        return c;
    }
    function drawShape(x, s) {
        if (s.k === 'gsh') return;   // ⚡ 모양 = 레이어째 셰이더 (gsPaint)
        if (s.k === 'group') {                                                 // 📦 그룹 · ⊕ 합치기 · ⊖ 빼기 · ⊗ 겹친 곳
            if (s.bop === 'none') { x.save(); x.globalAlpha = s.op == null ? 1 : s.op; s.items.forEach(it => drawShape(x, it)); x.restore(); return; }
            const m = groupMask(s, x), mx = m.getContext('2d'); mx.globalCompositeOperation = 'source-in'; mx.fillStyle = fillOf(mx, s) || P.color; mx.fillRect(-1e6, -1e6, 2e6, 2e6);   /* 그라데이션 = 모양 좌표 그대로 */
            x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = s.op == null ? 1 : s.op; x.drawImage(m, 0, 0); x.restore(); return;
        }
        x.save(); x.globalAlpha = s.op == null ? 1 : s.op;
        const p = shapePath(s); x.lineCap = s.cap; x.lineJoin = s.cap === 'round' ? 'round' : 'miter';
        if (s.fill) { x.fillStyle = fillOf(x, s); x.fill(p); }
        if (s.stroke && s.sw > 0) { x.lineWidth = s.sw; x.strokeStyle = s.stroke; if (s.dash) x.setLineDash([s.sw * 2, s.sw * 1.6]); x.stroke(p); }
        x.restore();
    }
    const hitCtx = mkCv(4, 4).getContext('2d');
    function hitShape(s, p) {
        if (s.k === 'gsh') return gsHit(s.sh, p);
        const k = 1 / Math.max(.05, scale());
        if (s.k === 'group') { const H = s.items.map(it => hitShape(it, p)); return s.bop === 'sub' ? H[0] && !H.slice(1).some(Boolean) : s.bop === 'int' ? H.every(Boolean) : H.some(Boolean); }
        const path = shapePath(s); hitCtx.lineWidth = Math.max(s.sw || 0, 12 * k);
        return (s.fill || s.closed || s.k !== 'path') && hitCtx.isPointInPath(path, p.x, p.y) || hitCtx.isPointInStroke(path, p.x, p.y);
    }
    function topShape(p) { const L = P.cur; if (!L || L.type !== 'vec') return null; for (let i = L.shapes.length - 1; i >= 0; i--) if (hitShape(L.shapes[i], p)) return L.shapes[i]; return null; }
    function bbox(s) {
        if (s.k === 'group') { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; s.items.forEach(it => { const b = bbox(it); x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y); x1 = Math.max(x1, b.x + b.w); y1 = Math.max(y1, b.y + b.h); }); return { x: x0, y: y0, w: Math.max(1, x1 - x0), h: Math.max(1, y1 - y0) }; }
        if (s.k !== 'path') return { x: Math.min(s.x, s.x + s.w), y: Math.min(s.y, s.y + s.h), w: Math.abs(s.w), h: Math.abs(s.h) };
        let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; s.pts.forEach(a => [a, a.hi, a.ho].forEach(q => { if (!q) return; x0 = Math.min(x0, q.x); y0 = Math.min(y0, q.y); x1 = Math.max(x1, q.x); y1 = Math.max(y1, q.y); }));
        return { x: x0, y: y0, w: Math.max(1, x1 - x0), h: Math.max(1, y1 - y0) };
    }
    function vecOv(x, k) {
        const s = P.sel, hs = 5 * k;
        if (simpOn() && P.cur && P.cur.type === 'vec') {                // 🖌 단순화 = 모든 점 (작게) · 브러시 동그라미
            x.save(); x.fillStyle = '#fff'; x.strokeStyle = '#e0457b'; x.lineWidth = k; P.cur.shapes.forEach(q => { if (q.k === 'path') q.pts.forEach(a => { x.beginPath(); x.arc(a.x, a.y, 2.4 * k, 0, 7); x.fill(); x.stroke(); }); });
            if (P.hoverS) { x.strokeStyle = 'rgba(80,180,80,.8)'; x.lineWidth = 1.5 * k; x.beginPath(); x.arc(P.hoverS.x, P.hoverS.y, (P.simpR || 20) * k, 0, 7); x.stroke(); } x.restore();
        }
        if (P.pen && P.pen.s) { const a = P.pen.s.pts, last = a[a.length - 1]; if (last && P.pen.hover) { x.strokeStyle = 'rgba(74,168,255,.8)'; x.setLineDash([5 * k, 4 * k]); x.lineWidth = 1.2 * k; x.beginPath(); x.moveTo(last.x, last.y); x.lineTo(P.pen.hover.x, P.pen.hover.y); x.stroke(); x.setLineDash([]); } anchors(x, P.pen.s, k, true); }
        if ((P.sym || P.symN) && (P.pen || (P.drag && (P.drag.curve || P.drag.newS)))) symShps(P.pen ? P.pen.s : P.drag.newS || Object.assign(V0(), { k: 'path', pts: P.drag.curve, closed: false })).forEach(q => { if (q.pts.length > 1) drawShape(x, q); });   // ⇋ 🌸 그리는 동안 = 같이 그려질 길 미리 보기
        if (P.drag && P.drag.curve) { x.strokeStyle = P.color; x.lineWidth = P.vsw; x.lineCap = x.lineJoin = 'round'; x.beginPath(); P.drag.curve.forEach((p, i) => i ? x.lineTo(p.x, p.y) : x.moveTo(p.x, p.y)); x.stroke(); }
        if (P.drag && P.drag.newS) { drawShape(x, P.drag.newS); }
        if (pickOn() && P.hoverS && !(P.drag && (P.drag.anchor || P.drag.mgroup))) { x.save(); x.fillStyle = 'rgba(255,107,154,.12)'; x.strokeStyle = '#ff6b9a'; x.lineWidth = k; x.beginPath(); x.arc(P.hoverS.x, P.hoverS.y, (P.pickR || 14) * k, 0, 7); x.fill(); x.stroke(); x.restore(); }   // 🎯 범위
        if (P.drag && P.drag.msw && P.drag.go && P.drag.path.length > 1) { x.save(); x.strokeStyle = 'rgba(255,107,154,.18)'; x.lineWidth = 2 * (P.pickR || 14) * k; x.lineCap = x.lineJoin = 'round'; x.beginPath(); P.drag.path.forEach((q, i) => i ? x.lineTo(q.x, q.y) : x.moveTo(q.x, q.y)); x.stroke(); x.restore(); }   // ✋ 지나간 자리
        if (P.tool === 'direct' && (P.mpts || []).length) { const seen = new Set(); P.mpts.forEach(q => { if (q.s !== P.sel && !seen.has(q.s)) { seen.add(q.s); anchors(x, q.s, k, false); } }); }   // 고른 점이 있는 다른 모양도 점 보이기
        if (P.tool === 'direct' && P.pm === 'join' && P.cur && P.cur.type === 'vec') {   // 🔗 붙일 수 있는 끝 점 = 점선 동그라미 · 고른 첫 끝 = 분홍 (도련 12-01)
            x.save(); x.lineWidth = 1.6 * k; x.setLineDash([3 * k, 3 * k]); x.strokeStyle = '#7a5cff';
            P.cur.shapes.forEach(q => { if (q.k !== 'path' || q.h || q.closed || q.pts.length < 2) return; for (const a of [q.pts[0], q.pts[q.pts.length - 1]]) { x.beginPath(); x.arc(a.x, a.y, 8 * k, 0, 7); x.stroke(); } });
            const A = P.joinA; if (A) { const a = A.s.pts[A.i]; x.setLineDash([]); x.fillStyle = 'rgba(255,111,145,.35)'; x.strokeStyle = '#e0457b'; x.lineWidth = 2.4 * k; x.beginPath(); x.arc(a.x, a.y, 10 * k, 0, 7); x.fill(); x.stroke(); }
            x.restore();
        }
        if (P.tool === 'direct' && P.allPts && !simpOn() && P.cur && P.cur.type === 'vec') {   // 👁 점 모두 보기 (도련 12-01) = 고르지 않은 모양도 점 · 선 (보이지 않는 경계선 = 회색)
            x.save(); x.lineWidth = 1.1 * k;
            P.cur.shapes.forEach(q => { if (q === s || q.k !== 'path' || !q.pts.length) return; const c = q.h ? '#a9a1a6' : '#e0457b';
                x.save(); x.globalAlpha = .55; x.strokeStyle = q.h ? '#a9a1a6' : '#4aa8ff'; x.stroke(shapePath(q)); x.restore();
                x.fillStyle = '#fff'; x.strokeStyle = c; q.pts.forEach(a => { x.beginPath(); x.arc(a.x, a.y, 3.4 * k, 0, 7); x.fill(); x.stroke(); }); });
            x.restore();
        }
        if (!s) return;
        if (P.many.length > 1) { x.save(); x.strokeStyle = '#ff6f91'; x.lineWidth = 1.6 * k; x.setLineDash([5 * k, 4 * k]); let X0 = 1e9, Y0 = 1e9, X1 = -1e9, Y1 = -1e9; P.many.forEach(q => { const b = bbox(q); x.strokeRect(b.x - 3 * k, b.y - 3 * k, b.w + 6 * k, b.h + 6 * k); X0 = Math.min(X0, b.x); Y0 = Math.min(Y0, b.y); X1 = Math.max(X1, b.x + b.w); Y1 = Math.max(Y1, b.y + b.h); }); x.strokeStyle = '#4aa8ff'; x.strokeRect(X0 - 8 * k, Y0 - 8 * k, X1 - X0 + 16 * k, Y1 - Y0 + 16 * k); x.restore(); return; }
        if (P.tool === 'select' && s.k === 'path' && P.many.length < 2) anchors(x, s, k, false);   // ↖️ 고르기 = 점도 보여요 (바로 끌어 옮겨요)
        if (P.tool === 'direct') { if (simpOn()) return; anchors(x, s, k, false); if (P.tool === 'direct' && P.pm === 'add' && P.addHover) { const q = P.addHover; x.save(); x.fillStyle = '#fff'; x.strokeStyle = '#7a5cff'; x.lineWidth = 1.6 * k; x.beginPath(); x.arc(q.x, q.y, 5 * k, 0, 7); x.fill(); x.stroke(); x.beginPath(); x.moveTo(q.x - 3 * k, q.y); x.lineTo(q.x + 3 * k, q.y); x.moveTo(q.x, q.y - 3 * k); x.lineTo(q.x, q.y + 3 * k); x.stroke(); x.restore(); } return; }
        const d = P.drag, F = d && d.handle === 'rot' && d.s === s && (s.k === 'path' || s.k === 'group') ? { cx: d.c.x, cy: d.c.y, w: d.b0.w, h: d.b0.h, r: (d.ang || 0) * 180 / Math.PI } : vecFrame(s);   // 🕹 조절 틀 하나 (js/xform.js · 도련 12-20)
        if (window.XForm) XForm.draw(x, F, k);
    }
    function anchors(x, s, k, pen) {
        if (s.k !== 'path') return; const hs = 4.5 * k;
        x.strokeStyle = '#4aa8ff'; x.lineWidth = 1.2 * k;
        x.save(); x.globalAlpha = .9; const p = shapePath(s); x.lineWidth = 1.2 * k; x.stroke(p); x.restore();
        s.pts.forEach((a, i) => {
            const on = (P.pt && P.pt.s === s && P.pt.i === i) || mpHas(s, i);
            [a.hi, a.ho].forEach(h => { if (!h || (Math.abs(h.x - a.x) < .5 && Math.abs(h.y - a.y) < .5)) return; if (!on && !pen) return; x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(h.x, h.y); x.stroke(); x.beginPath(); x.arc(h.x, h.y, hs * .8, 0, 7); x.fillStyle = '#fff'; x.fill(); x.stroke(); });
            x.save(); x.beginPath(); x.arc(a.x, a.y, 3.2 * k, 0, 7); x.fillStyle = on ? '#e0457b' : '#fff'; x.fill(); x.strokeStyle = '#e0457b'; x.lineWidth = 1.6 * k; x.stroke(); x.restore();   // ⚪ 점 = 작은 흰 동그라미 + 분홍 테 · 고른 점 = 분홍으로 채움 (도련 11-29 · 예전 파란 네모)
        });
    }
    function localP(s, p) { if (s.k === 'path' || !s.rot) return p; const b = bbox(s), cx = b.x + b.w / 2, cy = b.y + b.h / 2, a = -s.rot * Math.PI / 180, dx = p.x - cx, dy = p.y - cy; return { x: cx + dx * Math.cos(a) - dy * Math.sin(a), y: cy + dx * Math.sin(a) + dy * Math.cos(a) }; }
    /* 🕹 지금 모드의 조절 틀 (js/xform.js · 도련 12-20 '6개 툴 다 똑같이') : 그림 ➰ 떼어 낸 그림 · ✒️ 고른 모양 · 💠 고른 모양 · 🧩 CSS 상자 · 🌀 고른 SVG 모양 */
    function xfNow() {
        if (!window.XForm || !selOn()) return null;   // ✋ 선택을 고른 때만 (도련 12-20)
        if (P.mode === 'px' && P.fl && (P.tool === 'lasso' || P.tool === 'move')) return flFrame();
        if (P.mode === 'vec' && P.sel && P.tool === 'select' && P.cur && P.cur.shapes && P.cur.shapes.includes(P.sel) && P.many.length < 2) return vecFrame(P.sel);
        if (isShp() && shpCur()) return shpFrame(shpCur());
        return null;
    }
    const xfK = () => 1 / Math.max(.05, scale());
    function xfDown(p) {                                                        // 🕹 틀을 잡았으면 = 끌기 시작 (모서리 · 변 · 🔗) · 안쪽은 원래대로 옮기기
        const F = xfNow(); if (!F) return false; const H = XForm.hit(F, p, xfK()); if (!H || H.k === 'move') return false;
        if (H.k === 'chain') { xfChain(); return true; }
        xfBegin(F, p, H); return true;
    }
    function xfBegin(F, p, H) {
        const d = { xf: 1, m: P.mode, D: XForm.start(F, p, H) };
        if (P.mode === 'px') d.T0 = Object.assign({}, P.fl.T);
        else if (isShp()) { const sh = shpCur().sh; histVec(P.cur); d.sh0 = { sx: shpSX(sh), sy: shpSY(sh), r: sh.r || 0, ox: sh.ox, oy: sh.oy }; d.o = F._o; d.c = F._c; }
        P.drag = d; say(XForm.say(H), 1200); drawOv(); return true;
    }
    function xfDrag(p, e) {
        const d = P.drag, F0 = d.D.F0; d.moved = true; d.last = p;
        const F = XForm.move(d.D, p, { shift: e && e.shiftKey });
        const kx = F0.w ? F.w / F0.w : 1, ky = F0.h ? F.h / F0.h : 1;
        if (d.m === 'px' && P.fl) { const T = P.fl.T; T.r = F.r; T.sx = d.T0.sx * kx; T.sy = d.T0.sy * ky; flApply(); drawOv(); return; }
        if (shpM(d.m)) { const s = shpCur(); if (!s) return; const sh = s.sh, u = shpU(), s0 = d.sh0, a0 = s0.r * Math.PI / 180;
            if (d.D.H.k === 'rot') { const dl = (F.r - F0.r) * Math.PI / 180, ox = d.o[0] - F0.cx, oy = d.o[1] - F0.cy; sh.r = Math.round((s0.r + F.r - F0.r) * 10) / 10; const nx = F0.cx + ox * Math.cos(dl) - oy * Math.sin(dl), ny = F0.cy + ox * Math.sin(dl) + oy * Math.cos(dl); sh.ox = (nx - P.W / 2) / u; sh.oy = (ny - P.H / 2) / u; }
            else { sh.sx = Math.round(s0.sx * kx * 1000) / 1000; sh.sy = Math.round(s0.sy * ky * 1000) / 1000; const lx = d.c[0] * (1 - kx), ly = d.c[1] * (1 - ky), nx = d.o[0] + lx * Math.cos(a0) - ly * Math.sin(a0), ny = d.o[1] + lx * Math.sin(a0) + ly * Math.cos(a0); sh.ox = (nx - P.W / 2) / u; sh.oy = (ny - P.H / 2) / u; }
            shpRegen(true); }
    }
    function xfUp(d) { if (shpM(d.m)) { shpRegen(false); paintProps(); return; } drawOv(); }
    function xfHover(p) { const st = $('ppStage'); if (!st || P.drag) return; const F = xfNow(), H = F && XForm.hit(F, p, xfK()); const c = H && H.k !== 'move' ? XForm.cursor(F, H) : ''; if (st.style.cursor !== c) st.style.cursor = c; }
    function xfChain() { XForm.toggle(); say(XForm.lock ? '🔗 쇠사슬 켜짐 = 가로 · 세로 같은 비율로' : '🔗 쇠사슬 꺼짐 = 잡은 방향만 (가운데 기준 양쪽 똑같이)', 1700); drawOv(); }
    const vecFrame = s => { const b = bbox(s); return { cx: b.x + b.w / 2, cy: b.y + b.h / 2, w: b.w, h: b.h, r: s.k !== 'path' && s.k !== 'group' ? (s.rot || 0) : 0 }; };   // 🕹 곡선 조절 틀 (모양 그대로 · 모양 · 글씨는 제 돌기)
    function hitHandle(s, p) {                                                  // 🔴 모서리 = 'rot' · 🔵 변 = 'ex' / 'ey' · 🔗 = 'chain' (js/xform.js · 도련 12-20)
        if (!window.XForm) return null; const H = XForm.hit(vecFrame(s), p, 1 / Math.max(.05, scale())); if (!H || H.k === 'move') return null;
        return H.k === 'edge' ? 'e' + H.ax : H.k;
    }
    function hitAnchor(s, p) {
        if (!s || s.k !== 'path') return null; const r = 9 / Math.max(.05, scale()), ra = pickOn() ? pickR() : r;
        for (let i = 0; i < s.pts.length; i++) { const a = s.pts[i]; if (P.pt && P.pt.s === s && P.pt.i === i) { if (a.hi && dist(a.hi, p) < r) return { i, h: 'hi' }; if (a.ho && dist(a.ho, p) < r) return { i, h: 'ho' }; } }
        let best = null; s.pts.forEach((a, i) => { const d = dist(a, p); if (d < ra && (!best || d < best.d)) best = { i, h: null, d }; });   // 🎯 범위 안 가장 가까운 점
        return best;
    }
    function mates(L, s, i) {                                                   // 닿은 점 = 같은 자리 (반 px) 다른 모양의 점 · ✂️ 로 뗀 자리는 빼요
        const a = s.pts[i], k = `${Math.round(a.x * 2)},${Math.round(a.y * 2)}`; if ((L.loose || []).includes(k)) return [];
        const o = []; L.shapes.forEach(q => { if (q.k !== 'path') return; q.pts.forEach((b, j) => { if ((q !== s || j !== i) && Math.abs(b.x - a.x) < .6 && Math.abs(b.y - a.y) < .6) o.push(b); }); }); return o;
    }
    function moveShape(s, dx, dy) { if (s.k === 'group') { s.items.forEach(it => moveShape(it, dx, dy)); return; } if (s.k === 'path') s.pts.forEach(a => [a, a.hi, a.ho].forEach(q => { if (q) { q.x += dx; q.y += dy; } })); else { s.x += dx; s.y += dy; } }
    function scaleShape(s, b0, b1, orig) {                                     // orig = 그때 모양 (복사본)
        const fx = b1.w / b0.w, fy = b1.h / b0.h, T = q => ({ x: b1.x + (q.x - b0.x) * fx, y: b1.y + (q.y - b0.y) * fy });
        if (s.k === 'group') { s.items.forEach((it, i) => { const o = orig.items[i], ib = bbox(o); scaleShape(it, ib, { x: b1.x + (ib.x - b0.x) * fx, y: b1.y + (ib.y - b0.y) * fy, w: ib.w * fx, h: ib.h * fy }, o); }); return; }
        if (s.k === 'path') s.pts = orig.pts.map(a => ({ x: T(a).x, y: T(a).y, hi: a.hi ? T(a.hi) : null, ho: a.ho ? T(a.ho) : null, sm: a.sm }));
        else { s.x = b1.x; s.y = b1.y; s.w = b1.w; s.h = b1.h; }
    }
    function rotShape(s, orig, ang, c, around) {
        if (s.k === 'group') { s.items.forEach((it, i) => rotShape(it, orig.items[i], ang, c, true)); return; }
        if (around && s.k !== 'path') { const b = bbox(orig), ox = b.x + b.w / 2, oy = b.y + b.h / 2, co = Math.cos(ang), si = Math.sin(ang), nx = c.x + (ox - c.x) * co - (oy - c.y) * si, ny = c.y + (ox - c.x) * si + (oy - c.y) * co; s.x = orig.x + nx - ox; s.y = orig.y + ny - oy; s.rot = ((orig.rot || 0) + ang * 180 / Math.PI) % 360; return; }
        if (s.k === 'path') { const co = Math.cos(ang), si = Math.sin(ang), R = q => ({ x: c.x + (q.x - c.x) * co - (q.y - c.y) * si, y: c.y + (q.x - c.x) * si + (q.y - c.y) * co }); s.pts = orig.pts.map(a => ({ x: R(a).x, y: R(a).y, hi: a.hi ? R(a.hi) : null, ho: a.ho ? R(a.ho) : null, sm: a.sm })); }
        else s.rot = ((orig.rot || 0) + ang * 180 / Math.PI) % 360;
    }
    const clone = s => JSON.parse(JSON.stringify(s));
    function needVec() {
        const L = P.cur;
        if (!L || L.type !== 'vec') { say('✒️ 곡선은 곡선 레이어에 그려요 (곡선 레이어를 골라요)', 2600); return null; }
        if (L.lock) { say('🔒 잠긴 레이어예요'); return null; } if (!seen(L)) { say('👁 숨긴 레이어예요'); return null; }
        return L;
    }
    /* 점 찍기 */
    function penDown(p) {
        const L = needVec(); if (!L) return;
        if (!P.pen) { histVec(L); const s = Object.assign(V0(), { k: 'path', pts: [], closed: false }); L.shapes.push(s); P.pen = { s }; P.sel = s; }
        const s = P.pen.s, a = s.pts;
        if (a.length > 2 && dist(a[0], p) < 10 / scale()) { s.closed = true; if (P.shapeFillDef) s.fill = P.color; penEnd(); say('✒️ 닫았어요 · 🪣 칠하기로 색을 채워요'); return; }
        const pt = { x: p.x, y: p.y, hi: null, ho: null, sm: false }; a.push(pt); P.drag = { penPt: pt }; L.dirtyV = true; P.dirty = true; renderAll();
    }
    function penEnd() {
        if (P.pen && !P.cbSw && isShp() && cbSt()) cbDo(penEnd, 2); const pen = P.pen; if (!pen) return; P.pen = null;   // 〰 곡선 블록 = 블록 안에서 마무리
        if (pen.s.pts.length < 2) { const L = P.cur; if (L && L.shapes) L.shapes = L.shapes.filter(x => x !== pen.s); P.sel = null; } else symAdd(P.cur, pen.s);
        if (P.cur) P.cur.dirtyV = true; renderAll(); paintFloats();
    }
    /* 곡선 = 손으로 그은 선 → 점 몇 개 (둥근 점) */
    function simplify(pts, eps) {
        if (pts.length < 3) return pts.slice();
        const A0 = pts[0], Z0 = pts[pts.length - 1];
        if (Math.hypot(Z0.x - A0.x, Z0.y - A0.y) < 1e-6) { let fi = 1, fd = 0; pts.forEach((q, i) => { const v = Math.hypot(q.x - A0.x, q.y - A0.y); if (v > fd) { fd = v; fi = i; } }); if (fi > 0 && fi < pts.length - 1) { const A = simplify(pts.slice(0, fi + 1), eps), B = simplify(pts.slice(fi), eps); return A.slice(0, -1).concat(B); } }   // 끝이 처음 점과 딱 같으면 (닫힌 곡선) = 가장 먼 점에서 나눠요 (도련 11-19 · 안 나누면 점 2개로 줄었어요)
        const d = (p, a, b) => { const l = Math.hypot(b.x - a.x, b.y - a.y) || 1; return Math.abs((b.x - a.x) * (a.y - p.y) - (a.x - p.x) * (b.y - a.y)) / l; };
        let mi = 0, mx = 0; for (let i = 1; i < pts.length - 1; i++) { const v = d(pts[i], pts[0], pts[pts.length - 1]); if (v > mx) { mx = v; mi = i; } }
        if (mx > eps) { const A = simplify(pts.slice(0, mi + 1), eps), B = simplify(pts.slice(mi), eps); return A.slice(0, -1).concat(B); }
        return [pts[0], pts[pts.length - 1]];
    }
    function smoothPts(a, closed) {                                           // 둥근 점 : 이웃 점 방향으로 손잡이
        const n = a.length;
        a.forEach((p, i) => {
            const pr = a[i - 1] || (closed ? a[n - 1] : null), nx = a[i + 1] || (closed ? a[0] : null);
            if (!pr || !nx) { p.hi = p.ho = null; p.sm = false; return; }
            const tx = (nx.x - pr.x) / 6, ty = (nx.y - pr.y) / 6; p.hi = { x: p.x - tx, y: p.y - ty }; p.ho = { x: p.x + tx, y: p.y + ty }; p.sm = true;
        });
    }
    function curveEnd() {
        const raw = P.drag.curve; P.drag = null; const L = needVec(); if (!L || raw.length < 3) { renderAll(); return; }
        const closed = raw.length > 8 && dist(raw[0], raw[raw.length - 1]) < 14 / scale();
        let a = simplify(raw, 3 / scale()).map(p => ({ x: p.x, y: p.y })); if (closed && a.length > 3) a.pop();
        smoothPts(a, closed); histVec(L);
        const s = Object.assign(V0(), { k: 'path', pts: a, closed, }); L.shapes.push(s); symAdd(L, s); L.dirtyV = true; P.sel = s; P.dirty = true; renderAll(); paintFloats(); paintProps();   // raw = 그은 점 그대로 (🎬 모션 '선 그대로' 가 써요 · 점을 고치면 안 써요) · 주석 뒤에 숨어 있던 '다시 그리기' 를 앞으로 (도련 12-21 '곡선이 사라져요')
    }
    /* 떠 있는 막대 : 모양 (칠 · 선 · 앞으로 · 복사 · 삭제) · 점 (둥근 · 꺾인 · 더하기 · 빼기) */
    /* ✋ 떠 있는 막대 옮기기 (도련 11-20 : 메뉴가 그리는 곳을 가려요) : ⠿ 손잡이 · 빈 곳을 끌면 옮겨요 · 모양을 따라가되 옮긴 만큼 떨어져서 · ⠿ 두 번 누르면 제자리 */
    const FLGRIP = '<b class="pp-grip" title="끌어서 메뉴를 옮겨요 · 두 번 누르면 제자리">⠿</b>';
    function flPlace(el, x, y) { const o = (P.flo && P.flo[el.id]) || { x: 0, y: 0 }; el.dataset.bx = x; el.dataset.by = y; el.style.left = (x + o.x) + 'px'; el.style.top = (y + o.y) + 'px'; }
    function flWire(el) {
        if (!el || el._flw) return; el._flw = 1;
        el.addEventListener('pointerdown', e => {
            if (e.target.closest('button, input, select')) return; e.preventDefault(); e.stopPropagation();
            P.flo = P.flo || {}; const now = Date.now();
            if (e.target.closest('.pp-grip') && now - (el._flT || 0) < 380) { el._flT = 0; delete P.flo[el.id]; flPlace(el, +el.dataset.bx || 0, +el.dataset.by || 0); return; }   // ⠿ 두 번 = 제자리 (터치도)
            el._flT = e.target.closest('.pp-grip') ? now : 0;
            const o0 = P.flo[el.id] || { x: 0, y: 0 }, x0 = e.clientX, y0 = e.clientY, k = el.offsetWidth / (el.getBoundingClientRect().width || el.offsetWidth || 1);   // 화면 px → 막대 자리 px (그림판이 줄어 있으면)
            try { el.setPointerCapture(e.pointerId); } catch (er) {} el.classList.add('moving');
            const mv = ev => { P.flo[el.id] = { x: o0.x + (ev.clientX - x0) * k, y: o0.y + (ev.clientY - y0) * k }; flPlace(el, +el.dataset.bx || 0, +el.dataset.by || 0); };
            const up = () => { el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); el.classList.remove('moving'); };
            el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
        });
    }
    function paintFloats() { if (P.cbSw && !P.cbFl) return; if (!P.cbSw && isShp() && cbSt()) { P.cbFl = 1; try { cbDo(paintFloats); } finally { P.cbFl = 0; } return; }   // 〰 곡선 블록 = 고른 선 막대
        const fs = $('ppFlS'); if (!fs) return; flWire(fs);
        if (P.mode === 'px' && P.fl) { const b = P.fl.box, q = toScr({ x: b.x + P.fl.dx + b.w / 2, y: b.y + P.fl.dy }); fs.hidden = false;
            fs.innerHTML = FLGRIP + `<button data-fx="small">－ 작게</button><button data-fx="big">＋ 크게</button><button data-fx="rl">⟲</button><button data-fx="rr">⟳</button><button data-fx="fx">↔ 뒤집기</button><button data-fx="fy">↕ 뒤집기</button><button data-fx="kl">◁ 기울이기</button><button data-fx="kr">기울이기 ▷</button><button data-fx="ok">✔ 붙이기</button>`;
            { const qb = toScr({ x: 0, y: b.y + P.fl.dy + b.h }), host = fs.offsetParent, hh = host ? host.clientHeight : innerHeight, fh = fs.offsetHeight || 80, below = qb.y + 22; flPlace(fs, q.x, below + fh <= hh - 4 ? below : Math.max(4, q.y - fh - 52)); } return; }   // ⬇ 그림 아래에 (위는 🕹 조절 틀 모서리 · 쇠사슬 · 12-20)
        fs.hidden = true;   /* ✒️ 고른 선 팝업 = 지움 (도련 12-26 '오른쪽 메뉴와 겹치고 가려요') */
    }
    function shapeAct(a) {   // 🗑 Delete 키 · 🌈 그라데이션 켜기 (고른 선 팝업은 지웠어요)
        const L = P.cur, s = P.sel; if (!s || !L) return;
        histVec(L);
        if (a === 'grad') { if (s.grad) s.grad = null; else { if (!s.fill) s.fill = P.color; s.grad = { c2: HEX6.test(P.gradB || '') && P.gradB !== s.fill ? P.gradB : '#ffffff', ang: 90 }; say('🌈 오른쪽 칸에서 끝 색 · 방향을 바꿔요'); } }
        if (a === 'del') { const D = P.many.length > 1 ? P.many : [s]; L.shapes = L.shapes.filter(x => !D.includes(x)); P.sel = null; P.many = []; }
        L.dirtyV = true; P.dirty = true; renderAll(); paintFloats(); paintProps();
    }
    /* ◦ 점 고치기 할 일 (도련 11-29 · 고르고 → 누르기 · 다른 걸 고를 때까지 그대로) : 옮기기 · 점 더하기 (선 위 누른 자리) · 점 빼기 · 둥근 점 · 꺾인 점 */
    const PM = [['move', '✋ 옮기기'], ['add', '➕ 점 더하기'], ['rm', '➖ 점 빼기'], ['sm', '⌒ 둥근 점'], ['cn', '∠ 꺾인 점'], ['cut', '✂️ 분리'], ['join', '🔗 붙이기'], ['simp', '🖌 단순화']];
    const simpOn = () => P.tool === 'direct' && P.pm === 'simp';            // 🖌 단순화 = 점 고치기 방법 하나 (예전 따로 도구)
    const pickOn = () => P.tool === 'direct' && ['move', 'rm', 'sm', 'cn', 'cut', 'join'].includes(P.pm || 'move');   // 🎯 범위 동그라미로 점 고르기 (도련 12-13 · 상품공방 기본몸 편집기와 같게)
    const pickR = () => (P.pickR || 14) / Math.max(.05, scale());
    const mpHas = (s, i) => (P.mpts || []).some(q => q.s === s && q.i === i);   // ✋ 여러 점 고르기 { s, i }
    const PM_SAY = { move: '✋ 점 · 손잡이를 끌어 옮겨요', add: '➕ 선 위 원하는 곳을 누르면 그 자리에 점이 생겨요', rm: '➖ 지울 점을 눌러요', sm: '⌒ 둥글게 할 점을 눌러요', cn: '∠ 꺾을 점을 눌러요', cut: '✂️ 끊을 점을 눌러요 (닫힌 선 = 열려요 · 가운데 점 = 둘로 · 붙은 선은 떨어져요)', join: '🔗 선 끝 점 둘을 차례로 눌러요 (다른 선 = 한 선으로 · 같은 선 양 끝 = 닫혀요)', simp: '🖌 점이 많은 곳을 문지르면 더 적은 점으로 맞춰요' };
    function pmSet(k) { P.pm = k; P.addHover = null; P.joinA = null; $('ppStage').dataset.pm = k; say(PM_SAY[k] + (P.sel || k === 'simp' || k === 'join' ? '' : ' · 먼저 모양을 한 번 눌러 점을 보여 줘요'), 1800); paintTools(); drawOv(); }
    function sweepHit(p) {                                                     // ✋ 🎯 범위 안 점 = 고르기 (이 레이어 모양 모두)
        const r = pickR(), M = P.mpts = P.mpts || [];
        P.cur.shapes.forEach(s => { if (s.k !== 'path' || s.h) return; s.pts.forEach((a, i) => { if (dist(a, p) <= r && !mpHas(s, i)) M.push({ s, i }); }); });
    }
    function mptsDel() {                                                       // ✋ 고른 점 여러 개 빼기 (점 2개 아래로는 안 줄여요)
        const L = P.cur; histVec(L); let n = 0; const by = new Map(); P.mpts.forEach(q => { if (!by.has(q.s)) by.set(q.s, []); by.get(q.s).push(q.i); });
        by.forEach((is, s) => { is.sort((a, b) => b - a).forEach(i => { if (s.pts.length > 2) { s.pts.splice(i, 1); n++; } }); });
        P.mpts = []; P.pt = null; L.dirtyV = true; P.dirty = true; renderAll(); paintFloats(); say(`➖ 점 ${n}개를 뺐어요`, 1400);
    }
    function pointOp(s, i, a) {                                                // 그 점에 할 일 (Delete 키 · 할 일 누르기 같이)
        const L = P.cur; if (!s || s.k !== 'path' || !s.pts[i]) return; histVec(L); const A = s.pts;
        if (a === 'sm') { const B = A.map(p => ({ ...p })); smoothPts(B, s.closed); A[i].hi = B[i].hi; A[i].ho = B[i].ho; A[i].sm = true; if (!A[i].hi) { const n = A[i + 1] || A[0]; A[i].ho = { x: A[i].x + (n.x - A[i].x) / 3, y: A[i].y + (n.y - A[i].y) / 3 }; } P.pt = { s, i }; }
        if (a === 'cn') { A[i].hi = A[i].ho = null; A[i].sm = false; P.pt = { s, i }; }
        if (a === 'rm') { if (A.length <= 2) { L.shapes = L.shapes.filter(x => x !== s); P.sel = null; P.pt = null; } else { A.splice(i, 1); P.pt = null; } }
        L.dirtyV = true; P.dirty = true; renderAll(); paintFloats();
    }
    const bzAt = (u, v, t) => { const p1 = u.ho || u, p2 = v.hi || v, m = 1 - t; return { x: m * m * m * u.x + 3 * m * m * t * p1.x + 3 * m * t * t * p2.x + t * t * t * v.x, y: m * m * m * u.y + 3 * m * m * t * p1.y + 3 * m * t * t * p2.y + t * t * t * v.y }; };
    function segHit(s, p) {                                                    // 선 위 가장 가까운 자리 { i, t, q } (손가락 · 마우스로 닿는 거리 안)
        if (!s || s.k !== 'path' || s.pts.length < 2) return null; const A = s.pts, n = s.closed ? A.length : A.length - 1, r = Math.max(10, (s.sw || 4) / 2 + 4) / Math.max(.05, scale()); let best = null;
        for (let i = 0; i < n; i++) { const u = A[i], v = A[(i + 1) % A.length]; for (let k = 0; k <= 40; k++) { const t = k / 40, q = bzAt(u, v, t), d = dist(q, p); if (d < r && (!best || d < best.d)) best = { i, t, q, d }; } }
        if (!best) return null; const u = A[best.i], v = A[(best.i + 1) % A.length]; let lo = Math.max(0, best.t - .025), hi = Math.min(1, best.t + .025);   // 조금 더 정확하게
        for (let k = 0; k < 20; k++) { const a = lo + (hi - lo) / 3, b = hi - (hi - lo) / 3; if (dist(bzAt(u, v, a), p) < dist(bzAt(u, v, b), p)) hi = b; else lo = a; }
        best.t = (lo + hi) / 2; best.q = bzAt(u, v, best.t); return best.t < .01 || best.t > .99 ? null : best;   // 점 바로 위 = 새 점 없이
    }
    function splitAt(s, i, t) {                                                // 그 곡선을 t 에서 둘로 (모양 그대로 · 드카스텔조)
        const L = P.cur, A = s.pts, j = (i + 1) % A.length; histVec(L);
        const p0 = A[i], p3 = A[j], p1 = p0.ho || p0, p2 = p3.hi || p3, m = (u, v) => ({ x: u.x + (v.x - u.x) * t, y: u.y + (v.y - u.y) * t });
        const a1 = m(p0, p1), a2 = m(p1, p2), a3 = m(p2, p3), b1 = m(a1, a2), b2 = m(a2, a3), c = m(b1, b2), cv = !!(p0.ho || p3.hi);
        if (p0.ho) p0.ho = a1; if (p3.hi) p3.hi = a3;
        A.splice(i + 1, 0, { x: c.x, y: c.y, hi: cv ? b1 : null, ho: cv ? b2 : null, sm: cv }); P.pt = { s, i: i + 1 };
        L.dirtyV = true; P.dirty = true; renderAll(); paintFloats(); say('➕ 점을 더했어요', 900);
    }
    function cutAt(s, i) {                                                      // ✂️ 점 자르기 (닿은 점이면 = 같이 움직이던 것도 떼요)
        const L = P.cur; histVec(L); { const a = s.pts[i]; (L.loose = L.loose || []).push(`${Math.round(a.x * 2)},${Math.round(a.y * 2)}`); }
        if (s.closed) { const A = s.pts; s.pts = A.slice(i).concat(A.slice(0, i + 1).map((p, j) => j === i ? { ...p, hi: p.hi, ho: null } : p)); s.pts[0] = { ...s.pts[0], hi: null }; s.closed = false; say('✂️ 열었어요'); }
        else if (i > 0 && i < s.pts.length - 1) { const B = Object.assign(clone(s), { id: uid++, pts: s.pts.slice(i).map(p => ({ ...p })) }); s.pts = s.pts.slice(0, i + 1); s.pts[i] = { ...s.pts[i], ho: null }; B.pts[0].hi = null; L.shapes.splice(L.shapes.indexOf(s) + 1, 0, B); say('✂️ 둘로 나눴어요'); }
        L.dirtyV = true; P.dirty = true; renderAll();
    }

    /* 🔗 붙이기 (도련 12-01 '분리가 있으면 붙이기도') = ✂️ 분리의 반대 : 열린 선의 끝 점 둘 → 다른 선 = 두 번째 끝을 첫 끝 자리로 옮겨 한 선 (첫 선 모양 그대로) · 같은 선 양 끝 = 닫힌 선 */
    function endHit(p, skip) {                                                  // 누른 자리의 열린 선 끝 점 (보이지 않는 경계선 빼고 · 위 모양 먼저 · skip = 이미 고른 끝은 건너뛰어요 (✂️ 뗀 자리처럼 끝 둘이 겹칠 때))
        const L = P.cur; if (!L || L.type !== 'vec') return null; const r = 12 / Math.max(.05, scale()); let best = null, bd = r;
        for (let k = L.shapes.length - 1; k >= 0; k--) { const s = L.shapes[k]; if (s.k !== 'path' || s.h || s.closed || s.pts.length < 2) continue; for (const i of [0, s.pts.length - 1]) { if (skip && skip.s === s && skip.i === i) continue; const d = dist(s.pts[i], p); if (d < bd) { bd = d; best = { s, i }; } } }
        return best;
    }
    function joinDown(p) {
        const A = P.joinA, h = (A && endHit(p, A)) || endHit(p);
        if (!h) { say(A ? '🔗 이어 붙일 선 끝 점을 눌러요 (점선 동그라미)' : '🔗 선 끝 점만 붙일 수 있어요 (점선 동그라미)', 1600); return; }
        if (!A || (A.s === h.s && A.i === h.i)) { P.joinA = A ? null : h; P.sel = h.s; P.pt = null; if (P.joinA) say('🔗 이어 붙일 다른 끝 점을 눌러요', 1400); renderAll(); paintFloats(); return; }
        joinAt(A, h); P.joinA = null;
    }
    function joinAt(A, B) {
        const L = P.cur; histVec(L); const key = a => `${Math.round(a.x * 2)},${Math.round(a.y * 2)}`, rev = s => s.pts.reverse().forEach(a => { const t = a.hi; a.hi = a.ho; a.ho = t; });
        const unloose = (...q) => { if (L.loose) L.loose = L.loose.filter(k => !q.some(a => key(a) === k)); };   // ✂️ 로 뗀 표시도 지워요 (다시 같이 움직여요)
        if (A.s === B.s) {                                                      // 같은 선 양 끝 = 닫아요 (같은 자리면 점 하나로)
            const s = A.s, a = s.pts[0], z = s.pts[s.pts.length - 1]; unloose(a, z);
            if (dist(a, z) < 1 && s.pts.length > 2) { a.hi = z.hi ? { x: z.hi.x + a.x - z.x, y: z.hi.y + a.y - z.y } : null; s.pts.pop(); }
            s.closed = true; P.sel = s; say('🔗 닫았어요', 1200);
        } else {                                                                // 두 선 = 첫 선 끝 → 두 번째 선 (두 번째 끝을 첫 끝 자리로 옮겨 점 하나)
            const s = A.s, t = B.s; if (A.i === 0) rev(s); if (B.i !== 0) rev(t);
            const e = s.pts[s.pts.length - 1], f = t.pts[0], dx = e.x - f.x, dy = e.y - f.y; unloose(e, f);
            e.ho = f.ho ? { x: f.ho.x + dx, y: f.ho.y + dy } : null; e.sm = false;
            s.pts = s.pts.concat(t.pts.slice(1)); L.shapes.splice(L.shapes.indexOf(t), 1); P.many = [s]; P.sel = s; say('🔗 한 선으로 붙였어요', 1200);
        }
        P.pt = null; L.dirtyV = true; P.dirty = true; renderAll(); paintFloats(); paintProps();
    }

    /* ================= 손가락 · 마우스 ================= */
    function dragCancel() {                                                     // 👆👆 둘째 손가락이 닿으면 = 첫 손가락으로 그리던 것 버려요 (js/paperview.js)
        const d = P.drag; P.drag = null; P.down = null; P.lasso = null; if (!d) return;
        if (d.smudge) { const h = P.hist.pop(); if (h) restore(h); }
        if (d.stroke) { if (d.airT) clearInterval(d.airT); clearTimeout(d.qsT); if (d.cv) d.cv.getContext('2d').clearRect(0, 0, P.W, P.H); P.hist.pop(); }   // 붓 = 시작할 때 넣은 되돌리기 칸도 빼요
        renderAll(); drawOv();
    }
    /* 📏 안내선 (도련 12-25 '눈금 · 안내선') : P.gd = { x: [세로 줄 자리], y: [가로 줄 자리] } (종이 px · 도안마다 저장) · 📏 켜면 종이 위 · 왼쪽 눈금 띠 · 띠에서 끌면 새 줄 · 줄을 끌면 옮기기 · 종이 밖 = 빼기 · 🧲 모양 자석이 붙어요 */
    const gdOk = () => { const g = P.gd || {}, ok = a => (Array.isArray(a) ? a : []).map(Number).filter(Number.isFinite).slice(0, 40); return { x: ok(g.x), y: ok(g.y) }; };
    const gdBand = () => 16 / Math.max(.05, scale());
    function gdDown(p) { if (!P.gdOn) return false; const g = P.gd = gdOk(), b = gdBand(), tol = 6 / Math.max(.05, scale());
        const hx = g.x.findIndex(v => Math.abs(v - p.x) < tol), hy = g.y.findIndex(v => Math.abs(v - p.y) < tol);
        if (p.y >= 0 && p.y < b && p.x > b) { g.x.push(p.x); P.drag = { gd: 'x', i: g.x.length - 1 }; }
        else if (p.x >= 0 && p.x < b && p.y > b) { g.y.push(p.y); P.drag = { gd: 'y', i: g.y.length - 1 }; }
        else if (hx >= 0) P.drag = { gd: 'x', i: hx }; else if (hy >= 0) P.drag = { gd: 'y', i: hy }; else return false;
        drawOv(); return true; }
    function gdMove(p) { const d = P.drag, g = P.gd; g[d.gd][d.i] = Math.round(d.gd === 'x' ? p.x : p.y); d.out = d.gd === 'x' ? p.x < 0 || p.x > P.W : p.y < 0 || p.y > P.H; drawOv(); }
    function gdUp() { const d = P.drag, g = P.gd; P.drag = null; if (d.out) g[d.gd].splice(d.i, 1); P.dirty = true; drawOv(); }
    function gdDraw(x, k) { if (!P.gdOn) return; const g = gdOk(), b = gdBand(); x.save();
        x.fillStyle = 'rgba(255,255,255,.82)'; x.fillRect(0, 0, P.W, b); x.fillRect(0, 0, b, P.H); x.strokeStyle = 'rgba(107,68,56,.45)'; x.lineWidth = k; x.beginPath();
        for (let i = 0; i <= P.W; i += 10) { const L = i % 100 === 0 ? b : i % 50 === 0 ? b * .6 : b * .3; x.moveTo(i, 0); x.lineTo(i, L); }
        for (let j = 0; j <= P.H; j += 10) { const L = j % 100 === 0 ? b : j % 50 === 0 ? b * .6 : b * .3; x.moveTo(0, j); x.lineTo(L, j); } x.stroke();
        x.strokeStyle = '#3fb3e8'; x.lineWidth = 1.5 * k; x.setLineDash([6 * k, 4 * k]); x.beginPath(); g.x.forEach(v => { x.moveTo(v, 0); x.lineTo(v, P.H); }); g.y.forEach(v => { x.moveTo(0, v); x.lineTo(P.W, v); }); x.stroke(); x.restore(); }
    function down(e) {
        if (e.target.closest('.pp-fl')) return;
        if (!P.cbSw && isShp() && cbSt()) { cbDo(() => down(e), 1); if (P.drag) P.drag.cb = 1; else { paintFloats(); paintProps(); } return; }   // 〰 곡선 블록 = 곡선 도구 그대로 (블록 안 점 목록)
        if (e.pointerType === 'mouse' && e.button > 0 && e.button !== 1) return;
        if (P.mode === 'flt' && P.sfPn != null && sfPnDown(e)) return;   // 🖌 나오는 곳 칠하기
        if (P.mode === 'flt' && P.sfPth != null && sfPthDown(e)) return;   // ✏️ 종이에서 길 고치기
        if (P.mode === 'flt' && (sfWxDown(e) || sfEmDown(e))) return;   // ✨ 알갱이 나오는 곳 끌기
        if (P.mode === 'flt') { if (fltL() && P.rTab === 'ly') { P.rTab = 'bk'; paintProps(); return; } say('🪄 왼쪽 부품을 쌓아 필터를 만들어요 · 다른 레이어는 오른쪽 레이어 목록에서 골라요', 1800); return; }   // 종이를 누르면 = 필터 탭 (모양 · 패턴과 같게 · 2117)
        const st = $('ppStage'); try { st.setPointerCapture(e.pointerId); } catch (er) {}
        const p = toDoc(e); P.down = { id: e.pointerId, sx: e.clientX, sy: e.clientY, moved: false };
        if (gdDown(p)) return;   // 📏 안내선 (어느 모드에서나 먼저)
        if (P.gsel && !grpF() && P.cur && P.cur.type !== 'paper') { P.gsel = null; paintLayers(); } if (P.gsel && grpF()) { grpDown(p); return; }   // 📁 폴더 틀 (빈 폴더 = 그대로 그려요)
        const t = P.tool;
        if (isShp()) { shpDown(p); return; }   // 💠 모양 = 고르기 · 끌어 옮기기
        if (P.mode === 'px') {
            if (t === 'drop') { pick(p); return; }
            if (t === 'fill') { flood(p); return; }
            if (t === 'grad') { pxAuto(); if (!canPaint(P.cur)) return; P.drag = { gradPv: 1, a: p, b: p }; return; }
            if (t === 'smudge') { strokeStart(e, p); return; }
            if (t === 'lasso') { if (P.fl && xfDown(p)) return; if (P.fl && inFloat(p)) { P.drag = { flMove: 1, p0: p, dx: P.fl.dx, dy: P.fl.dy }; return; } commitFloat(); P.lasso = [p]; P.drag = { lasso: 1 }; return; }
            if (t === 'move') {
                const L = P.cur; if (!L || L.lock) { say('🔒 잠긴 레이어예요'); return; }
                if (L.type === 'photo') { histSt(); P.drag = { photo: 1, p0: p, ox: L.ox, oy: L.oy }; return; }
                if (L.type === 'px') { if (!P.fl) liftAll(); if (P.fl && xfDown(p)) return; if (P.fl) { P.drag = { flMove: 1, p0: p, dx: P.fl.dx, dy: P.fl.dy }; return; } return; }   // ✋ 선택 = 틀 (모서리 돌리기 · 변 늘이기 · 어디든 끌면 옮기기)
                if (L.type === 'vec') { histVec(L); P.drag = { vmoveAll: 1, p0: p }; return; }
                say('🧵 종이는 옮기지 않아요'); return;
            }
            strokeStart(e, p); renderAll(); return;
        }
        /* ✒️ 곡선 */
        if (t === 'pen') { penDown(p); return; }
        if (t === 'curve') { if (!needVec()) return; P.drag = { curve: [p] }; return; }
        if (t === 'line') { const L = needVec(); if (!L) return; P.drag = { newS: Object.assign(V0(), { k: 'path', pts: [{ x: p.x, y: p.y, hi: null, ho: null, sm: false }, { x: p.x, y: p.y, hi: null, ho: null, sm: false }], closed: false, sw: Math.max(2, P.vsw) }), a: p, line: 1 }; return; }
        if (simpOn()) { const L = needVec(); if (!L) return; histVec(L); P.drag = { simp: 1, hit: new Map(), r: (P.simpR || 20) / Math.max(.05, scale()) }; simpHit(p); drawOv(); return; }
        if (t === 'paint') { const s = topShape(p); if (!s) { say('🪣 칠할 모양을 눌러요'); return; } histVec(P.cur); s.fill = P.color; P.sel = s; P.cur.dirtyV = true; P.dirty = true; renderAll(); paintFloats(); return; }
        if (t === 'direct') {
            const pm = P.pm || 'move';
            if (pm === 'join') { joinDown(p); return; }   // 🔗 붙이기 = 고른 모양과 상관없이 선 끝 점 (도련 12-01)
            if (P.allPts && pm !== 'add' && !(P.sel && hitAnchor(P.sel, p))) { const L = P.cur, q = L && L.type === 'vec' ? [...L.shapes].reverse().find(z => z.k === 'path' && hitAnchor(z, p)) : null; if (q) { P.sel = q; P.many = [q]; P.pt = null; } }   // 👁 점 모두 보기 = 보이는 점을 바로 (그 모양이 저절로 골라져요)
            if (pm === 'add') { const s0 = P.sel && P.sel.k === 'path' ? P.sel : null, h0 = segHit(s0, p), s1 = h0 ? s0 : topShape(p), h = h0 || (s1 && s1.k === 'path' ? segHit(s1, p) : null); if (h) { P.sel = s1; P.many = [s1]; splitAt(s1, h.i, h.t); paintProps(); return; } }   // ➕ 누른 자리에 (고른 모양 먼저 · 아니면 누른 선)
            else if (pm === 'move' && (P.sel || (P.mpts || []).length)) {     // ✋ 옮기기 = 점 고르기 (도련 12-13 · Ctrl = 하나씩 · Shift = 사이 모두 · 고른 점 끌기 = 같이)
                const cand = [P.sel].concat((P.mpts || []).map(q => q.s)).filter((q, i, a) => q && a.indexOf(q) === i); let hs = null, h = null;
                for (const q of cand) { const t = hitAnchor(q, p); if (t && (!h || t.h || (!h.h && t.d < h.d))) { h = t; hs = q; } if (h && h.h) break; }
                if (h && h.h) { histVec(P.cur); P.mpts = []; P.pt = { s: hs, i: h.i }; P.drag = { anchor: h, s: hs, p0: p, mates: [] }; renderAll(); paintFloats(); return; }
                if (h) {
                    const M = P.mpts = P.mpts || [];
                    if (e.ctrlKey || e.metaKey) { if (!M.length && P.pt) M.push({ s: P.pt.s, i: P.pt.i }); const j = M.findIndex(q => q.s === hs && q.i === h.i); if (j >= 0) M.splice(j, 1); else M.push({ s: hs, i: h.i }); P.ptA = { s: hs, i: h.i }; P.pt = M.length === 1 ? { s: M[0].s, i: M[0].i } : null; P.sel = hs; renderAll(); return; }
                    if (e.shiftKey && P.ptA && P.ptA.s === hs) { const a = Math.min(P.ptA.i, h.i), b = Math.max(P.ptA.i, h.i); if (!M.length && P.pt) M.push({ s: P.pt.s, i: P.pt.i }); for (let j = a; j <= b; j++) if (!mpHas(hs, j)) M.push({ s: hs, i: j }); P.pt = null; P.sel = hs; renderAll(); return; }
                    P.ptA = { s: hs, i: h.i }; P.sel = hs;
                    if (M.length > 1 && mpHas(hs, h.i)) { histVec(P.cur); P.drag = { mgroup: 1, p0: p, orig: M.map(q => ({ a: q.s.pts[q.i], o: clone(q.s.pts[q.i]) })).filter(q => q.a) }; renderAll(); return; }
                    P.mpts = [{ s: hs, i: h.i }]; histVec(P.cur); P.pt = { s: hs, i: h.i }; P.drag = { anchor: h, s: hs, p0: p, mates: mates(P.cur, hs, h.i) }; renderAll(); paintFloats(); return;
                }
            }
            if (pm === 'move' && P.cur && P.cur.type === 'vec') { P.drag = { msw: 1, a: p, path: [p], go: false, add: e.ctrlKey || e.metaKey || e.shiftKey }; return; }   // ✋ 점이 아닌 곳을 누른 채 끌기 = 🎯 범위가 지나간 점 모두 (도련 12-13 : 상자 고르기는 뺐어요) · 그냥 누르기 = 그 자리 모양 고르기 (up)
            if (P.sel && pm !== 'move' && pm !== 'add') { const h = hitAnchor(P.sel, p);
                if (h && !h.h && pm === 'cut') { if (P.sel.k === 'path') cutAt(P.sel, h.i); paintFloats(); return; }   // ✂️ 분리 (붙은 점이면 같이 움직이던 것도 떼요)
                if (h && !h.h) { pointOp(P.sel, h.i, pm); return; } }               // ➖ ⌒ ∠ = 누른 점에 바로
            const s = topShape(p); P.sel = s; P.pt = null; P.mpts = []; if (s && s.k !== 'path') say('◦ 점은 점 찍기 · 곡선으로 그린 모양에 있어요 · 이 모양은 ↖️ 고르기로 크기 · 돌리기'); renderAll(); paintFloats(); paintProps(); return;
        }
        if (t === 'select') {   /* ↖️ 고르기 하나 (도련 12-25 '선택 · 점 고치기 · 옮기기가 헷갈려') : 틀 손잡이 = 크기 · 돌리기 · 점 = 점 옮기기 · 모양 = 고르고 옮기기 · 빈 곳 = 레이어 전체 옮기기 */
            const ah0 = P.sel && P.sel.k === 'path' && P.many.length < 2 ? hitAnchor(P.sel, p) : null;   // ◦ 점이 틀 손잡이와 겹치면 = 점 먼저 (손잡이는 점에서 조금 떨어져서)
            if (P.sel) { const h = hitHandle(P.sel, p); if (h === 'chain') { xfChain(); return; } if (h && !ah0) { histVec(P.cur); const b = bbox(P.sel); P.drag = { handle: h, s: P.sel, b0: b, orig: clone(P.sel), p0: p, c: { x: b.x + b.w / 2, y: b.y + b.h / 2 } }; return; } }
            if (ah0) { const ah = ah0; { histVec(P.cur); P.mpts = [{ s: P.sel, i: ah.i }]; P.pt = { s: P.sel, i: ah.i }; P.drag = { anchor: ah, s: P.sel, p0: p, mates: ah.h ? [] : mates(P.cur, P.sel, ah.i) }; renderAll(); paintFloats(); return; } }   // ◦ 점 = 바로 옮겨요
            const s = topShape(p);
            if (!s && !(P.addSel || e.shiftKey)) { P.sel = null; P.pt = null; P.many = []; const L = P.cur; if (L && L.type === 'vec' && L.shapes.length) { histVec(L); P.drag = { vmoveAll: 1, p0: p }; } renderAll(); paintFloats(); paintProps(); return; }   // 빈 곳 = 모두 같이 옮기기
            if ((P.addSel || e.shiftKey) && P.sel && s) { const M = P.many.length ? P.many : [P.sel]; P.many = M.includes(s) ? M.filter(q => q !== s) : M.concat(s); if (!P.many.length) P.many = [P.sel]; P.sel = P.many[P.many.length - 1]; P.addSel = false; if (P.many.length > 1) say(`➕ ${P.many.length}개 골랐어요 · 위 막대에서 합치기 · 정렬`); renderAll(); paintFloats(); paintProps(); return; }
            if (P.many.length > 1 && s && P.many.includes(s)) { histVec(P.cur); P.drag = { manyMove: 1, last: p }; return; }
            P.sel = s; P.pt = null; P.many = s ? [s] : []; P.addSel = false;
            if (s) { histVec(P.cur); P.drag = { smove: 1, s, last: p }; }
            renderAll(); paintFloats(); paintProps(); return;
        }
    }
    function move(e) {
        if (!P.cbSw && P.drag && P.drag.cb) { cbDo(() => move(e), 1); return; }
        if (!P.cbSw && !P.drag && isShp() && cbSt() && (P.cbT || 'pen') !== 'pen') { cbDo(() => move(e)); return; }   // 〰 곡선 블록 = 단순화 · 범위 동그라미 · 점 더하기 자리 미리 보기
        const p = toDoc(e), br = $('ppBr');
        { const st0 = $('ppStage'); if (st0.dataset.mode !== P.mode) st0.dataset.mode = P.mode; }   // 🖱 곡선 · 모양 · 패턴 = 보통 화살표 (도련 12-22)
        if (P.drag && P.drag.gd) { gdMove(p); return; }
        if (P.drag && (P.drag.gxf || P.drag.gmv)) { grpDrag(p, e); return; }
        if (!P.drag && window.XForm) xfHover(p);   // 🕹 조절 틀 위 = 마우스 모양 (⟳ · ↔ · ↕)
        if (P.drag && P.drag.xf) { xfDrag(p, e); return; }
        if (P.drag && P.drag.shp) { shpMove(p); return; }
        if (P.mode === 'px' && ['brush', 'pencil', 'marker', 'dot', 'air', 'erase', 'stamp', 'smudge'].includes(P.tool) && !P.hand) { const s = $('ppStage').getBoundingClientRect(), r = Math.max(4, (P.tool === 'pencil' ? Math.max(1, P.size * .35) : P.size / 2) * scale() * (P.tool === 'air' ? 3 : 1)); br.hidden = false; Object.assign(br.style, { left: (e.clientX - s.left - r) + 'px', top: (e.clientY - s.top - r) + 'px', width: r * 2 + 'px', height: r * 2 + 'px' }); } else br.hidden = true;
        if (P.pen && !P.drag) { P.pen.hover = p; drawOv(); }
        if (P.mode === 'vec' && (simpOn() || pickOn())) { P.hoverS = p; if (!P.drag) drawOv(); }
        if (P.mode === 'vec' && P.tool === 'direct' && P.pm === 'add' && !P.drag) { const h = segHit(P.sel && P.sel.k === 'path' ? P.sel : null, p); const q = h ? h.q : null; if ((q && !P.addHover) || (!q && P.addHover) || (q && P.addHover && dist(q, P.addHover) > .5)) { P.addHover = q; drawOv(); } }   // ➕ 찍힐 자리 미리 보기
        const d = P.drag; if (!d || !P.down || e.pointerId !== P.down.id) return;
        if (Math.hypot(e.clientX - P.down.sx, e.clientY - P.down.sy) > 3) P.down.moved = true;
        if (d.pan) { P.px = d.px + e.clientX - d.x; P.py = d.py + e.clientY - d.y; view(); return; }
        if (d.dts) { const ev = e.getCoalescedEvents ? e.getCoalescedEvents() : []; (ev.length ? ev : [e]).forEach(q => dtPut(toDoc(q))); return; }
        if (d.stroke) { const ev = e.getCoalescedEvents ? e.getCoalescedEvents() : [e]; (ev.length ? ev : [e]).forEach(q => stroke(toDoc(q), q.pressure)); renderAll(); return; }
        if (d.lasso) { P.lasso.push(p); drawOv(); return; }
        if (d.smudge) { const ev = e.getCoalescedEvents ? e.getCoalescedEvents() : [e]; (ev.length ? ev : [e]).forEach(q => smudgeTo(toDoc(q), q.pressure)); return; }
        if (d.gradPv) { d.b = p; drawOv(); return; }
        if (d.flMove) { P.fl.dx = d.dx + p.x - d.p0.x; P.fl.dy = d.dy + p.y - d.p0.y; renderAll(); return; }
        if (d.photo) { const L = P.cur; L.ox = d.ox + p.x - d.p0.x; L.oy = d.oy + p.y - d.p0.y; photoPaint(L); renderAll(); return; }
        if (d.moveL) { d.dx = p.x - d.p0.x; d.dy = p.y - d.p0.y; renderAll(); return; }
        if (d.vmoveAll) { const dx = p.x - d.p0.x, dy = p.y - d.p0.y; d.p0 = p; P.cur.shapes.forEach(s => moveShape(s, dx, dy)); P.cur.dirtyV = true; renderAll(); paintFloats(); return; }
        if (d.penPt) { const a = d.penPt; if (dist(a, p) > 3 / scale()) { a.ho = { x: p.x, y: p.y }; a.hi = { x: 2 * a.x - p.x, y: 2 * a.y - p.y }; a.sm = true; } P.cur.dirtyV = true; renderAll(); return; }
        if (d.curve) { d.curve.push(p); drawOv(); return; }
        if (d.simp) { simpHit(p); P.hoverS = p; drawOv(); return; }
        if (d.newS && d.line) { let b = p; if (e.shiftKey) { const an = Math.round(Math.atan2(p.y - d.a.y, p.x - d.a.x) / (Math.PI / 4)) * Math.PI / 4, L = dist(d.a, p); b = { x: d.a.x + Math.cos(an) * L, y: d.a.y + Math.sin(an) * L }; } d.newS.pts[1].x = b.x; d.newS.pts[1].y = b.y; drawOv(); return; }
        if (d.newS) { const b = e.shiftKey ? sq(d.a, p) : p; Object.assign(d.newS, { x: Math.min(d.a.x, b.x), y: Math.min(d.a.y, b.y), w: Math.abs(b.x - d.a.x), h: Math.abs(b.y - d.a.y) }); drawOv(); return; }
        if (d.manyMove) { P.many.forEach(q => moveShape(q, p.x - d.last.x, p.y - d.last.y)); d.last = p; P.cur.dirtyV = true; renderAll(); paintFloats(); return; }
        if (d.smove) { moveShape(d.s, p.x - d.last.x, p.y - d.last.y); d.last = p; P.cur.dirtyV = true; renderAll(); paintFloats(); return; }
        if (d.msw) { if (!d.go) { if (dist(p, d.a) * scale() < 4) return; d.go = true; if (!d.add) P.mpts = []; P.pt = null; sweepHit(d.a); } d.path.push(p); sweepHit(p); P.hoverS = p; renderAll(); return; }
        if (d.mgroup) { const dx = p.x - d.p0.x, dy = p.y - d.p0.y; d.orig.forEach(({ a, o }) => { a.x = o.x + dx; a.y = o.y + dy; if (a.hi && o.hi) { a.hi.x = o.hi.x + dx; a.hi.y = o.hi.y + dy; } if (a.ho && o.ho) { a.ho.x = o.ho.x + dx; a.ho.y = o.ho.y + dy; } }); P.cur.dirtyV = true; renderAll(); return; }   // ✋ 고른 점 같이
        if (d.anchor) {
            const a = d.s.pts[d.anchor.i];
            if (!d.anchor.h) { const dx = p.x - a.x, dy = p.y - a.y; [a].concat(d.mates || []).forEach(q => { q.x += dx; q.y += dy; if (q.hi) { q.hi.x += dx; q.hi.y += dy; } if (q.ho) { q.ho.x += dx; q.ho.y += dy; } }); }   // 닿은 점 (다른 선 끝 · 경계선) 도 같이
            else { const h = d.anchor.h, o = h === 'hi' ? 'ho' : 'hi'; a[h] = { x: p.x, y: p.y }; if (P.hSep) a.sm = false; if (a.sm && a[o]) { const L0 = Math.hypot(a[o].x - a.x, a[o].y - a.y), L1 = Math.hypot(p.x - a.x, p.y - a.y) || 1; a[o] = { x: a.x - (p.x - a.x) * L0 / L1, y: a.y - (p.y - a.y) * L0 / L1 }; } }
            P.cur.dirtyV = true; renderAll(); paintFloats(); return;
        }
        if (d.handle) {
            const s = d.s;
            if (d.handle === 'rot') { const a0 = Math.atan2(d.p0.y - d.c.y, d.p0.x - d.c.x), a1 = Math.atan2(p.y - d.c.y, p.x - d.c.x); let ang = a1 - a0; if (e.shiftKey) ang = Math.round(ang / (Math.PI / 12)) * (Math.PI / 12); d.ang = ang; rotShape(s, d.orig, ang, d.c); }
            else { const b0 = d.b0, q = localP(d.orig, p), cx = b0.x + b0.w / 2, cy = b0.y + b0.h / 2, lk = XForm.lock !== !!e.shiftKey;   // 🔵 변 = 가운데 기준 양쪽 똑같이 · 🔗 = 같은 비율 (도련 12-20)
                let w = b0.w, h = b0.h; if (d.handle === 'ex') { w = Math.max(4, Math.abs(q.x - cx) * 2); if (lk && b0.w) h = Math.max(4, b0.h * w / b0.w); } else { h = Math.max(4, Math.abs(q.y - cy) * 2); if (lk && b0.h) w = Math.max(4, b0.w * h / b0.h); }
                const x0 = cx - w / 2, y0 = cy - h / 2, x1 = cx + w / 2, y1 = cy + h / 2;
                scaleShape(s, b0, { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }, d.orig); }
            P.cur.dirtyV = true; renderAll(); paintFloats(); return;
        }
    }
    const sq = (a, p) => { const m = Math.max(Math.abs(p.x - a.x), Math.abs(p.y - a.y)); return { x: a.x + Math.sign(p.x - a.x || 1) * m, y: a.y + Math.sign(p.y - a.y || 1) * m }; };
    function up(e) {
        if (!P.cbSw && P.drag && P.drag.cb) { cbDo(() => up(e), 2); paintProps(); paintFloats(); return; }
        const d = P.drag; if (!P.down || e.pointerId !== P.down.id) return; P.down = null;
        if (!d) return;
        if (d.gd) { gdUp(); return; }
        if (d.dts) { P.drag = null; paintProps(); paintLayers(); drawOv(); return; }
        if (d.gxf || d.gmv) { P.drag = null; P.gF = null; P.dirty = true; renderAll(); paintLayers(); drawOv(); return; }
        if (d.stroke) { strokeEnd(); return; }
        if (d.xf) { P.drag = null; xfUp(d); return; }
        if (d.shp) { shpUp(); return; }
        P.drag = null;
        if (d.smudge) { P.dirty = true; renderAll(); return; }
        if (d.gradPv) { gradApply(d.a, d.b); drawOv(); return; }
        if (d.lasso) { lassoClose(); return; }
        if (d.moveL) { const L = P.cur, c = mkCv(P.W, P.H); c.getContext('2d').drawImage(L.cv, d.dx, d.dy); const x = L.cv.getContext('2d'); x.clearRect(0, 0, P.W, P.H); x.drawImage(c, 0, 0); P.dirty = true; renderAll(); return; }
        if (d.curve) { P.drag = d; curveEnd(); return; }
        if (d.simp) { simpApply(d); return; }
        if (d.msw) {                                                              // ✋ 지나간 점 모두 (이 레이어 모양 모두)
            if (!d.go) { const s = topShape(d.a); P.sel = s; P.pt = null; P.mpts = []; if (s && s.k !== 'path') say('◦ 점은 점 찍기 · 곡선으로 그린 모양에 있어요 · 이 모양은 ↖️ 고르기로 크기 · 돌리기'); renderAll(); paintFloats(); paintProps(); return; }   // 그냥 누르기 = 그 자리 모양 고르기
            const M = P.mpts || []; P.pt = M.length === 1 ? { s: M[0].s, i: M[0].i } : null; P.sel = M.length ? M[0].s : null; P.ptA = null;
            say(M.length ? `✋ 점 ${M.length}개를 골랐어요 · 고른 점을 끌면 같이 움직여요` : '✋ 지나간 자리에 점이 없어요', 1600); renderAll(); paintFloats(); return;
        }
        if (d.newS && d.line && dist(d.newS.pts[0], d.newS.pts[1]) < 4) d.newS.pts[1].x += 120;
        if (d.newS) { const s = d.newS; if (!d.line && s.w < 4 && s.h < 4) { Object.assign(s, { x: d.a.x - 60, y: d.a.y - 60, w: 120, h: 120 }); } const L = P.cur; histVec(L); L.shapes.push(s); symAdd(L, s); L.dirtyV = true; P.sel = s; P.dirty = true; setTool('select'); renderAll(); paintFloats(); paintProps(); return; }
        if (d.penPt || d.smove || d.anchor || d.mgroup || d.handle || d.vmoveAll || d.photo || d.flMove || d.manyMove) { P.dirty = true; renderAll(); paintFloats(); paintProps(); }   // 🎨 페인트 칸 = 끄는 동안 반 크기 → 놓으면 선명하게
    }
    function onKey(e) {
        if (!P.on || !P.keyOn || e.target.closest && e.target.closest('input, textarea')) return;
        const z = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z', y = (e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === 'y' || (e.shiftKey && e.key.toLowerCase() === 'z'));
        if (y) { e.preventDefault(); redo(); return; } if (z) { e.preventDefault(); undo(); return; }
        if (!P.cbSw && isShp() && cbSt() && ['Enter', 'Escape', 'Delete', 'Backspace'].includes(e.key)) { e.preventDefault(); cbDo(() => onKey(e), 2); return; }   // 〰 곡선 블록 = 곡선 단축키
        if (e.key === 'Enter' && P.pen) { penEnd(); return; }
        if ((e.key === 'Delete' || e.key === 'Backspace') && P.mode === 'vec' && P.tool === 'direct' && (P.mpts || []).length > 1) { e.preventDefault(); mptsDel(); return; }   // ✋ 고른 점 모두 빼기
        if ((e.key === 'Delete' || e.key === 'Backspace') && isShp() && shpCur()) { e.preventDefault(); shpDel(); return; }
        if ((e.key === 'Delete' || e.key === 'Backspace') && P.mode === 'vec' && P.sel) { e.preventDefault(); if (P.tool === 'direct' && P.pt) pointOp(P.pt.s, P.pt.i, 'rm'); else shapeAct('del'); return; }
        if (e.key === ' ' && !P.space) { P.space = true; document.addEventListener('keyup', function k(ev) { if (ev.key === ' ') { P.space = false; document.removeEventListener('keyup', k); } }); }
    }
    document.addEventListener('keydown', e => {                                // Esc = 그리던 것 먼저 끝내요 (태블릿 홈보다 · 잡는 단계에서)
        if (!P.on || !P.keyOn || e.key !== 'Escape' || !(P.pen || P.fl || P.sel)) return;
        if (isShp() && cbSt()) { e.stopImmediatePropagation(); cbDo(() => { if (P.pen) penEnd(); else { P.sel = null; P.pt = null; P.many = []; P.mpts = []; P.addSel = false; } }, 2); drawOv(); paintFloats(); paintProps(); return; }   // 〰 곡선 블록
        e.stopImmediatePropagation(); if (P.pen) penEnd(); else if (P.fl) commitFloat(); else { P.sel = null; P.pt = null; P.many = []; P.mpts = []; P.addSel = false; renderAll(); paintFloats(); paintProps(); }
    }, true);

    /* ================= 🪄 필터 레이어 (도련 12-22 '평면 그림에 입체적인 느낌' → 12-23 필터 레이어) =================
       - 필터 레이어 (type 'fx') 값 L.env = 산 필터 { k 종류, a 진하기, b 흐림, ln 높이, lx · ly 빛 자리, mv 움직임, sc 배경도 같이 } · 쌓은 필터 { k, st, a, mv, nm, fid } (js/envfx.js · js/stackfx.js) · 소스 그림은 그대로
       - 화면 = compose 가 envImg 로 (움직이는 필터 = 1초 15장) · 완료 = moBake 가 장면으로 (멈춘 필터 = 한 장) · 하얀 테두리 없이 */
    const fltOk = L => !!L && (L.type === 'fx' || fxSrcOk(L));   // 🪄 필터 = 그 레이어에 바로 (사본 없이 원본이 바뀌어요 · 도련 12-25) · 원본 없이 = 빈 필터 줄
    const envOn = L => !!(L && L.env && fltOk(L) && window.EnvFx && EnvFx.kind(L.env));
    function cvSig(c) { const d = new Uint32Array(c.getContext('2d').getImageData(0, 0, c.width, c.height).data.buffer); let h = 2166136261; for (let i = 0; i < d.length; i++) h = Math.imul(h ^ d[i], 16777619); return (h >>> 0).toString(36) + c.width; }   // 그림 지문 (같은 그림인지)
    const envPlace = b => b && { x: (b[0] + b[2]) / 2, y: b[3], h: Math.max(20, b[3] - b[1]), w: b[2] - b[0] };
    const envBox = L => envPlace(alphaBox(layerImg(L)) || (L && L.type === 'fx' ? [0, 0, P.W, P.H] : null));   /* 빈 필터 줄 (혼자 서는 필터) = 종이 전체 (도련 12-26 · 눈 · 불꽃 배경) */                        // 서 있는 자리 : 바닥 · 키 (종이 px) · 필터 레이어 = 소스 그림의 자리
    /* ⏱ 물결 한 바퀴 = 모두 1초 촘촘이 (도련 12-22 '1초 촘촘이로 다 적용해줘' · 2초는 답답 · 그냥 빠르게는 흐물) · 🎬 모션 = 모션 시간 안에 딱 떨어지게 여러 번 (2초 = 2번 · 1.5초 = 0.75초씩 2번) · 간격을 같이 줄여서 빠르기는 늘 같아요 (js/envfx.js q) */
    const envSec = L => envOn(L) ? EnvFx.sec(L.env) : 1;
    /* 🗂 필터 '모양 레이어 가져오기' (도련 12-25 추천 B · 무늬는 💠 모양에서 · 필터는 가져다 써요) : 쌓은 차례 st.ly = 💠 모양 레이어 번호 → 두 번째 그림 (종이 크기) */
    const layShp = () => P.layers.filter(l => l.gsh && (l.shapes || []).some(q => q.sh)).reverse();
    function layOf(L) { const st = stkOf(L); if (!st || !st.ly || !SF().useG(st)) return null; const S = P.layers.find(l => l.id === st.ly && l.gsh); if (!S) return null;
        const j = JSON.stringify(S.shapes.map(q => q.sh)); let hh = 5381; for (let i = 0; i < j.length; i++) hh = (hh * 33 ^ j.charCodeAt(i)) >>> 0; return { S, g2: layerImg0(S), g2tr: [0, 0, P.W, P.H], g2k: hh.toString(36) + j.length }; }
    /* ✍️ 그려지기 = 〰 곡선 블록만 있는 모양 레이어면 그은 선을 차례대로 (종이 px 점 · js/stackmo.js) · 다른 그림 = 종이에 그은 길 */
    function lnOf(L) { const st = stkOf(L); if (!st || !L.gsh || !st.L.some(q => q.on !== false && (q.t === 'drawon' || q.t === 'ein'))) return null; const key = JSON.stringify(L.shapes.map(q => q.sh)) + P.W + 'x' + P.H; if (L._lk === key) return L._ln; L._lk = key; const out = [], bz = (a, b, c, d, t) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d; }, H = c => /^#[0-9a-f]{6}$/i.test(c || '') ? c : '', r = n => Math.round(n * 10) / 10;
        const ok = L.shapes.every(q => !q.sh || q.sh.steps.every(k => k.on === false || k.t === 'curve')); if (!ok) return (L._ln = null);
        L.shapes.forEach(q => { const sh = q.sh; if (!sh) return; const dD = a => { const b = shpToPx(sh, [+a.x || 0, +a.y || 0]); return { x: b[0], y: b[1] }; }, k = cbK(sh); sh.steps.forEach(m => { if (m.on === false) return; (m.v.ps || []).forEach(g => { const V = cbToV(g, dD, k, +m.v.w || 0); if (V.k !== 'path' || !V.pts.length) return; const A = V.pts, o = [r(A[0].x), r(A[0].y)];
            const seg = (a, b) => { if (!a.ho && !b.hi) { o.push(r(b.x), r(b.y)); return; } const h1 = a.ho || a, h2 = b.hi || b, n = Math.max(4, Math.min(60, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 3))); for (let i = 1; i <= n; i++) o.push(r(bz(a.x, h1.x, h2.x, b.x, i / n)), r(bz(a.y, h1.y, h2.y, b.y, i / n))); };
            for (let i = 1; i < A.length; i++) seg(A[i - 1], A[i]); if (V.closed && A.length > 1) seg(A[A.length - 1], A[0]); if (V.closed && o.length > 6 && Math.hypot(o[0] - o[o.length - 2], o[1] - o[o.length - 1]) < .2) o.length -= 2;
            out.push({ p: o, w: V.stroke ? r(V.sw) : 0, c: H(V.stroke) || H(m.v.col) || H(sh.c) || '#000000', f: V.closed ? H(V.fill) : '', z: !!V.closed, o: V.op == null ? 1 : V.op }); }); }); });
        return (L._ln = out.length ? out : null); }
    const envLn = L => { const ln = lnOf(L); return ln ? Object.assign({}, L.env, { st: Object.assign({}, L.env.st, { ln }) }) : L.env; };
    function envGo(L, src, tr, vr, w, h, t, box, at, same, q) { const G2 = layOf(L); return EnvFx.run(src, Object.assign({}, envLn(L), { pg: [0, 0, P.W, P.H] }, G2 ? { g2: G2.g2, g2tr: G2.g2tr, g2k: G2.g2k } : {}, { q: q || 2, tr, vr, W: w, H: h, box, at, t, same, page: P.kind === 'seal' || P.kind === 'piece' ? [0, 0, P.W, P.H] : null })); }
    function envFull(L) {                                                      // 필터까지 입힌 레이어 그림 (종이 크기 · 멈춘 장면) · 필터가 없으면 그대로
        const im = layerImg(L); if (!envOn(L)) return im; const box = envBox(L), W = [0, 0, P.W, P.H], o = box && envGo(L, im, W, W, P.W, P.H, .2, box); if (!o) return im; const c = mkCv(P.W, P.H); c.getContext('2d').drawImage(o, 0, 0); return c;
    }
    function envImg(L) {                                                       // 화면에 보일 그림 (P.envV = 그림이 바뀔 때마다 · P.envF = 지금 장면)
        const im = layerImg(L); if (P.drag && P.drag.moveL && L === P.cur && L._ec) return L._ec; const v = P.envV, W = [0, 0, P.W, P.H]; let same = true;
        if (L._ev !== v) { L._ev = v; L._ebx = envBox(L); same = false; } if (!L._ebx) return im; const sa = shpAnimL(L); if (sa) same = false;   // ◆ 움직이는 모양 + 필터 = 장마다 원본을 다시 올려요
        const t = EnvFx.anim(L.env) ? ((P.envF || 0) % (envSec(L) * ANIM_FPS) / (envSec(L) * ANIM_FPS)) : .2, key = [v, t, JSON.stringify(L.env), sa ? L._ver : 0].join(); if (L._ek === key && L._ec) return L._ec;
        const s = Math.min(1, 800 / Math.max(P.W, P.H)), w = Math.round(P.W * s), h = Math.round(P.H * s), o = envGo(L, im, W, W, w, h, t, L._ebx, null, same); if (!o) return im;
        if (!L._ec || L._ec.width !== P.W || L._ec.height !== P.H) L._ec = mkCv(P.W, P.H); const x = L._ec.getContext('2d'); x.clearRect(0, 0, P.W, P.H); x.imageSmoothingQuality = 'high'; x.drawImage(o, 0, 0, w, h, 0, 0, P.W, P.H); L._ek = key; return L._ec;
    }
    let envIv = 0, envCost = 0;
    const shpT = sh => { const n = window.ShapeKit.tsOf(sh) * ANIM_FPS; return ((P.envF || 0) % n) / n; };   // ◆ 움직이는 모양 = 지금 때 (0 ~ 1)
    const shpAnimL = l => l.gsh && l.vis && window.ShapeKit && (l.shapes || []).some(q => q.sh && ShapeKit.anim(q.sh));
    function envLoop() {                                                       // 🌊 움직이는 필터가 있을 때만 1초 15장 (느린 기기 = 쉬엄쉬엄)
        const need = () => P.on && P.layers.some(l => (l.vis && envOn(l) && EnvFx.anim(l.env)) || shpAnimL(l)); if (envIv || !need()) return; let skip = 0;
        envIv = setInterval(() => { if (!need()) { clearInterval(envIv); envIv = 0; return; } if (document.hidden || P.saving || P.drag || P.envBusy || skip-- > 0) return;
            const t0 = performance.now(); P.envF = Math.floor(performance.now() / 1000 * ANIM_FPS); P.layers.forEach(l => { if (shpAnimL(l)) l.dirtyV = true; }); P.envTk = 1; try { render(); } finally { P.envTk = 0; } envCost = envCost * .8 + (performance.now() - t0) * .2; skip = envCost > 40 ? Math.min(6, Math.round(envCost / 40)) : 0; }, 1000 / ANIM_FPS);
    }
    function envFrames(L, k) {                                                 // 완료 때 장면 그리기 (t 0 ~ 1 · 크기 z · 모션 세상 ws 칸 · 가운데 cx, cy) → 캔버스 · 필터 레이어만 (모션 레이어엔 필터가 없어요 · 2064)
        const box = envBox(L); let first = true;
        return (t, z, ws, cx, cy) => { const c = mkCv(z, z); if (!box) return c; const sa = shpAnimL(L), f0 = P.envF; if (sa) { P.envF = Math.round((t % 1) * envSec(L) * ANIM_FPS); L.dirtyV = true; }   // ◆ 움직이는 모양 = 그 장의 모양으로
            const src = layerImg(L), W = [0, 0, P.W, P.H], sd = ws / k; if (sa) P.envF = f0;
            const o = envGo(L, src, W, [P.W / 2 + (cx - 256) / k - sd / 2, P.H / 2 + (cy - 256) / k - sd / 2, sd, sd], z, z, EnvFx.anim(L.env) ? t % 1 : .2, box, null, !first && !sa, 2); first = false; c.getContext('2d').drawImage(o || src, 0, 0, z, z); return c; };
    }
    async function fxSvg(vb, wh) {                                             // 🪞 움직이는 필터가 있는 스티커 = 겹마다 원래 그림 + 속성 (js/fxlive.js · 필터 겹 4 까지 · 도련 12-23 '여러 개도 가볍게') → 주소 · 안 되는 겹 (모션 · CSS · SVG · 클리핑 · 투명도 · 혼합) 이 닿으면 '' (장면으로)
        if (!window.FxPic) return ''; const hit = q => q && q[0] < vb[0] + vb[2] && q[1] < vb[1] + vb[3] && q[2] > vb[0] && q[3] > vb[1], out = []; let nf = 0, st = null;
        const flush = async () => { if (!st) return; const r = cropCv(st); st = null; if (r) out.push({ tr: [r.x, r.y, r.c.width, r.c.height], href: await cvBest(r.c) }); };   // 필터 없는 겹들 = 한 장으로 묶어요
        for (const l of P.layers) { if (!l.vis || l.type === 'paper' || l.op === 0) continue; const E = envOn(l), q = E ? await moRect(l) : alphaBox(layerImg(l)); if (!hit(q)) continue;
            if (l.type === 'css' || l.type === 'svg' || l.clip || l.op < 1 || (l.blend && l.blend !== 'source-over') || (E && shpAnimL(l))) return '';   // ◆ 움직이는 모양 + 필터 = 장면으로 굽기
            if (E && EnvFx.anim(l.env)) { if (++nf > 4) return ''; await flush(); const box = envBox(l), r = cropCv(layerImg(l)) || (l.type === 'fx' ? { x: 0, y: 0, c: mkCv(2, 2), z: 1 } : null); if (!box || !r) return '';   /* 혼자 서는 필터 = 빈 그림 + 속성 (장면으로 굽지 않아요 · 가벼워요 · 12-26) */  const G2 = layOf(l), g2 = G2 ? gsOne(G2.S) : ''; if (G2 && !g2) return ''; out.push(Object.assign({ env: Object.assign({}, EnvFx.DEF, envLn(l)), box, tr: r.z ? [0, 0, P.W, P.H] : [r.x, r.y, r.c.width, r.c.height], href: r.z ? r.c.toDataURL() : await cvBest(r.c) }, g2 ? { g2 } : {})); continue; }   // 🗂 가져온 💠 모양 레이어 = 레시피 그대로 (그림 파일 아님 · 가벼워요)
            if (!st) st = mkCv(P.W, P.H); st.getContext('2d').drawImage(envFull(l), 0, 0); }
        await flush(); if (!nf) return ''; const page = [0, 0, P.W, P.H];
        return svgData(out.length === 1 ? FxPic.make(Object.assign({ page, vb, wh }, out[0])) : FxPic.make({ L: out, page, vb, wh }));
    }
    /* ⚡ 모양 스티커 = 레시피 그대로 (도련 12-23 '용량이 작으면 더 많이 저장 · 계산은 GPU 라 순간') : <svg data-gs="레시피"> · 그림은 다이어리에서 셰이더가 한 번 (js/fxlive.js → js/glshape.js pic)
       vb 안에 보이는 레이어가 모두 ⚡ 모양일 때만 (다른 레이어가 섞이면 '' = 그림 · svg 그대로) · seal = 흰 테두리 (칼선 SEAL_R) 도 셰이더가 */
    function clipOn(l) { if (!l.clip) return false; let j = P.layers.indexOf(l) - 1; while (j >= 0 && P.layers[j].clip) j--; const B = P.layers[j]; return !!B && B.vis && B.type !== 'paper'; }   // 📎 아래 그림이 숨었으면 = 클리핑 없이 (종이 가득 패턴)
    function gsSvg(vb, wh, seal) {
        const hit = q => q && q[0] < vb[0] + vb[2] && q[1] < vb[1] + vb[3] && q[2] > vb[0] && q[3] > vb[1], L = [];
        for (const l of P.layers) { if (!l.vis || l.type === 'paper' || l.op === 0) continue; const q = alphaBox(layerImg(l)); if (!hit(q)) continue;
            if (!l.gsh || envOn(l) || gmOn(l) || clipOn(l) || l.op < 1 || (l.blend && l.blend !== 'source-over')) return ''; L.push(l.shapes.filter(s => s.sh).map(s => s.sh)); }
        if (!L.length) return ''; const E = seal ? { r: SEAL_R, c: '#ffffff' } : P.cut && P.cut.on ? { r: +P.cut.w || 0, c: P.cut.c || '#ffffff' } : null; return gsJ(L, E, vb, wh); }
    function gsOne(S) { const L = [S.shapes.filter(q => q.sh).map(q => q.sh)]; return L[0].length ? gsJ(L, null, [0, 0, P.W, P.H], [Math.round(P.W), Math.round(P.H)]) : ''; }   // 🗂 💠 모양 레이어 하나 = 종이 크기 레시피 (필터가 가져다 써요)
    function gsJ(L, E, vb, wh) { const N = v => Math.round(v * 100) / 100;
        const K = window.ShapeKit, DEF = { ox: 0, oy: 0, sx: 1, sy: 1, r: 0 }, sm = sh => { const o = {}; Object.keys(sh).forEach(k => { if (k === 'steps' || k === 'id' || k === 'gpu' || DEF[k] === sh[k]) return; o[k] = sh[k]; });   // 🗜 기본값은 빼고 (받을 때 부품 기본값으로 채워요)
            o.s = sh.steps.map(st => { const d = K.P[st.t] ? K.P[st.t].d : {}, v = {}; Object.keys(st.v).forEach(k => { if (JSON.stringify(st.v[k]) !== JSON.stringify(d[k])) v[k] = st.v[k]; }); const q = { t: st.t }; if (Object.keys(v).length) q.v = v; if (!st.on) q.o = 0; if (st.ak) q.k = st.ak; return q; }); return o; };
        const J = { v: 1, u: N(shpU()), W: P.W, H: P.H, E, L: L.map(A => A.map(sm)) }, txt = JSON.stringify(J).replace(/`/g, '\\u0060').replace(/&/g, '\\u0026').replace(/</g, '\\u003c').replace(/"/g, '`');   // 글 안 " = ` (svg 주소에서 덜 늘어나요)
        return svgData(`<svg data-gs="${txt}" xmlns="http://www.w3.org/2000/svg" width="${wh[0]}" height="${wh[1]}" viewBox="${vb.map(N).join(' ')}"></svg>`); }
    /* ---- 필터를 쌓을 레이어 ---- */
    const fltL = () => fltOk(P.cur) ? P.cur : null;   // 필터를 쌓을 곳 = 고른 레이어 그대로
    function fxMake() {                                                        // 🪄 필터 = 고른 레이어에 바로 · 종이 · 아무것도 안 골랐으면 빈 필터 줄 하나
        const S = P.cur; if (fltOk(S)) return S;
        if (!S || S.type === 'paper') { histSt(); const N = addLayer('fx', lyName('fx')); P.cur = N; P.sel = null; P.dirty = true; renderAll(); paintLayers(); return N; }
        say(stkNo(), 2600); return null;
    }
    function fltChg() { P.dirty = true; renderAll(); }
    const fltGrOf = k => (EnvFx.KINDS[k] && EnvFx.KINDS[k].gr) || '반사 · 햇빛', fltGrs = () => [...new Set(Object.keys(EnvFx.KINDS).map(fltGrOf))];   // 🗂 필터 묶음 (도련 12-22 · 모두 60가지라 탭으로)
    /* 작은 그림 = 곰돌이로 미리 만들어 둔 것 (도련 12-22 '샘플로 계산도 다 끝난 상태에서 보여주기만') : 묶음마다 한 장 (세로 = 필터 · 가로 = 장면 15) · 고른 묶음만 불러와요 · 셈 없음 · 다시 만들기 = tests/bake_flt.py (필터를 더하거나 모습 · 차례를 바꾸면) */
    const FLT_PIC = ['img/flt/1.webp?v=db39f93a1b', 'img/flt/2.webp?v=4a1c2d59d6', 'img/flt/3.webp?v=35322108fe', 'img/flt/4.webp?v=d4c5b8e11b', 'img/flt/5.webp?v=fab9ea213b', 'img/flt/6.webp?v=6b9fdc04b9'];
    /* 🪄 필터 모드 (도련 12-23 '패턴과 모션 사이에 필터 카테고리') = 왼쪽 부품 · 오른쪽 쌓은 차례 · 종이 = 고른 레이어에 바로 입혀진 모습 · 엔진 · 저장 = js/stackfx.js
       - 레이어 값 env = { k, st 쌓은 차례, a, mv, nm, fid } · 바꿀 때마다 새 env (↶ 되돌리기가 그대로 먹어요) · 다 빼면 env 없음 */
    const stkNo = () => fxSrcOk(P.cur) ? `부품을 누르면 '${P.cur.name}' 에 필터 줄이 붙어요` : !P.cur || P.cur.type === 'paper' ? '부품을 누르면 혼자 서는 필터 줄이 생겨요 (배경 · 무늬)' : '🪄 필터는 그림 · 곡선 · 모양 · 사진 레이어에 붙여요';
    let sfN0 = 0; const sfU = () => (Date.now() % 1e7).toString(36) + (sfN0++ % 1296).toString(36), sfUid = st => st.L.forEach(q => { if (!q.uid) q.uid = sfU(); });   // 🔗 단계 이름표 (다른 층 고르기가 차례를 바꿔도 따라가요)
    const SF = () => window.StackFx, stkOf = L => L && L.env && L.env.st ? L.env.st : null, sfN = v => Math.round(v * 1000) / 1000;
    function stkPut(L, st) { st = SF().clean(st); if (!st.L.length) delete L.env; else { const o = L.env || {}; L.env = Object.assign({}, EnvFx.DEF, { k: SF().reg(st) || 'stk', st, a: 100, mv: true, nm: o.st ? o.nm || '' : '', fid: o.st ? o.fid : undefined }); } paintLayers(); fltChg(); }
    window.ppSfSet = (i, fn) => stkEdit(st => { const s2 = st.L[i]; if (s2) { fn(s2); if (s2.ppMo) { const B = sfB(); if (B) s2.pp = s2.ppMo.map(([x, y]) => B.d2s({ x: P.W / 2 + (x - 256) * P.W / 512, y: P.H / 2 + (y - 256) * P.W / 512 }).map(v => Math.round(v * 1e4) / 1e4)); delete s2.ppMo; delete s2.pt; } if (s2.pp && !s2.pt) Object.assign(s2, ppToPt(s2.pp)); } });   /* ppMo = 모션 무대 512 px 길 (예시 보기) → 종이 */   /* 💡 예시 보기 = 손잡이 · 줄 · 막대 칸 값을 한 번에 (padtour do 걸음) */
    function stkEdit(fn, keep) { const L = fltL() || (keep ? null : fxMake()); if (!L) return; if (!keep || !P.stkH) histSt(); if (keep) P.stkH = 1; const st = JSON.parse(JSON.stringify(stkOf(L) || { v: 1, L: [] })); fn(st); stkPut(L, st); if (!keep) { paintProps(); stkW(); } else stkW(); }
    function stkW() { const b = $('ppSfW'), L = fltL(), st = stkOf(L); if (!b) return; const w = st ? SF().weight(st) : 0, m = $('ppSfE'); b.style.width = Math.min(100, w * 100) + '%'; b.className = w > 1 ? 'x' : w > .7 ? 'h' : ''; if (m) m.textContent = st && SF().err ? '⚠️ ' + SF().err : ''; }
    function stkTools() {
        const F = SF(), my = P.sfTab === 'my'; if (!NodeFx.onpic) NodeFx.onpic = () => { if (P.on) { P.layers.forEach(l => { l._ek = ''; }); renderAll(); } };   // 🧩 내 부품 속 그림이 다 오면 다시 그려요
        $('ppToolT').innerHTML = `<span class="pp-sft"><button type="button" data-sftab="pt" class="${my ? '' : 'on'}">🪄 부품</button><button type="button" data-sftab="my" class="${my ? 'on' : ''}">🛍 내 필터</button></span>`;
        if (my) { const L = fltL(), e = L && L.env;   // 🛍 내 필터 = 기존 필터 (나중에 산 것만) + 내가 쌓아 저장한 것 · 누르면 고른 레이어에 바로 (한 레이어 = 필터 하나)
            $('ppTools').innerHTML = `<div class="pp-sfg2"><h5>🪄 내가 만든 필터</h5><div class="pp-sfmy" id="ppSfMy"></div></div><button type="button" class="pp-sfno" data-k="">🚫 필터 빼기</button>`
                + fltGrs().map((g, gi) => `<div class="pp-sfg2"><h5>${g}</h5><div class="pp-flt-g">${Object.entries(EnvFx.KINDS).filter(([k]) => fltGrOf(k) === g).map(([k, K], i) => `<button type="button" data-k="${k}" title="${esc(K.tip)}" class="${e && !e.st && e.k === k ? 'on' : ''}"><i class="pp-fpic"><img src="${FLT_PIC[gi]}" alt="" loading="lazy" draggable="false" style="top:${-i * 100}%${K.mv ? `;animation-duration:${K.sec || 1}s` : ';animation:none'}"></i>${K.n}</button>`).join('')}</div></div>`).join('');
            ndNew('flt'); $('ppOpt').innerHTML = ''; stkMy(); return; }
        const TN = ['pk', 'sk', 'lv', 'pc', 'yl', 'sk', 'yl', 'lv'];   // 묶음 색 = 💠 모양 · 🔲 패턴 부품 칸과 같은 다섯 빛 (도련 12-24 '하나의 툴처럼')
        $('ppTools').innerHTML = `<div id="ppNdMy" data-kd=""></div>` + F.GO.map(g => [...F.G[g], g]).map(([n, c, d, g]) => { const ps = Object.entries(F.D).filter(([k, x]) => x.g === g), tone = TN[g] || 'pk'; if (!ps.length) return '';   // 🧸 내 그림 · 🧷 섞기 = 없앴어요 (그림 앞 · 뒤는 레이어 줄로 · 도련 12-24)
            return `<div class="pp-shgrp ${tone}" title="${esc(d)}"><b class="pp-shgt">${esc(n.replace(/^\S+\s/, ''))}<em>${ps.length}</em></b><div class="pp-tools pp-shgi pp-sfgi">${ps.map(([k, x]) => `<button type="button" data-sfa="${k}" title="${esc(x.n + ' · ' + x.d)}"><i class="pp-ti ${tone}">${x.ic}</i><small>${esc(x.n)}</small></button>`).join('')}</div>${g === 0 ? '' : ''}</div>`; }).join('');   /* 🔲 무늬 = 모양 하나에서 (도련 12-25 · 필터 줄무늬 · 점 · 체크 · 비늘 부품 영구 삭제 · 모눈은 모양에 없어 남겨요) */
        $('ppOpt').innerHTML = `<h4>🐢 무거운 정도</h4><div class="pp-sfw"><i id="ppSfW"></i></div><p class="pp-hint" id="ppSfE"></p>
            
            <div class="pp-sfb"><input id="ppSfNm" maxlength="20" placeholder="필터 이름" value="${esc((stkOf(fltL()) && fltL().env.nm) || '')}"><button type="button" data-sfk="save">💾 내 필터에 저장</button><button type="button" data-sfk="savemo">🎬 움직임만 저장</button><button type="button" data-sfk="clr">🗑 모두 빼기</button></div>`;
        stkW(); ndNew(''); ndMy('');
    }
    /* ＋ 만들기 단추 = 메뉴 맨 아래 (도련 12-27 '만들기 버튼들 제일 하단에 배치해줘') */
    function ndNew(kd) { $('ppTools').insertAdjacentHTML('beforeend', `<button type="button" class="pp-ndnew" data-ndnew="${kd}">＋ ${kd === 'flt' ? '필터' : '부품'} 만들기</button>`); }
    /* 🧩 내 부품 (🪄 필터 '' · 💠 모양 shp) (도련 12-27 · 노드로 직접 만든 것) = 앱 것과 똑같이 누르면 쌓여요 · 종류 (kd) 마다 제 칸에만 · ✏️ = 만들기 창에서 고치기 (js/nodemake.js) · 저장 = 드라이브 도안 폴더 '부품-' · '모양-' · 필터는 '필터-' (js/nodefx.js store) */
    const NDT = { shp: 'nd', pat: 'ndp', mod: 'ndm' };   // 💠 모양의 내 부품 = 모양 · 무늬 · 앞 모양을 바꾸는 부품 → 쌓는 블록
    const NDK = { '': ['내 부품', '🧩', '부품을', '이미 쌓은 필터는'], shp: ['내 부품', '🧩', '부품을', '이미 그린 모양은'], flt: ['내 필터', '🪄', '필터를', ''] };
    async function ndMy(kd) { const box = () => { const g = $('ppNdMy'); return g && g.dataset.kd === kd ? g : null; }; if (!box()) return; P.ndL = P.ndL || {}; const [n, ic] = NDK[kd]; let A = P.ndL[kd] || []; const put = () => { const g = box(); if (!g) return; g.innerHTML = !A.length ? '' : `<div class="pp-shgrp lv" title="내가 만든 ${n.slice(2)}"><b class="pp-shgt">${n}<em>${A.length}</em></b><div class="pp-tools pp-shgi pp-sfgi pp-ndgi">${A.map(x => `<span><button type="button" data-ndadd="${x.id}" title="${esc(x.x.nm || n)}">${x.th ? `<img src="${x.th}" alt="">` : `<i class="pp-ti lv">${ic}</i>`}<small>${esc(x.x.nm || n)}</small></button><button type="button" class="e" data-nded="${x.id}" aria-label="고치기">✏️</button><button type="button" class="d" data-nddel="${x.id}" aria-label="버리기">🗑</button></span>`).join('')}</div></div>`; };
        put(); try { A = P.ndL[kd] = await NodeFx.store.list(kd); } catch (er) { console.warn('🧩 ' + n, er); return; } put(); }
    /* 만들기 창에 보일 그림 = 고른 레이어 그림 (부품 좌표 = 그림 가운데 0.5 · 긴 쪽 0.6 · js/nodefx.js run 과 같은 자) · 그림이 없으면 null (곰) */
    function ndIm() { const L = P.cur && P.cur.type !== 'paper' && fltOk(P.cur) ? P.cur : null, b = L && alphaBox(layerImg(L)); if (!b) return null; const z = 1024, k = .6 * z / Math.max(b[2] - b[0], b[3] - b[1], 1), c = mkCv(z, z), x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(layerImg(L), z / 2 - (b[0] + b[2]) / 2 * k, z / 2 - (b[1] + b[3]) / 2 * k, P.W * k, P.H * k); return c; }
    async function ndOpen(id, kd) { const [n, , what] = NDK[kd]; try { await jsNeed('nodemake'); const nd = id ? await NodeFx.store.get(id, kd) : null; if (id && !nd) { say(what + ' 불러오지 못했어요', 2200); return; }
        await NodeMake.open({ kd, nd, im: kd === 'shp' ? null : ndIm(), save: async (q, th) => { if (!id) { const A = (kd === 'flt' ? P.sfL : (P.ndL || {})[kd]) || []; q = NodeFx.clean(Object.assign({}, q, { n: n + ' ' + (Math.max(0, ...A.map(x => +((x.x.nm || '').startsWith(n + ' ') && /^\d+$/.exec((x.x.nm || '').slice(n.length + 1)) || 0))) + 1) })); }
            const nid = String(await NodeFx.store.save(id, q, th)), nw = NodeFx.clean(Object.assign({}, q, { id: nid }));
            if (kd === 'shp') { if (id) ndShpSet(nw); else shpAdd(NDT[nw.kd], ndV(nw)); ndMy(kd); return; }
            if (kd === 'flt') { const L = id ? fltL() : fltL() || fxMake(), st = L && stkOf(L); if (id) { if (st && L.env.fid === id) ndSwap(s => s.nd.kd === 'flt', nw); } else if (L) { histSt(); delete L.env; stkPut(L, { v: 1, L: [SF().mk('my', nw)] }); L.env.nm = nw.n; L.env.fid = nid; } stkTools(); paintProps(); return; }
            if (!id) ndPush(nw); else ndSwap(s => s.nd.id === id, nw); ndMy(kd); } }); } catch (er) { console.warn('🧩 만들기', er); say('만들기 창을 열지 못했어요', 2200); } }
    /* 고친 것 = 지금 쌓은 · 그린 같은 것도 바로 (내가 바꾼 막대 값은 그대로) */
    const ndKeep = (o, v, nw) => { const old = o ? NodeFx.def(o).ps : [], r = {}; NodeFx.def(nw).ps.forEach(a => { const b = old.find(q => q[0] === a[0]); r[a[0]] = b && isFinite(v[a[0]]) && v[a[0]] !== b[2] ? Math.max(a[3], Math.min(a[4], v[a[0]])) : a[2]; }); return r; };
    function ndSwap(is, nw) { const st = stkOf(fltL()), hit = s => s.t === 'my' && s.nd && is(s); if (!st || !st.L.some(hit)) return; stkEdit(st2 => { st2.L.forEach((s, i) => { if (!hit(s)) return; const m = SF().mk('my', nw); Object.assign(m.v, ndKeep(s.nd, s.v, nw)); Object.keys(m.v).forEach(k => { if (s.at && s.at[k]) m.at[k] = s.at[k]; }); st2.L[i] = Object.assign(m, { on: s.on, uid: s.uid }, s.du != null ? { du: s.du } : {}); }); }); }
    const ndV = nd => Object.assign({ nd }, ndKeep(null, {}, nd));               // 💠 내 모양 블록 값 = 모양 + 꺼낸 값의 처음
    function ndShpSet(nw) { const L = P.cur, s0 = shpCur(), A = L && L.shapes ? L.shapes.filter(s => s.sh && s.sh.steps.some(q => ShapeKit.isNd(q.t) && q.v.nd && q.v.nd.id === nw.id)) : []; if (!A.length) return; histVec(L); A.forEach(s => s.sh.steps.forEach(q => { if (!ShapeKit.isNd(q.t) || !q.v.nd || q.v.nd.id !== nw.id) return; const r = ndKeep(q.v.nd, q.v, nw); NodeFx.def(q.v.nd).ps.forEach(z => { if (!(z[0] in r)) { delete q.v[z[0]]; if (q.ak) delete q.ak[z[0]]; } }); Object.assign(q.v, r, { nd: nw }); })); if (s0) shpRegen(false); P.dirty = true; renderAll(); paintProps(); }
    const ndPush = nd => stkEdit(st => { sfUid(st); const s = SF().mk('my', nd); if (!s) return; s.uid = sfU(); st.L.push(s); });
    async function stkMy() { const g = $('ppSfMy'); if (!g) return; let A = []; try { A = await SF().store.list(); } catch (er) { console.warn('⭐ 내 필터', er); } if (!$('ppSfMy') || P.mode !== 'flt') return; A = P.sfL = A.filter(x => x.x && x.x.s); const L = fltL(), e = L && L.env;
        g.innerHTML = A.map(x => `<span><button type="button" data-sfmy="${x.id}" class="${e && e.st && e.fid === x.id ? 'on' : ''}">${x.th ? `<img src="${x.th}" alt="">` : ''}${x.x.mo ? '🎬 ' : ''}${esc(x.x.nm || '내 필터')}</button><button type="button" data-sfed="${x.id}"${x.x.nd ? ' data-sfnd' : ''} aria-label="고치기" title="${x.x.nd ? '만들기 창에서' : '부품으로'} 고치기">✏️</button><button type="button" data-sfdel="${x.id}" aria-label="버리기">🗑</button></span>`).join('') || '<p class="pp-hint">💾 저장한 필터가 없어요</p>'; }
    async function stkSave(mo) { const L = fltL(), st0 = stkOf(L), st = mo && st0 ? Object.assign({}, st0, { L: st0.L.filter(q => SF().dOf(q) && SF().dOf(q).g === 7) }) : st0; if (!st || !st.L.length) { say(mo ? '🎬 움직임 부품이 없어요' : '🪄 먼저 부품을 쌓아 주세요', 1800); return; }   // 🎬 움직임만 = 움직임 묶음 부품만
        const nm = ($('ppSfNm') && $('ppSfNm').value.trim()) || '내 필터'; say('💾 저장하는 중…');
        try { const c = envImg(L), th = window.collThumb && c.toDataURL ? await collThumb(c.toDataURL('image/webp', .85), 160) : ''; const id = await SF().store.save(mo ? null : L.env.fid, { st, nm: String(nm).slice(0, 30), mo }, th); if (!mo) L.env = Object.assign({}, L.env, { nm: String(nm).slice(0, 30), fid: id }); P.dirty = true; say('💾 내 필터에 저장했어요', 1800); stkMy(); } catch (er) { say(er && er.message === 'ready' ? '도안 앱에서 저장할 수 있어요' : '저장하지 못했어요', 2200); console.warn('💾 내 필터', er); } }
    function ndTool(e) {                                                       // 🧩 만들기 단추 · 내 부품 · 내 모양 칸
        const w = e.target.closest('[data-ndnew]'); if (w) { ndOpen('', w.dataset.ndnew); return true; }
        const b = e.target.closest('[data-ndadd],[data-nded],[data-nddel]'); if (!b) return false; const d = b.dataset, kd = b.closest('#ppNdMy').dataset.kd, [n, , what, left] = NDK[kd];
        if (d.nded) ndOpen(d.nded, kd);
        else if (d.ndadd) (async () => { let q = null; try { q = await NodeFx.store.get(d.ndadd, kd); } catch (er) { console.warn('🧩 ' + n, er); } if (!q) { say(what + ' 불러오지 못했어요', 2200); return; } if (kd === 'shp') shpAdd(NDT[q.kd], ndV(q)); else ndPush(q); })();
        else (async () => { if (!(await showAsk('이 ' + what + ' 버릴까요?<br><small>버리면 되돌릴 수 없어요 · ' + left + ' 그대로예요</small>', '버리기', '취소'))) return; try { await NodeFx.store.drop(d.nddel, kd); } catch (er) { console.warn('🧩 ' + n, er); } ndMy(kd); })();
        return true; }
    function stkTool(e) {
        const tb = e.target.closest('[data-sftab]'); if (tb) { P.sfTab = tb.dataset.sftab; stkTools(); return true; }
        const bk = e.target.closest('[data-k]'); if (bk && P.sfTab === 'my') { const L = fltL() || (bk.dataset.k ? fxMake() : null); if (!L) return true; if (!bk.dataset.k && !L.env) return true; histSt();
            if (bk.dataset.k) { const o = L.env && !L.env.st ? L.env : {}; L.env = Object.assign({}, EnvFx.DEF, { a: o.a == null ? EnvFx.DEF.a : o.a, b: o.b == null ? EnvFx.DEF.b : o.b, mv: o.mv !== false, sc: !!o.sc, k: bk.dataset.k }); } else delete L.env;
            paintLayers(); fltChg(); stkTools(); paintProps(); fltKnobs(); return true; }
        const a = e.target.closest('[data-sfa]'); if (a) { stkEdit(st => { const nw = SF().mk(a.dataset.sfa), s0 = SF().D[a.dataset.sfa].st0; if (s0 && !tourOn()) Object.assign(nw.v, s0(Math.max(1, P.H / P.W))); sfUid(st); nw.uid = sfU(); if (SF().D[a.dataset.sfa].rs && st.L.length) { let ls = -1; st.L.forEach((q, j) => { if (SF().dOf(q).t === 'src') ls = j; }); nw.ref = st.L[ls > 0 ? ls - 1 : st.L.length - 1].uid; } st.L.push(nw); if (a.dataset.sfa === 'lay' && !st.ly) { const S = layShp()[0]; if (S) st.ly = S.id; } }); if (a.dataset.sfa === 'lay' && !layShp().length) say('🗂 💠 모양 레이어를 먼저 만들어요 (무늬 · 모양)', 2400); if (SF().D[a.dataset.sfa].pth && a.dataset.sfa !== 'swarm' && !(a.dataset.sfa === 'drawon' && lnOf(fltL()))) { const st = stkOf(fltL()); P.sfPth = st ? st.L.length - 1 : null; stkProps(); drawOv(); } return true; }   // ✏️ 길 부품 = 바로 종이에서 긋기
        const k = e.target.closest('[data-sfk]'); if (k) { if (k.dataset.sfk === 'save' || k.dataset.sfk === 'savemo') stkSave(k.dataset.sfk === 'savemo'); else if (stkOf(fltL())) stkEdit(st => { st.L = []; }); return true; }
        const my = e.target.closest('[data-sfmy],[data-sfed]'); if (my) { if (my.dataset.sfnd != null) { ndOpen(my.dataset.sfed, 'flt'); return true; } const id = my.dataset.sfmy || my.dataset.sfed, ed = !!my.dataset.sfed; (async () => { const L = fltL() || fxMake(); if (!L) return; let it = null; try { it = await SF().store.get(id); } catch (er) { console.warn('⭐ 내 필터', er); } if (!it || !it.st) { say('필터를 불러오지 못했어요', 2200); return; } if (it.mo && !ed) { stkEdit(st => { sfUid(st); SF().clean(it.st).L.forEach(q => { q.uid = sfU(); st.L.push(q); }); }); P.sfTab = 'pt'; stkTools(); paintProps(); return; }   // 🎬 움직임 = 지금 필터 뒤에 이어 붙여요
            histSt(); delete L.env; stkPut(L, it.st); L.env.nm = it.nm || ''; L.env.fid = id; if (ed) P.sfTab = 'pt'; stkTools(); paintProps(); })(); return true; }
        const dl = e.target.closest('[data-sfdel]'); if (dl) { (async () => { if (!(await showAsk('이 필터를 버릴까요?<br><small>버리면 되돌릴 수 없어요 · 이미 입힌 그림은 그대로예요</small>', '버리기', '취소'))) return; try { await SF().store.drop(dl.dataset.sfdel); } catch (er) { console.warn('⭐ 내 필터', er); } stkMy(); })(); return true; }
        return false;
    }
    function stkProps() {
        const F = SF(), L = fltL(), box = $('ppProp'), T = $('ppPropT'); if (!L) { T.textContent = '🪄 쌓은 차례'; box.innerHTML = `<p class="pp-hint">${esc(stkNo())}</p>`; return; }
        const srow = '';   // 🧷 필터 = 고른 레이어에 붙어요 (소스 고르기 없음 · 도련 12-24)
        const e0 = L.env, K0 = e0 && !e0.st && EnvFx.KINDS[e0.k];
        if (K0) { const sl3 = (k, n, a, b, v) => `<label class="pp-sl">${n}<input type="range" data-f="${k}" min="${a}" max="${b}" step="1" value="${v}"><b>${v}</b></label>`, pc = k => Math.round(e0[k] * 100);   // 🛍 산 필터 = 카드 한 장 + 조절 막대 (부품으로 쪼개지 않아요)
            T.innerHTML = '🛍 ' + esc(L.name) + '';
            box.innerHTML = srow + `<div class="pp-sfs buy" style="--c:#9cc6f2"><div class="h"><b><i>🛍</i>${K0.n}</b><span><button type="button" data-bx="1" title="필터 빼기">✕</button></span></div>${sl3('a', '진하기', 0, 100, e0.a)}${K0.gl ? '' : sl3('b', '흐림', 0, 100, e0.b)}${K0.ln ? sl3('ln', '높이', -70, 25, pc('ln')) : ''}${K0.sun ? sl3('lx', '빛 좌우', -110, 110, pc('lx')) + sl3('ly', '빛 높이', -135, -25, pc('ly')) : ''}<div class="pp-sfsel">${K0.mv ? `<button type="button" data-t="mv" class="${e0.mv ? 'on' : ''}">움직임</button>` : ''}${K0.gl ? '' : `<button type="button" data-t="sc" class="${e0.sc ? 'on' : ''}">배경도 같이</button>`}</div></div>`;
            fltKnobs(); return; }
        fltKnobs();
        const st = stkOf(L); T.innerHTML = '🪄 쌓은 차례 · ' + esc(L.name) + '';
        if (!st) { box.innerHTML = srow + ''; return; }
        const sl2 = (id, n, v, q) => `<label class="pp-sl">${n}<input type="range" data-sfv="${id}" min="${q[3]}" max="${q[4]}" step="${q[5]}" value="${v}"><b>${sfN(v)}</b></label>`;
        box.innerHTML = srow + st.L.map((s, i) => { const d = F.dOf(s), G = F.G[d.g] || [d.d, '#8f86e0'];
            return `<div class="pp-sfs${s.on ? '' : ' off'}${d.t === 'src' ? ' src' : ''}" style="--c:${G[1]}"><div class="h"><b><i>${d.ic}</i>${d.n}</b><span><button type="button" data-sfo="${i}" title="잠깐 끄기">${s.on ? '👁' : '🙈'}</button><button type="button" data-sfm="${i}:-1" title="위로"${i ? '' : ' disabled'}>↑</button><button type="button" data-sfm="${i}:1" title="아래로"${i < st.L.length - 1 ? '' : ' disabled'}>↓</button><button type="button" data-sfx="${i}" title="빼기">✕</button></span></div>`
                + (F.isNew(d, s.t) ? `<div class="pp-sfsel"><span>🧷 겹치기</span>${F.BM.map(([m, n]) => `<button type="button" data-sfbmv="${i}:${m}" class="${(s.bm || 0) === m ? 'on' : ''}">${n}</button>`).join('')}</div><label class="pp-sl">👻 진하기<input type="range" data-sfop="${i}" min="0" max="1" step=".05" value="${s.op != null ? s.op : 1}"><b>${Math.round((s.op != null ? s.op : 1) * 100)}%</b></label>` : '')   // 🧷 겹치는 법 (처음 = 보통 = 그냥 위에 덮여요 · 도련 12-24)
                + (d.rs ? `<div class="pp-sfsel"><span>어느 층</span>${(() => { const j0 = s.ref ? st.L.findIndex(q => q.uid === s.ref) : -1; return ddBox('sf' + i, j0 >= 0 && j0 < i ? `<b>${j0 + 1}. ${esc(F.dOf(st.L[j0]).n)}</b>` : '<b>▾ 위 층에서 고르기</b>', st.L.slice(0, i).map((q, j) => `<button type="button" data-sfref="${i}:${j}" class="${j === j0 ? 'on' : ''}">${j + 1}. ${F.dOf(q).ic} ${esc(F.dOf(q).n)}</button>`).join('') || '<small>위에 쌓은 층이 없어요</small>'); })()}</div>` : '')   /* 🔗 다른 층 고르기 = 이름으로 (칸 · 담아두기 없음 · 도련 12-25 '설명서가 없어도 알 수 있게') */
                + (s.t === 'lay' || s.t === 'skin' || (d.gp && s.v.w === d.gp) ? `<div class="pp-sfsel"><span>레이어</span>${layShp().map(l => `<button type="button" data-sfly="${l.id}" class="${st.ly === l.id ? 'on' : ''}">💠 ${esc(l.name)}</button>`).join('') || '<small>💠 모양 레이어가 없어요</small>'}</div>` : '')   /* 🗂 가져올 💠 모양 레이어 */
                + (sfPthOk(s) ? `<div class="pp-sfsel"><span>${s.t === 'bendl' ? '줄' : '길'}</span><button type="button" data-sfpe="${i}" class="${P.sfPth === i ? 'on' : ''}">✏️ 종이에서 ${s.pp ? '고치기' : '긋기'}</button>${s.pp ? `<button type="button" data-sfpx="${i}">🗑 길 지우기</button>` : ''}</div>` : '')   /* ✏️ 길 = 종이에서 (점선 · 점 끌기) */
                + (s.t === 'swarm' && +s.v.e === 8 ? `<div class="pp-sfsel"><span>나오는 곳</span><button type="button" data-sfpn="${i}" class="${P.sfPn === i ? 'on' : ''}">🖌 종이에 칠하기</button>${s.pn && s.pn.length ? `<button type="button" data-sfpnx="${i}">🗑 칠한 곳 지우기</button>` : ''}</div>` : '')   /* 🖌 알갱이 나오는 곳 = 종이에 칠해요 (모션과 같게) */
                + (d.tl || d.ctl || d.du || Object.keys(s.at).length ? `<label class="pp-sl pp-sfdu">⏱ 시간<input type="range" data-sfdu="${i}" min="0" max="${ANIM_MAX}" step=".05" value="${s.du != null ? s.du : 2}"><b>${s.du != null ? s.du : 2}초</b></label>` : '')   /* ⏱ 이 부품 줄 시간 (도련 12-26 '부품마다 시간을 슬라이드로 · 0 ~ 2초') */
                + (d.gr ? grdHtml(i, s, d.ctl, d.gna) : '')   /* 🎨 막대 하나 = 색 · 진하기 (도련 12-26) */
                + (d.pre ? `<div class="pp-sfpre">${d.pre.map(([n], j) => `<button type="button" data-sfpre="${i}:${j}">${n}</button>`).join('')}</div>` : '')   /* ⚡ 빠른 시작 = 값 한 번에 */
                + (() => { const rows = q => { const k = q[0], id = i + ':' + k, v = s.v[k];
                    const vv = d.vis && d.vis[k]; if (vv && (typeof vv[0] === 'string' ? !vv[1].includes(s.v[vv[0]]) : !vv.includes(s.v[d.vk]))) return '';   /* 고른 모양에 쓰는 값만 */
                    if (F.isCol(q)) return `<label class="pp-sfc">${q[1]}<input type="color" data-sfv="${id}" value="${v}"></label>`;
                    if (F.isCrv(q)) return `<div class="pp-sfr cv"><span class="pp-sfcvn">${q[1]}</span>${cvSvg(id, v)}</div>`;
                    if (F.isSel(q)) return `<div class="pp-sfsel"><span>${q[1]}</span>${q[3].map((n, j) => `<button type="button" data-sfs="${id}:${j}" class="${v === j ? 'on' : ''}">${n}</button>`).join('')}</div>`;
                    const lane = (on, nm) => `<div class="myrow"><button type="button" class="pp-tcn" data-sftc="${id}">${nm}</button><canvas class="pp-mylane" width="560" height="80" data-sftc="${id}" title="눌러서 크게 다듬어요"></canvas><button type="button" class="myclr" data-sfclr="${id}" title="이 줄 비우기"${on ? '' : ' disabled'}>${ERASER}</button></div>`;   // 🎞 작은 줄 = 누르면 커브 창 (예전 모션 그대로)
                    if (F.isTrk(q)) return lane(!!v, q[1]);
                    if (s.at[k]) return lane(true, q[1]);
                    return `<div class="pp-sfr"><label class="pp-sl"><button type="button" class="pp-tcn" data-sftc="${id}" title="눌러서 시간에 따라">${q[1]}</button><input type="range" data-sfv="${id}" min="${q[3]}" max="${q[4]}" step="${q[5]}" value="${v}"><b>${sfN(v)}</b></label></div>`; };
                    const ps = (d.ps || []).filter(q => !(d.hide || []).includes(q[0])), adv = d.adv || [], op = !!(P.sfMore && P.sfMore[s.uid || i]);
                    return ps.filter(q => !adv.includes(q[0])).map(rows).join('') + (adv.length ? `<button type="button" class="pp-sfmore${op ? ' on' : ''}" data-sfmore="${s.uid || i}">${op ? '▾ 접기' : '▸ 더 보기'}</button>` + (op ? ps.filter(q => adv.includes(q[0])).map(rows).join('') : '') : ''); })() + '</div>'; }).join('');   /* ▸ 더 보기 = 가끔 쓰는 값 (도련 12-26 '단순화') */
    }
    const cvPts = cv => cv.map((v, j) => `${(6 + j * 148 / (cv.length - 1)).toFixed(1)},${(50 - v * 44).toFixed(1)}`);   // ✏️ 줄 칸 → 그림 점
    const cvSvg = (id, cv) => `<svg class="pp-sfcv" data-sfcv="${id}" viewBox="0 0 160 56" aria-label="손으로 그리는 줄"><path d="M6 50H154M6 6H154" class="g"/><polyline points="${cvPts(cv).join(' ')}"/>${cvPts(cv).map(p => `<circle cx="${p.split(',')[0]}" cy="${p.split(',')[1]}" r="${cv.length > 10 ? 1.8 : 2.6}"/>`).join('')}</svg>`;
    function cvDown(e) {                                                       // ✏️ 줄 그리기 = 누른 채 끌면 지나간 칸 값이 바뀌어요
        const sv = e.target.closest && e.target.closest('.pp-sfcv'); if (!sv) return; e.preventDefault(); try { sv.setPointerCapture(e.pointerId); } catch (er) { } const [i, k] = sv.dataset.sfcv.split(':'); P.stkH = 0; let last = null;
        const put = m => { const r = sv.getBoundingClientRect(), x = (m.clientX - r.left) / r.width * 160, y = (m.clientY - r.top) / r.height * 56, nC = SF().CVN - 1, j = Math.max(0, Math.min(nC, Math.round((x - 6) / 148 * nC))), v = Math.round(Math.max(0, Math.min(1, (50 - y) / 44)) * 100) / 100;
            const js = last == null ? [j] : Array.from({ length: Math.abs(j - last) + 1 }, (_, n) => last + Math.sign(j - last) * n); last = j; let cv = null;
            stkEdit(st => { const s2 = st.L[+i]; if (!s2) return; const A = s2.v[k]; if (!Array.isArray(A)) return; js.forEach(q => { A[q] = v; }); cv = A.slice(); }, true);
            if (cv) { const ps = cvPts(cv); sv.querySelector('polyline').setAttribute('points', ps.join(' ')); sv.querySelectorAll('circle').forEach((c, n) => { c.setAttribute('cy', ps[n].split(',')[1]); }); } };
        put(e); sv.onpointermove = put; sv.onpointerup = sv.onpointercancel = () => { sv.onpointermove = null; P.stkH = 0; }; }
    const sfCur = () => { const n = 2 * ANIM_FPS; return ((P.envF || 0) % n) / n; };   // ⏱ 지금 때 (한 바퀴 2초)
    /* ✏️ 길 = 종이에 긋고 점선 점을 끌어 고쳐요 (도련 12-26 '길 따라가기는 종이에서 직접 · 선을 그으면 점선 · 점을 움직여 수정') : 길 따라가기 · 그려지기 · 알갱이 뿜기 (나오는 곳 = 길 따라) · 줄로 휘기 같이
       s.pp = 고치는 점 [[가로, 세로] 필터 칸 s] · 고칠 때마다 s.pt (33점 · 처음 = 0 · 같은 간격) · s.p0 (처음 자리) 로 · P.sfPth = 지금 고치는 부품 번호 */
    const sfB = () => { const L = fltL(), B = L && envBox(L); if (!B) return null; const q = Math.max(B.h, B.w || 0, 1) / 400; return { q, d2s: p => [.5 + (p.x - B.x) / q * .0015, .42 + (p.y - (B.y - B.h / 2)) / q * .0015], s2d: a => ({ x: B.x + (a[0] - .5) / .0015 * q, y: B.y - B.h / 2 + (a[1] - .42) / .0015 * q }) }; };
    const ppSmooth = (pp, n) => { const o = [], K = pp.length; if (K < 2) return pp.slice(); const at = i => pp[Math.max(0, Math.min(K - 1, i))];   // 점을 지나는 부드러운 줄 (캣멀롬)
        for (let i = 0; i < K - 1; i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2); for (let j = 0; j < n; j++) { const t = j / n, t2 = t * t, t3 = t2 * t; o.push([0, 1].map(m => .5 * (2 * b[m] + (-a[m] + c[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t2 + (-a[m] + 3 * b[m] - 3 * c[m] + d[m]) * t3))); } }
        o.push(pp[K - 1].slice()); return o; };
    function ppToPt(pp) { const S = ppSmooth(pp, 12), d = [0]; for (let i = 1; i < S.length; i++) d.push(d[i - 1] + Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1])); const T = d[d.length - 1] || 1, o = []; let j = 0;
        for (let k = 0; k <= 32; k++) { const w = T * k / 32; while (j < S.length - 2 && d[j + 1] < w) j++; const f = d[j + 1] > d[j] ? (w - d[j]) / (d[j + 1] - d[j]) : 0; o.push([S[j][0] + (S[j + 1][0] - S[j][0]) * f, S[j][1] + (S[j + 1][1] - S[j][1]) * f]); }
        const N = v => Math.round(v * 1e4) / 1e4; return { pt: o.map(p => [N(p[0] - o[0][0]), N(p[1] - o[0][1])]), p0: [N(o[0][0]), N(o[0][1])] }; }
    const sfPthOk = s => { const d = s && SF().dOf(s); return !!d && !!d.pth && (s.t !== 'swarm' || (+s.v.e >= 6 && +s.v.e < 9)); };
    function sfPthDraw(x, k) { const st = stkOf(fltL()), s = st && P.sfPth != null && st.L[P.sfPth], B = sfB(); if (!s || !sfPthOk(s) || !B) return; const pp = P.sfDraw || s.pp; if (!pp || !pp.length) return;
        const D = pp.map(B.s2d), S = P.sfDraw ? D : ppSmooth(pp, 12).map(B.s2d); x.save(); x.lineCap = 'round'; x.lineJoin = 'round';
        x.strokeStyle = 'rgba(255,255,255,.9)'; x.lineWidth = 5 * k; x.beginPath(); S.forEach((p, i) => i ? x.lineTo(p.x, p.y) : x.moveTo(p.x, p.y)); x.stroke();
        x.strokeStyle = '#ff5a8a'; x.lineWidth = 2.4 * k; x.setLineDash([7 * k, 6 * k]); x.beginPath(); S.forEach((p, i) => i ? x.lineTo(p.x, p.y) : x.moveTo(p.x, p.y)); x.stroke(); x.setLineDash([]);
        if (!P.sfDraw) D.forEach((p, i) => { x.fillStyle = i ? '#fff' : '#ff5a8a'; x.strokeStyle = '#ff5a8a'; x.lineWidth = 2 * k; x.beginPath(); x.arc(p.x, p.y, 7 * k, 0, Math.PI * 2); x.fill(); x.stroke(); }); x.restore(); }
    /* 🎬 모션 무대 (종이 폭 = 512 px · 가운데 256) ↔ 종이 px · 노랑 점 = 도트 · 그라데이션 판 자리 (끌어요) · 🖌 칠한 곳 = 8 px 칸 */
    const w2p = (x, y) => ({ x: P.W / 2 + (x - 256) * P.W / 512, y: P.H / 2 + (y - 256) * P.W / 512 }), p2w = p => [256 + (p.x - P.W / 2) * 512 / P.W, 256 + (p.y - P.H / 2) * 512 / P.W];
    const sfWxs = () => { const st = stkOf(fltL()); return st ? st.L.map((s, i) => [s, i]).filter(([s]) => s.on && (s.t === 'dot' || s.t === 'gbox')) : []; };
    function sfWxDraw(x, k) { sfWxs().forEach(([s]) => { const p = w2p(+s.v.x, +s.v.y); x.save(); x.fillStyle = '#ffe27a'; x.strokeStyle = '#fff'; x.lineWidth = 2 * k; x.beginPath(); x.arc(p.x, p.y, 8 * k, 0, Math.PI * 2); x.fill(); x.stroke(); x.restore(); }); }
    function sfWxDown(e) { const p0 = toDoc(e), k = 1 / Math.max(.05, scale()), h = sfWxs().find(([s]) => { const p = w2p(+s.v.x, +s.v.y); return Math.hypot(p.x - p0.x, p.y - p0.y) < 12 * k; }); if (!h) return false; const i = h[1]; P.stkH = 0;
        const mv = m => { const q = p2w(toDoc(m)); stkEdit(st => { const s2 = st.L[i]; if (s2) { s2.v.x = Math.round(q[0]); s2.v.y = Math.round(q[1]); } }, true); drawOv(); }, up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); P.stkH = 0; stkProps(); }; addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up); return true; }
    function sfPnDraw(x) { const st = stkOf(fltL()), s = st && P.sfPn != null && st.L[P.sfPn]; if (!s || !s.pn) return; const z = 8 * P.W / 512; x.save(); x.fillStyle = 'rgba(255,90,138,.35)'; s.pn.forEach(p => { const q = w2p(p[0], p[1]); x.fillRect(q.x - z / 2, q.y - z / 2, z, z); }); x.restore(); }
    function sfPnDown(e) { const i = P.sfPn, st = stkOf(fltL()), s = st && st.L[i]; if (!s || s.t !== 'swarm' || +s.v.e !== 8) return false; P.stkH = 0;
        const put = m => { const q = p2w(toDoc(m)); stkEdit(S => { const s2 = S.L[i]; if (!s2) return; const A = s2.pn = s2.pn || [], K = new Set(A.map(p => Math.round(p[0]) + ',' + Math.round(p[1]))), X = +s2.v.x, Y = +s2.v.y; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const c = [X + (Math.floor((q[0] - X) / 8) + a + .5) * 8, Y + (Math.floor((q[1] - Y) / 8) + b + .5) * 8], n = Math.round(c[0]) + ',' + Math.round(c[1]); if (A.length < 200 && !K.has(n) && Math.hypot(c[0] - q[0], c[1] - q[1]) < 12) { K.add(n); A.push(c); } } }, true); drawOv(); };
        put(e); const up = () => { removeEventListener('pointermove', put); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); P.stkH = 0; stkProps(); }; addEventListener('pointermove', put); addEventListener('pointerup', up); addEventListener('pointercancel', up); return true; }
    /* 💡 예시 보기 = 그은 곡선을 다듬은 점 그대로 (무대 px) : L = [{ p: [[x, y] …], cl, f 면 색, c 선 색, w 굵기 }] */
    window.ppCbSet = LL => { const o = cbSt(); if (!o) return; const sh = o.s.sh, k = cbK(sh), r = n => Math.round(n * 100) / 100; o.st.v.ps = LL.map(q => ({ p: q.p.map(a => { const d = w2p(a[0], a[1]), b = shpFromPx(sh, [d.x, d.y]); return { x: r(b[0]), y: r(b[1]), hi: null, ho: null, sm: 0 }; }), cl: q.cl ? 1 : 0, fc: q.f || null, sc: q.w ? q.c : null, w: r((q.w || 0) * P.W / 512 / k) })); P.cbF = null; P.pen = null; shpRegen(true); paintProps(); drawOv(); };
    const sfEms = () => { const st = stkOf(fltL()); return st ? st.L.map((s, i) => [s, i]).filter(([s]) => s.on && s.t === 'swarm' && +s.v.e < 6) : []; };   /* ✨ 나오는 곳 = 종이 위 점 (길 따라는 길 점선) */
    /* ✨ 알갱이 손잡이 = 예전 모션 그대로 (도련 12-26 '예전이랑 똑같이' · 격리/모션_2177 motion.js 손잡이 셈) : 노랑 = 나오는 곳 · 초록 화살표 = 방향 · 길이 = 빠르기 · 분홍 부채 = 퍼짐 · 파랑 화살표 = 중력 · 🌀 = 소용돌이 · 작은 노랑 = 나오는 곳 크기 · 🍎 = 끌리는 곳 (무대 px) */
    const EM_V = .5, EM_G = .5, EM_SW = 70, EM_WV = 3;   // 화살표 길이 = 값 × 이만큼
    function sfEmH(s) { const v = s.v, O = [+v.x, +v.y], D2 = Math.PI / 180, a = v.a * D2, dl = Math.max(30, v.v * EM_V), hs = v.p / 2 * D2, fr = dl * .72, g = Math.hypot(v.gx, v.gy) * EM_G, sw = (-40 + v.sw / EM_WV) * D2, H = { emit: O };
        if (!+v.ot) { H.dir = [O[0] + Math.cos(a) * dl, O[1] + Math.sin(a) * dl]; if (v.p < 359) { H.fanA = [O[0] + Math.cos(a - hs) * fr, O[1] + Math.sin(a - hs) * fr]; H.fanB = [O[0] + Math.cos(a + hs) * fr, O[1] + Math.sin(a + hs) * fr]; } }
        H.grav = g > 24 ? [O[0] + v.gx * EM_G, O[1] + v.gy * EM_G] : [O[0], O[1] + 30]; H.weak = g <= 24; H.swirl = [O[0] + Math.cos(sw) * EM_SW, O[1] + Math.sin(sw) * EM_SW]; if (+v.e >= 1) H.esz = [O[0] + +v.z, O[1]]; if (+v.at > 0) H.att = [O[0] + +v.ax, O[1] + +v.ay]; return H; }
    function sfEmDraw(x, k) { const D = q => { const p = w2p(q[0], q[1]); return [p.x, p.y]; }, W1 = P.W / 512, TAU = Math.PI * 2;
        const arrow = (a, b, col, lab) => { const an = Math.atan2(b[1] - a[1], b[0] - a[0]); x.strokeStyle = col; x.fillStyle = col; x.lineWidth = 3 * k; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); x.beginPath(); x.moveTo(b[0] + Math.cos(an) * 4 * k, b[1] + Math.sin(an) * 4 * k); x.lineTo(b[0] + Math.cos(an + 2.5) * 11 * k, b[1] + Math.sin(an + 2.5) * 11 * k); x.lineTo(b[0] + Math.cos(an - 2.5) * 11 * k, b[1] + Math.sin(an - 2.5) * 11 * k); x.closePath(); x.fill(); x.font = `${10 * k}px sans-serif`; x.fillText(lab, b[0] + 8 * k, b[1] - 6 * k); };
        sfEms().forEach(([s]) => { const v = s.v, H = sfEmH(s), E = D(H.emit), e = +v.e, zr = v.z * W1; x.save();
            x.strokeStyle = 'rgba(255,190,80,.9)'; x.lineWidth = 2 * k; x.setLineDash([5 * k, 4 * k]); x.beginPath(); if (e === 1) { x.moveTo(E[0] - zr, E[1]); x.lineTo(E[0] + zr, E[1]); } else if (e === 2 || e === 3 || e === 5) x.arc(E[0], E[1], zr, 0, TAU); else if (e === 4) x.rect(E[0] - zr, E[1] - zr, zr * 2, zr * 2); x.stroke();
            x.strokeStyle = 'rgba(201,168,255,.45)'; x.lineWidth = 1.2 * k; x.setLineDash([3 * k, 4 * k]); x.beginPath(); x.arc(E[0], E[1], EM_SW * W1, 0, TAU); x.stroke(); x.setLineDash([]);
            if (H.fanA) { const dl = Math.hypot(D(H.fanA)[0] - E[0], D(H.fanA)[1] - E[1]), a0 = (v.a - v.p / 2) * Math.PI / 180, a1 = (v.a + v.p / 2) * Math.PI / 180; x.fillStyle = 'rgba(255,155,185,.16)'; x.beginPath(); x.moveTo(E[0], E[1]); x.arc(E[0], E[1], dl, a0, a1); x.closePath(); x.fill(); x.strokeStyle = 'rgba(255,155,185,.7)'; x.lineWidth = 1.2 * k; x.stroke(); [H.fanA, H.fanB].forEach(q => { const p = D(q); x.fillStyle = '#ff9bb9'; x.beginPath(); x.arc(p[0], p[1], 5 * k, 0, TAU); x.fill(); }); }
            x.font = `${14 * k}px sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; const S = D(H.swirl); x.fillText('🌀', S[0], S[1]); if (H.att) { const A = D(H.att); x.font = `${18 * k}px sans-serif`; x.fillText('🍎', A[0], A[1]); } x.textAlign = 'left'; x.textBaseline = 'alphabetic';
            if (H.dir) arrow(E, D(H.dir), '#7fdcc0', '방향'); const G = D(H.grav); if (H.weak) { x.fillStyle = 'rgba(143,208,255,.8)'; x.beginPath(); x.arc(G[0], G[1], 5 * k, 0, TAU); x.fill(); x.font = `${10 * k}px sans-serif`; x.fillText('중력', G[0] + 7 * k, G[1] + 4 * k); } else arrow(E, G, '#8fd0ff', '중력');
            if (H.esz) { const z = D(H.esz); x.fillStyle = '#ffe27a'; x.beginPath(); x.arc(z[0], z[1], 5 * k, 0, TAU); x.fill(); }
            x.fillStyle = '#ffe27a'; x.strokeStyle = '#fff'; x.lineWidth = 2 * k; x.beginPath(); x.arc(E[0], E[1], 8 * k, 0, TAU); x.fill(); x.stroke(); x.restore(); }); }
    function sfEmDown(e) { const p0 = toDoc(e), k = 1 / Math.max(.05, scale()); let hit = null;
        for (const [s, i] of sfEms()) { const H = sfEmH(s); for (const id of ['esz', 'att', 'fanA', 'fanB', 'swirl', 'grav', 'dir', 'emit']) { if (!H[id]) continue; const c = w2p(H[id][0], H[id][1]); if (Math.hypot(c.x - p0.x, c.y - p0.y) < 12 * k) { hit = { i, id }; break; } } if (hit) break; }
        if (!hit) return false; const { i, id } = hit; P.stkH = 0; const N = n => Math.round(n) || 0, CL = (n, a, b) => Math.max(a, Math.min(b, n));
        const mv = m => { const q = p2w(toDoc(m)); stkEdit(st => { const s2 = st.L[i]; if (!s2) return; const v = s2.v, dx = q[0] - v.x, dy = q[1] - v.y;
            if (id === 'emit') { v.x = N(q[0]); v.y = N(q[1]); }
            else if (id === 'dir') { v.a = N(Math.atan2(dy, dx) * 180 / Math.PI); v.v = N(CL(Math.hypot(dx, dy) / EM_V, 0, 600)); }
            else if (id === 'grav') { const z = Math.hypot(dx, dy) < 14; v.gx = z ? 0 : N(CL(dx / EM_G, -400, 400)); v.gy = z ? 0 : N(CL(dy / EM_G, -400, 400)); }
            else if (id === 'fanA' || id === 'fanB') { let df = Math.atan2(dy, dx) * 180 / Math.PI - v.a; df = ((df + 540) % 360) - 180; v.p = N(CL(Math.abs(df) * 2, 0, 360)); }
            else if (id === 'swirl') { const an = Math.atan2(dy, dx) * 180 / Math.PI, t = ((an + 40 + 540) % 360) - 180; v.sw = Math.abs(t) < 4 ? 0 : N(CL(t * EM_WV, -540, 540)); }
            else if (id === 'att') { v.ax = N(CL(dx, -400, 400)); v.ay = N(CL(dy, -400, 400)); }
            else if (id === 'esz') v.z = N(CL(Math.abs(dx), 0, 400)); }, true); drawOv(); };
        const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); P.stkH = 0; stkProps(); }; addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up); return true; }
    function sfPthPut(i, pp) { stkEdit(st => { const s = st.L[i]; if (!s) return; if (pp && pp.length >= 2) { s.pp = pp.map(p => [Math.round(p[0] * 1e4) / 1e4, Math.round(p[1] * 1e4) / 1e4]); Object.assign(s, ppToPt(s.pp)); } else { delete s.pp; delete s.pt; delete s.p0; } }, true); drawOv(); }
    function sfPthDown(e) {   // 종이 누르기 = 점 끌기 · 줄 위 = 점 더하기 · 길이 없으면 쓱 그어요 · 두 번 = 점 빼기
        const st = stkOf(fltL()), i = P.sfPth, s = st && i != null && st.L[i], B = sfB(); if (!s || !sfPthOk(s) || !B) return false; const p0 = toDoc(e), k = 1 / Math.max(.05, scale()), pp = (s.pp || []).map(a => a.slice()), D = pp.map(B.s2d);
        let hit = D.findIndex(d => Math.hypot(d.x - p0.x, d.y - p0.y) < 12 * k); P.stkH = 0;
        if (hit >= 0 && e.detail >= 2 && pp.length > 2) { pp.splice(hit, 1); sfPthPut(i, pp); return true; }
        if (hit < 0 && pp.length >= 2) { let best = -1, bd = 1e9; for (let j = 0; j < D.length - 1; j++) { const a = D[j], b = D[j + 1], ex = b.x - a.x, ey = b.y - a.y, t = Math.max(0, Math.min(1, ((p0.x - a.x) * ex + (p0.y - a.y) * ey) / ((ex * ex + ey * ey) || 1))), dd = Math.hypot(p0.x - a.x - ex * t, p0.y - a.y - ey * t); if (dd < bd) { bd = dd; best = j; } }
            if (bd < 10 * k) { pp.splice(best + 1, 0, B.d2s(p0)); hit = best + 1; sfPthPut(i, pp); } else return true; }   // 길 밖 = 아무것도 안 해요
        const mv = m => { const p = toDoc(m); if (hit >= 0) { pp[hit] = B.d2s(p); sfPthPut(i, pp); } else { P.sfDraw.push(B.d2s(p)); drawOv(); } };
        const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
            if (hit < 0) { const A = P.sfDraw; P.sfDraw = null; if (A.length < 3) { drawOv(); return; } const d = [0]; for (let j = 1; j < A.length; j++) d.push(d[j - 1] + Math.hypot(A[j][0] - A[j - 1][0], A[j][1] - A[j - 1][1])); const T = d[d.length - 1], n = Math.max(3, Math.min(10, Math.round(T / .08) + 2)), o = []; let j = 0;   // 그은 길 = 점 몇 개로
                for (let m = 0; m < n; m++) { const w = T * m / (n - 1); while (j < A.length - 2 && d[j + 1] < w) j++; const f = d[j + 1] > d[j] ? (w - d[j]) / (d[j + 1] - d[j]) : 0; o.push([A[j][0] + (A[j + 1][0] - A[j][0]) * f, A[j][1] + (A[j + 1][1] - A[j][1]) * f]); }
                sfPthPut(i, o); } stkProps(); };
        if (hit < 0) P.sfDraw = [B.d2s(p0)]; window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up); return true; }
    function stkProp(e) {
        const t = e.target;
        if (e.type === 'input' && t.dataset && t.dataset.sfop) { const v = +t.value; t.nextElementSibling.textContent = Math.round(v * 100) + '%'; stkEdit(st => { const s2 = st.L[+t.dataset.sfop]; if (s2) { if (v < 1) s2.op = v; else delete s2.op; } }, true); return; }   // 👻 이 층 진하기
        if (e.type === 'input' && t.dataset && t.dataset.sfdu) { const v = +t.value; t.nextElementSibling.textContent = v + '초'; stkEdit(st => { const s2 = st.L[+t.dataset.sfdu]; if (s2) s2.du = v; }, true); return; }   // ⏱ 시간
        if (e.type === 'input' && t.dataset && t.dataset.sfga) { const [i, j] = t.dataset.sfga.split(':').map(Number), v = +t.value; t.nextElementSibling.textContent = v; stkEdit(st => { const g = st.L[i] && st.L[i].ga && st.L[i].ga[j]; if (g) g[1] = v; }, true); grdPaint(i); return; }   // 🎨 고른 진하기 칸 값
        { const b = e.type === 'click' && t.closest('[data-sfmore]'); if (b) { P.sfMore = P.sfMore || {}; P.sfMore[b.dataset.sfmore] = !P.sfMore[b.dataset.sfmore]; stkProps(); return; } }   // ▸ 더 보기
        { const b = e.type === 'click' && t.closest('[data-sfpre]'); if (b) { const [i, j] = b.dataset.sfpre.split(':').map(Number); stkEdit(st => { const s2 = st.L[i], pr = s2 && SF().dOf(s2).pre && SF().dOf(s2).pre[j]; if (!pr) return; Object.assign(s2.v, pr[1]); if (pr[2] != null) s2.du = pr[2]; else delete s2.du; if (pr[3]) { s2.gc = pr[3].map(c => c.slice()); P.grSel = null; } drawOv(); }); return; } }   // ⚡ 빠른 시작
        { const b = e.type === 'click' && t.closest('[data-sfpn], [data-sfpnx]'); if (b) { const i = +(b.dataset.sfpn || b.dataset.sfpnx); if (b.dataset.sfpnx) stkEdit(st => { if (st.L[i]) delete st.L[i].pn; }); else { P.sfPn = P.sfPn === i ? null : i; P.sfPth = null; } stkProps(); drawOv(); return; } }   // 🖌 나오는 곳 칠하기
        { const b = e.type === 'click' && t.closest('[data-sfpe], [data-sfpx]'); if (b) { P.sfPn = null; const i = +(b.dataset.sfpe || b.dataset.sfpx); if (b.dataset.sfpx) { P.stkH = 0; sfPthPut(i, null); P.sfPth = i; } else P.sfPth = P.sfPth === i ? null : i; stkProps(); drawOv(); return; } }   // ✏️ 종이에서 길 긋기 · 고치기 · 지우기
        { const b = e.type === 'click' && t.closest('[data-sftc], [data-sfclr]'); if (b) { const [i, k] = (b.dataset.sftc || b.dataset.sfclr).split(':'), st0 = stkOf(fltL()), s0 = st0 && st0.L[+i], F = SF(), d = s0 && F.dOf(s0), q = d && sfQ(s0, d, k); if (!q) return;   // 🎞 필터 값 = 커브 창
            const trk = F.isTrk(q), [lo, hi, z, col] = trk ? q[2].tr : [q[3], q[4], s0.v[k], '#8fd0ff'], put = v => stkEdit(st => { const s2 = st.L[+i]; if (!s2) return; if (trk) s2.v[k] = v; else if (v) s2.at[k] = { k: 'cv', v }; else delete s2.at[k]; }, true);
            if (b.dataset.sfclr) { P.stkH = 0; put(null); stkProps(); return; }
            const cur0 = trk ? s0.v[k] : s0.at[k] && s0.at[k].v, old = cur0 ? cur0.slice() : null; P.stkH = 0;
            curveEdit({ nm: d.n + ' · ' + q[1].replace(/^\S+ /, ''), lo, hi, z, col, dec: trk ? 1 : 3, sub: `${s0.du != null ? s0.du : 2}초 동안 · ${lo} ~ ${hi}`, vals: old || new Array(MYN).fill(z), set: put, undo: () => put(old), now: () => sfNowOf(s0), done: () => { P.stkH = 0; stkProps(); } }); return; } }
        { const b = e.type === 'click' && t.closest('[data-sfly]'); if (b) { stkEdit(st => { st.ly = +b.dataset.sfly; }); return; } }   // 🗂 가져올 레이어 고르기
        { const b = e.type === 'click' && t.closest('[data-sfref]'); if (b) { const [i, j] = b.dataset.sfref.split(':').map(Number); P.dd = null; stkEdit(st => { sfUid(st); if (st.L[i] && st.L[j]) st.L[i].ref = st.L[j].uid; }); return; } }   // 🔗 어느 층
        { const b = e.type === 'click' && t.closest('[data-dd]'); if (b) { P.dd = P.dd === b.dataset.dd ? null : b.dataset.dd; stkProps(); return; } }   // ▾ 펼치기
        if (e.type === 'change') { P.stkH = 0; return; }
        const L0 = fltL(); if (L0 && L0.env && !L0.env.st) {   // 🛍 산 필터 막대 · 단추
            if (e.type === 'input' && t.dataset && t.dataset.f) { if (!P.stkH) { histSt(); P.stkH = 1; } const k = t.dataset.f; t.nextElementSibling.textContent = t.value; L0.env = Object.assign({}, L0.env, { [k]: k === 'a' || k === 'b' ? +t.value : +t.value / 100 }); fltChg(); fltKnobs(); return; }
            const b = e.type === 'click' && t.closest('button'); if (!b) return; histSt(); if (b.dataset.bx) delete L0.env; else if (b.dataset.t) L0.env = Object.assign({}, L0.env, { [b.dataset.t]: !L0.env[b.dataset.t] }); paintLayers(); fltChg(); paintProps(); if (P.sfTab === 'my') stkTools(); return; }
        if (e.type === 'input' && t.dataset && t.dataset.sfv) { const [i, k, sub] = t.dataset.sfv.split(':'), v = t.type === 'color' ? t.value : +t.value; if (t.type !== 'color') t.nextElementSibling.textContent = sfN(v);
            stkEdit(st => { const s = st.L[+i]; if (s && !sub) s.v[k] = v; }, true); return; }
        if (e.type !== 'click') return;
        const b = t.closest('button'); if (!b) return; const D = b.dataset;
        if (D.sfo) stkEdit(st => { const s = st.L[+D.sfo]; if (s) s.on = !s.on; });
        else if (D.sfx) stkEdit(st => { st.L.splice(+D.sfx, 1); });
        else if (D.sfbmv) { const [i, m] = D.sfbmv.split(':').map(Number); stkEdit(st => { if (m) st.L[i].bm = m; else delete st.L[i].bm; }); }
        else if (D.sfm) { const [i, d] = D.sfm.split(':').map(Number); stkEdit(st => { const j = i + d; if (j < 0 || j >= st.L.length) return; const x = st.L[i]; st.L[i] = st.L[j]; st.L[j] = x; }); }
        else if (D.sfs) { const [i, k, j] = D.sfs.split(':'); stkEdit(st => { const s = st.L[+i]; if (!s) return; s.v[k] = +j; if (k !== 'w' || SF().dOf(s).gp !== +j) return; if (s.t === 'swarm') s.v.ti = 0; if (!layShp().length) say('🗂 💠 모양 레이어를 먼저 만들어요', 2400); else if (!st.ly) st.ly = layShp()[0].id; }); }   // 🗂 알갱이 내 모양 = 💠 모양 레이어
    }
    function fltKnobs() {                                                      // 🕹 종이 위 손잡이 : ↕ = 물 · 바닥 높이 · 빛 = 해 자리 (🪄 필터 모드에서 · 오른쪽 막대와 같이)
        const st = $('ppStage'), on = P.mode === 'flt' && P.on, L = on ? fltL() : null, K = L && envOn(L) && EnvFx.kind(L.env), box = K && (L._ebx || envBox(L));
        [['ln', '↕', '물 · 바닥 높이'], ['sun', '빛', '빛 자리']].forEach(([k, n, tip]) => { let b = $('ppFk_' + k); if (!st || !box || !K[k]) { if (b) b.remove(); return; }
            if (!b) { b = document.createElement('div'); b.id = 'ppFk_' + k; b.className = 'pp-fk ' + k; b.textContent = n; b.title = tip; st.appendChild(b);
                b.addEventListener('pointerdown', ev => { ev.preventDefault(); ev.stopPropagation(); const L2 = fltL(); if (!L2 || !L2.env) return; histSt(); L2.env = Object.assign({}, L2.env); try { b.setPointerCapture(ev.pointerId); } catch (er) { } const B = L2._ebx || envBox(L2), cl = (v, a, z) => Math.max(a, Math.min(z, v));
                    b.onpointermove = m => { const p = toDoc(m); if (k === 'ln') L2.env.ln = cl((p.y - B.y) / B.h, -.7, .25); else { L2.env.lx = cl((p.x - B.x) / B.h, -1.1, 1.1); L2.env.ly = cl((p.y - B.y) / B.h, -1.35, -.25); } fltChg(); };
                    b.onpointerup = b.onpointercancel = () => { b.onpointermove = b.onpointerup = b.onpointercancel = null; if (P.mode === 'flt') stkProps(); }; }); }
            const e = L.env, q = toScr(k === 'ln' ? { x: box.x + box.h * .95, y: box.y + e.ln * box.h } : { x: box.x + e.lx * box.h, y: box.y + e.ly * box.h }), qx = Math.max(24, Math.min(st.clientWidth - 24, q.x)), qy = Math.max(24, Math.min(st.clientHeight - 24, q.y)); b.style.left = qx + 'px'; b.style.top = qy + 'px'; });
    }

    /* ================= 되돌리기 ================= */
    const H_MAX = 30;
    function push(h) { P.hist.push(h); if (P.hist.length > H_MAX) P.hist.shift(); P.redo = []; }
    function histPx(L) { const c = mkCv(P.W, P.H); c.getContext('2d').drawImage(L.cv, 0, 0); push({ t: 'px', L, c }); }
    function histVec(L) { if (P.cbSw) L = P.cbL; push({ t: 'vec', L, s: JSON.stringify(L.shapes) }); }   // 〰 곡선 블록 = 진짜 모양 레이어를 기억
    const snapSt = () => ({ t: 'st', layers: P.layers.map(l => ({ l, p: { type: l.type, shapes: l.type === 'vec' ? JSON.parse(JSON.stringify(l.shapes)) : l.shapes, name: l.name, vis: l.vis, lock: l.lock, op: l.op, blend: l.blend, aLock: l.aLock, clip: !!l.clip, s: l.s, ox: l.ox, oy: l.oy, wash: l.wash, mk: l.mk && Object.assign({}, l.mk), blocks: l.blocks && JSON.parse(JSON.stringify(l.blocks)), pb: l.pb && JSON.parse(JSON.stringify(l.pb)), pa: l.pa && JSON.parse(JSON.stringify(l.pa)), els: l.els && JSON.parse(JSON.stringify(l.els)), box: l.box && Object.assign({}, l.box), text: l.text, env: l.env && Object.assign({}, l.env), gm: l.gm ? l.gm.slice() : null, grp: l.grp || 0, ov: l.ov, ok: l.ok, src: l.src } })), cur: P.cur, flds: P.flds.map(f => Object.assign({}, f)) });
    function histSt() { push(snapSt()); }
    function restore(h) {
        if (h.t === 'multi') return { t: 'multi', items: h.items.slice().reverse().map(restore).reverse() };
        if (h.t === 'px') { const c = mkCv(P.W, P.H); c.getContext('2d').drawImage(h.L.cv, 0, 0); const x = h.L.cv.getContext('2d'); x.clearRect(0, 0, P.W, P.H); x.drawImage(h.c, 0, 0); return { t: 'px', L: h.L, c }; }
        if (h.t === 'vec') { const now = JSON.stringify(h.L.shapes); h.L.shapes = JSON.parse(h.s); h.L.dirtyV = true; P.sel = null; P.pt = null; P.many = []; P.mpts = []; return { t: 'vec', L: h.L, s: now }; }
        const now = snapSt(); P.layers = h.layers.map(x => { Object.assign(x.l, x.p); if (x.l.type === 'vec') { if (!x.l.cache) x.l.cache = mkCv(P.W, P.H); x.l.shapes = JSON.parse(JSON.stringify(x.p.shapes)); x.l.dirtyV = true; } if (x.l.type === 'css') { x.l.blocks = JSON.parse(JSON.stringify(x.p.blocks || [])); x.l.pb = JSON.parse(JSON.stringify(x.p.pb || [])); x.l.pa = JSON.parse(JSON.stringify(x.p.pa || [])); x.l.box = Object.assign({}, x.p.box); x.l.dirtyV = true; } if (x.l.type === 'svg') { x.l.els = JSON.parse(JSON.stringify(x.p.els || [])); x.l.dirtyV = true; } if (x.l.type === 'photo') photoPaint(x.l); if (x.l.type === 'paper' && x.p.mk) paperPaint(x.l); return x.l; }); P.cur = P.layers.includes(h.cur) ? h.cur : P.layers[P.layers.length - 1]; P.flds = h.flds.map(f => Object.assign({}, f, { open: (fldOf(f.id) || f).open })); P.gsel = null; P.gF = null; return now;
    }
    function undo() { commitFloat(); penEnd(); const h = P.hist.pop(); if (!h) { say('더 되돌릴 게 없어요', 900); return; } P.redo.push(restore(h)); after(); }
    function redo() { const h = P.redo.pop(); if (!h) return; P.hist.push(restore(h)); after(); }
    function after() { if (P.sel && !(P.cur && (P.cur.shapes || []).includes(P.sel))) P.sel = null; P.dirty = true; renderAll(); paintLayers(); paintTools(); paintProps(); paintFloats(); }   // ↶ ↷ 뒤에도 왼쪽 목록 맞추기

    /* ================= 🗂️ 레이어 칸 ================= */
    const LYI = {dup: ['복제 (똑같이 하나 더)', '<svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 00-1-1H5a1 1 0 00-1 1v10a1 1 0 001 1h3"/></svg>'], merge: ['아래 레이어로 합치기', '<svg viewBox="0 0 24 24"><path d="M12 4v10"/><path d="M7 10l5 5 5-5"/><path d="M5 20h14"/></svg>'], lock: ['잠그기', '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/></svg>'], cutl: ['잘라 붙이기 (➰ 올가미로 떼어 낸 것 → 새 레이어)', '<svg viewBox="0 0 24 24"><circle cx="6" cy="7" r="2.5"/><circle cx="6" cy="17" r="2.5"/><path d="M8 8.5L20 17M8 15.5L20 7"/></svg>'], del: ['지우기', '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>']};   // 🗂️ 레이어 줄 안 아이콘 (도련 12-16 · 타임라인 층 줄처럼 · 복제 · 합치기 · 잠그기 · 잘라 붙이기 · 지우기)
    function lyIcons(L, i) {                                                   // 그 레이어에 쓸 수 있는 것만 보여요
        const B = P.layers[i - 1], pap = L.type === 'paper', ks = pap ? ['lock'] : ['dup', ...(B && B.type !== 'paper' && !envOn(L) && !envOn(B) ? ['merge'] : []), ...(L.type === 'px' ? ['cutl'] : []), 'del'];
        return (pap ? '' : `<button type="button" data-a="set" class="pp-gear${P.lyOpen === L.id && P.cur === L ? ' on' : ''}" title="⚙ 레이어 설정" aria-label="레이어 설정">⚙</button>`) + ks.map(k => `<button type="button" data-a="${k}" class="${k === 'lock' && L.lock ? 'on' : ''}" title="${k === 'lock' && L.lock ? '잠금 풀기' : LYI[k][0]}" aria-label="${LYI[k][0]}">${LYI[k][1]}</button>`).join('');
    }
    /* 📁 폴더 : 고른 폴더 (P.gsel = 번호) = 틀 하나로 같이 옮기기 · 돌리기 · 크기 · 새 레이어도 그 안에 */
    function grpLs(g) { return P.layers.filter(l => l.grp && l.grp === g); }
    function fldOf(g) { return P.flds.find(f => f.id === g) || null; }
    function fldAt(f) { const m = grpLs(f.id); if (m.length) return P.layers.indexOf(m[0]); const i = P.layers.findIndex(l => l.id === f.at); if (i < 0) return P.layers.length; const g = P.layers[i].grp, q = g ? grpLs(g) : null; return (q ? P.layers.indexOf(q[q.length - 1]) : i) + 1; }   // 이 폴더가 시작하는 자리 (빈 폴더 = 바로 아래 레이어 위)
    function fldSync() {                                                       // 한 폴더 = 한 덩어리 · 폴더 눈 · 잠금을 레이어에 입히기 · 빈 폴더 자리 기억
        let up = 0; const seenG = new Set(); for (let i = P.layers.length - 1; i >= 0; i--) { const l = P.layers[i], g = l.grp || 0; if (g && (l.type === 'paper' || !fldOf(g) || (g !== up && seenG.has(g)))) l.grp = 0; up = l.grp || 0; if (up) seenG.add(up); }
        P.layers.forEach(l => { const f = l.grp ? fldOf(l.grp) : null;
            if (f && !f.vis) { if (l.ov == null) l.ov = l.vis; l.vis = false; } else if (l.ov != null) { l.vis = l.ov; l.ov = null; }
            if (f && f.lock) { if (l.ok == null) l.ok = l.lock; l.lock = true; } else if (l.ok != null) { l.lock = l.ok; l.ok = null; } });
        P.flds.forEach(f => { const m = grpLs(f.id); if (m.length) { const b = P.layers[P.layers.indexOf(m[0]) - 1]; f.at = b ? b.id : 0; } });
    }
    function fldRows() {                                                       // 레이어 칸 줄 차례 (위 → 아래) : 폴더 줄 { f } · 레이어 줄 { L }
        const o = [], E = P.flds.filter(f => !grpLs(f.id).length), has = new Set(P.layers.map(l => l.id)), done = new Set(); E.filter(f => !has.has(f.at)).forEach(f => o.push({ f }));
        [...P.layers].reverse().forEach(L => { E.filter(f => f.at === L.id && !L.grp).forEach(f => o.push({ f })); if (L.grp && !done.has(L.grp)) { done.add(L.grp); const f = fldOf(L.grp); if (f) { E.filter(q => grpLs(L.grp).some(l => l.id === q.at)).forEach(q => o.push({ f: q })); o.push({ f }); } } const f = L.grp && fldOf(L.grp); if (!f || f.open) o.push({ L }); });
        return o;
    }
    function fldNew() { histSt(); const c = P.cur, G = c && c.grp ? grpLs(c.grp) : null, b = G ? G[G.length - 1] : c || P.layers[P.layers.length - 1], id = Math.max(0, ...P.flds.map(f => f.id)) + 1; let n = 1; while (P.flds.some(f => f.name === '폴더 ' + n)) n++;
        const f = { id, name: '폴더 ' + n, vis: true, lock: false, open: true, at: b ? b.id : 0 }; P.flds.push(f); P.gsel = id; P.gF = null; }   // 만든 폴더를 골라 둬요 = 다음 새 레이어가 그 안에
    function fldPut(Ls, g, i) {                                                // 레이어들을 i 자리로 · g 폴더로 (0 = 폴더 밖)
        const mark = P.layers[i] || null; let j = i; if (mark && Ls.includes(mark)) { while (j < P.layers.length && Ls.includes(P.layers[j])) j++; } const to = P.layers[j] || null; P.layers = P.layers.filter(l => !Ls.includes(l));
        P.layers.splice(to ? P.layers.indexOf(to) : P.layers.length, 0, ...Ls); Ls.forEach(l => { l.grp = g; }); fldSync(); P.gF = null; P.dirty = true; }
    function fldMove(L, g) { const f = g ? fldOf(g) : null; if (!L || L.type === 'paper' || (L.grp || 0) === (g || 0)) return; histSt();   // 폴더로 (맨 위) · 밖으로 (그 폴더 바로 위)
        if (f) { const m = grpLs(g); f.open = true; fldPut([L], g, m.length ? P.layers.indexOf(m[m.length - 1]) + 1 : fldAt(f)); } else { const m = grpLs(L.grp); fldPut([L], 0, P.layers.indexOf(m[m.length - 1]) + 1); } }
    function fldDel(f, all) { histSt(); const m = grpLs(f.id); if (all) { P.layers = P.layers.filter(l => !m.includes(l)); if (m.includes(P.cur)) { P.cur = P.layers[P.layers.length - 1]; P.sel = null; P.shpSt = -1; P.shpHd = -1; } } P.flds = P.flds.filter(q => q !== f); fldSync(); P.gsel = null; P.gF = null; P.fdel = null; P.dirty = true; }
    function fldDup(f) { histSt(); const m = grpLs(f.id), id = Math.max(0, ...P.flds.map(q => q.id)) + 1, at = m.length ? P.layers.indexOf(m[m.length - 1]) + 1 : fldAt(f), F = Object.assign({}, f, { id, name: f.name + ' 복사' }); P.flds.push(F);
        m.forEach((L, i) => { const N = dupLay(L, { name: L.name, grp: id, clip: !!L.clip, vis: L.vis, lock: L.lock, ov: L.ov, ok: L.ok }, at + i); P.cur = N; }); fldSync(); P.sel = null; P.gsel = null; P.gF = null; P.dirty = true; }
    function grpF() { if (!P.gsel) return null; if (P.gF) return P.gF; let b = null; grpLs(P.gsel).forEach(l => { if (!l.vis || !GM_OK(l)) return; const q = alphaBox(layerImg(l)); if (q) b = b ? [Math.min(b[0], q[0]), Math.min(b[1], q[1]), Math.max(b[2], q[2]), Math.max(b[3], q[3])] : q.slice(); });
        if (!b) return null; P.gF = { cx: (b[0] + b[2]) / 2, cy: (b[1] + b[3]) / 2, w: Math.max(8, b[2] - b[0]), h: Math.max(8, b[3] - b[1]), r: 0 }; return P.gF; }
    function grpOv(x, k) { const F = (P.drag && P.drag.gF) || grpF(); if (F && window.XForm) XForm.draw(x, F, k); }
    function grpDown(p) {
        const F = grpF(); if (F && window.XForm) { const H = XForm.hit(F, p, xfK()), m0 = grpLs(P.gsel).filter(GM_OK).map(l => [l, (l.gm || [1, 0, 0, 1, 0, 0]).slice()]), inside = Math.abs(p.x - F.cx) <= F.w / 2 && Math.abs(p.y - F.cy) <= F.h / 2; if ((H || inside) && m0.some(q => q[0].lock)) { say('🔒 잠긴 레이어가 있어요'); return; }
            if (H && H.k !== 'move') { histSt(); P.drag = { gxf: 1, D: XForm.start(F, p, H), m0 }; return; }
            if (H || inside) { histSt(); P.drag = { gmv: 1, p0: p, F0: Object.assign({}, F), m0 }; return; } }
        P.gsel = null; P.gF = null; paintLayers(); drawOv();
    }
    function grpDrag(p, e) {
        const d = P.drag; let M, F;
        if (d.gmv) { const dx = p.x - d.p0.x, dy = p.y - d.p0.y; M = [1, 0, 0, 1, dx, dy]; F = Object.assign({}, d.F0, { cx: d.F0.cx + dx, cy: d.F0.cy + dy }); }
        else { const F0 = d.D.F0; F = XForm.move(d.D, p, { shift: e && e.shiftKey }); const kx = F0.w ? F.w / F0.w : 1, ky = F0.h ? F.h / F0.h : 1, a = F.r * Math.PI / 180, b = -F0.r * Math.PI / 180, R = q => [Math.cos(q), Math.sin(q), -Math.sin(q), Math.cos(q), 0, 0];
            M = [1, 0, 0, 1, F.cx, F.cy]; M = gmMul(M, R(a)); M = gmMul(M, [kx, 0, 0, ky, 0, 0]); M = gmMul(M, R(b)); M = gmMul(M, [1, 0, 0, 1, -F0.cx, -F0.cy]); }
        d.gF = F; d.m0.forEach(([l, m]) => { l.gm = gmMul(M, m); }); renderAll(); drawOv();
    }
    function grpBar() {
        if (P.fdel) { const f = fldOf(P.fdel); if (f) return `<div class="pp-gbar"><b>📁 ${esc(f.name)}</b><small>무엇을 지울까요?</small><span><button type="button" data-gk="x">그만</button><button type="button" data-gk="d1">폴더만</button><button type="button" data-gk="d2" class="go">안의 레이어까지</button></span></div>`; }
        return '';
    }
    function grpAct(k) {
        if (k === 'd1' || k === 'd2') { const f = fldOf(P.fdel); if (f) fldDel(f, k === 'd2'); }
        P.gsel = null; P.gF = null; P.fdel = null; renderAll(); paintLayers(); paintTools(); paintProps(); paintFloats(); drawOv();
    }
    function fldAct(f, k) {                                                    // 📁 폴더 줄 단추
        commitFloat(); penEnd(); if (k !== 'del') P.fdel = null;
        if (k === 'open') { f.open = !f.open; paintLayers(); return; }
        if (k === 'name') { P.fnm = P.fnm === f.id ? null : f.id; paintLayers(); const i = document.querySelector('#ppLy .pp-fnm'); if (i) { i.focus(); i.select(); } return; }
        if (k === 'vis' || k === 'lock') { histSt(); f[k] = !f[k]; fldSync(); P.gF = null; P.dirty = true; }
        if (k === 'dup') fldDup(f);
        if (k === 'del') { if (grpLs(f.id).length) { P.gsel = null; P.fdel = P.fdel === f.id ? null : f.id; } else fldDel(f); }
        if (k === 'sel') { P.gsel = P.gsel === f.id ? null : f.id; P.gF = null; }
        renderAll(); paintLayers(); paintTools(); paintProps(); paintFloats(); drawOv();
    }
    function fldRow(f) { const n = grpLs(f.id).length, on = P.gsel === f.id, ib = (k, t, h, c) => `<button type="button" data-fa="${k}" class="${c || ''}" title="${t}" aria-label="${t}">${h}</button>`;
        return `<div class="pp-ly pp-fd${on ? ' on' : ''}${!on && !f.open && P.cur && P.cur.grp === f.id ? ' has' : ''}" data-fid="${f.id}" draggable="${P.fnm === f.id ? 'false' : 'true'}" title="${esc(f.name)}"><button type="button" class="eye${f.vis ? '' : ' off'}" data-fa="vis">${f.vis ? '👁' : '◌'}</button><button type="button" class="pp-fop" data-fa="open" title="${f.open ? '접기' : '펼치기'}" aria-label="${f.open ? '접기' : '펼치기'}">${f.open ? '▾📂' : '▸📁'}</button><div class="nm">${P.fnm === f.id ? `<input class="pp-fnm" maxlength="20" value="${esc(f.name)}" aria-label="폴더 이름">` : `<b>${esc(f.name)}</b><em>${n}</em>`}</div><span class="pp-lyi">${ib('name', '이름 바꾸기', '<svg viewBox="0 0 24 24"><path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M14 7l3 3"/></svg>')}${ib('dup', '폴더 복제', LYI.dup[1])}${ib('lock', f.lock ? '잠금 풀기' : '폴더 잠그기', LYI.lock[1], f.lock ? 'on' : '')}${ib('del', '지우기', LYI.del[1])}</span></div>`; }
    function paintLayers() { if (P.cbSw) return;
        P.gF = null; fldSync();
        const box = $('ppLy'); if (!box) return;
        setTimeout(fltKnobs, 0);
        const lySet = L => L.type !== 'paper' && P.lyOpen === L.id && P.cur === L ? `<div class="pp-lyset pp-prop">${lySetH(L)}</div>` : '';   // ⚙ 펼친 레이어 설정 = 그 줄 바로 밑 (한 줄만)
        box.innerHTML = fldRows().map(({ f, L }) => { if (f) return fldRow(f); const i = P.layers.indexOf(L), T = L.shp ? ['sh', '모양'] : TAG[L.type], bl = (BLEND.find(b => b[0] === L.blend) || BLEND[0])[1];
            const V = seen(L); return `<div class="pp-ly${L === P.cur && !P.gsel ? ' on' : ''}${L.grp ? ' pp-in' : ''}${P.gsel && L.grp === P.gsel ? ' gsel' : ''}" data-id="${L.id}" draggable="true" title="${esc(L.name)} · ${bl} · ${Math.round(L.op * 100)}%${L.clip ? ' · 📎 클리핑' : ''}${L.aLock ? ' · 🫧 그린 곳만 칠' : ''}"><button type="button" class="eye${V ? '' : ' off'}" data-e="vis">${V ? '👁' : '◌'}</button><canvas width="84" height="64" data-th="${L.id}"></canvas><div class="nm">${L.clip ? '<i>📎</i>' : ''}<b>${esc(L.name)}</b>${String(L.name).includes(T[1]) ? '' : `<span class="tag ${T[0]}">${T[1]}</span>`}${L.op < 1 ? `<em>${Math.round(L.op * 100)}%</em>` : ''}${envOn(L) ? `<button type="button" class="pp-fxon${EnvFx.anim(L.env) ? ' mv' : ''}" data-a="fx" title="이 레이어의 필터를 봐요">🪄 필터보기</button>` : ''}</div><span class="pp-lyi">${lyIcons(L, i)}</span></div>` + lySet(L); }).join('');
        box.insertAdjacentHTML('afterbegin', grpBar());   // 🐞 앞 줄 주석 안에 들어가 묶기 막대가 안 나오던 것 (12-25) · 🗂️ 한 줄 (도련 12-16 '공간 낭비 · 타임라인처럼 한 줄로') · 섞기 · 투명도는 올려 두면 보여요
        thumbs();
        box.oninput = e => { if (e.target.closest('.pp-lyset')) onProp(e); };
        box.onclick = e => { if (e.target.closest('.pp-lyset')) { onProp(e); return; } const gk = e.target.closest('[data-gk]'); if (gk) { grpAct(gk.dataset.gk); return; } if (e.target.closest('.pp-fnm')) return; const fr = e.target.closest('.pp-fd'); if (fr) { const f = fldOf(+fr.dataset.fid), b = e.target.closest('[data-fa]'); if (f) fldAct(f, b ? b.dataset.fa : 'sel'); return; }   // 📁 폴더 줄
            const row = e.target.closest('.pp-ly'); if (!row) return;
            if (P.gsel) { P.gsel = null; P.gF = null; } const L = P.layers.find(l => l.id === +row.dataset.id); const b = e.target.closest('[data-e]'), lk = e.target.closest('[data-a="lock"]'), fo = L && L.grp ? fldOf(L.grp) : null; P.fdel = null; if (fo && ((b && !fo.vis) || (lk && fo.lock))) { say(b ? '📁 폴더 눈이 꺼져 있어요 · 폴더 눈을 켜요' : '📁 폴더가 잠겨 있어요 · 폴더 잠금을 풀어요'); return; }
            if (b) { histSt(); if (b.dataset.e === 'vis') eyeAct(L); P.dirty = true; renderAll(); paintLayers(); paintProps(); return; }
            const ac = e.target.closest('[data-a]'); if (ac && ac.dataset.a === 'set') { P.lyOpen = P.lyOpen === L.id && P.cur === L ? null : L.id; if (P.cur === L) { paintLayers(); return; } }   /* ⚙ = 펼치기 · 접기 (다른 레이어면 고르면서 펼쳐요) */
            else if (ac) { const a = ac.dataset.a; if (a === 'lock') { histSt(); L.lock = !L.lock; renderAll(); paintLayers(); paintProps(); return; } if (a !== 'cutl' && P.cur !== L) { commitFloat(); penEnd(); P.cur = L; P.sel = null; } layerAct(a); return; }   // 줄 안 아이콘 = 그 레이어에
            const was = P.cur; commitFloat(); penEnd(); P.cur = L; P.sel = null; P.pt = null; P.many = []; P.mpts = []; P.addSel = false;
            if (L.type === 'vec' && L.shp && L.shapes.length) { const q = HSEL.get(L); P.sel = q && L.shapes.includes(q) ? q : L.shapes[L.shapes.length - 1]; }   // 💠 모양 레이어를 고르면 = 마지막에 고른 모양 (오른쪽 탭 🗂️ 레이어 | 💠 모양 그대로 · 도련 12-24)
            if (P.rTab === 'all') P.rTab = 'ly';   /* 🗂 레이어 칸에서 고르면 = 레이어 탭 그대로 (메뉴 탭은 종이 · GUI 를 누를 때만 · 도련 12-24) */
            if (L.type === 'px' && P.mode !== 'px') { P.mode = 'px'; P.tool = 'brush'; modeBtns(); paintTools(); } const km = L.type === 'vec' && (L.gsh ? 'gshp' : L.shp ? 'shp' : null); if (km && P.mode !== km) { P.mode = km; P.tool = 'shp'; P.shpSt = -1; modeBtns(); paintTools(); } if (L.type === 'css' && P.mode !== 'css') { P.mode = 'css'; P.tool = 'cbmove'; modeBtns(); paintTools(); } if (L.type === 'svg' && P.mode !== 'svg') { P.mode = 'svg'; P.tool = 'sbmove'; modeBtns(); paintTools(); }
            if (L.type === 'photo' && P.mode === 'px') setTool('move');
            if (L.type === 'fx' && P.mode !== 'flt') { P.mode = 'flt'; P.tool = 'flt'; modeBtns(); paintTools(); fltKnobs(); }   // 🪄 필터 줄 = 필터 칸 (보던 탭 그대로 · 모양 · 패턴과 같게 · 2116)
            renderAll(); paintLayers(); paintProps(); paintFloats(); };
        box.onchange = e => { const i = e.target.closest('.pp-fnm'); if (!i) return; const f = fldOf(P.fnm), v = i.value.trim().slice(0, 20); if (f && v && v !== f.name) { histSt(); f.name = v; P.dirty = true; } };
        box.onkeydown = e => { if (!e.target.closest('.pp-fnm')) return; e.stopPropagation(); if (e.key === 'Enter' && !e.isComposing) e.target.blur(); };
        { const i = box.querySelector('.pp-fnm'); if (i) i.addEventListener('blur', () => { setTimeout(() => { if (P.fnm != null && !(document.activeElement && document.activeElement.classList.contains('pp-fnm'))) { P.fnm = null; paintLayers(); } }, 0); }); }
        /* ↕ 끌기 : 레이어 · 폴더 줄 · 놓을 자리 = 분홍 줄 · 폴더 안 = 폴더 줄이 진해져요 · 못 놓는 곳 = 흐리게 (도련 12-24 '끌 때 지금 위치를 보이게' · 12-28 폴더) */
        let drg = null; const MK = ['pp-dt', 'pp-db', 'pp-dno', 'pp-din'], dClr = x => box.querySelectorAll('.pp-ly').forEach(r => r.classList.remove(...MK, ...(x ? ['pp-dsrc'] : [])));
        const rowOf = r => r.dataset.fid ? { f: fldOf(+r.dataset.fid) } : { L: P.layers.find(l => l.id === +r.dataset.id) };
        const spot = (e, r) => { const T = rowOf(r), rb = r.getBoundingClientRect(), y = (e.clientY - rb.top) / rb.height, D = drg; if ((!T.L && !T.f) || (D.L && D.L === T.L) || (D.f && (D.f === T.f || (T.L && T.L.grp === D.f.id)))) return null; if ((T.L && T.L.type === 'paper') || (D.L && D.L.type === 'paper')) return { no: 1 };
            if (T.f) { const m = grpLs(T.f.id); if (D.L && y > .3) return { c: 'pp-din', g: T.f.id, i: m.length ? P.layers.indexOf(m[m.length - 1]) + 1 : fldAt(T.f) }; const up = y < .5; return { c: up ? 'pp-dt' : 'pp-db', g: 0, i: up && m.length ? P.layers.indexOf(m[m.length - 1]) + 1 : fldAt(T.f), of: up ? 0 : T.f }; }
            const up = y < .5, i = P.layers.indexOf(T.L); if (D.f && T.L.grp) { const m = grpLs(T.L.grp), mid = (m.length - 1) / 2, hi = m.indexOf(T.L) + (up ? .5 : -.5) >= mid; return { c: up ? 'pp-dt' : 'pp-db', g: 0, i: hi ? P.layers.indexOf(m[m.length - 1]) + 1 : P.layers.indexOf(m[0]) }; }
            return { c: up ? 'pp-dt' : 'pp-db', g: T.L.grp || 0, i: up ? i + 1 : i }; };
        box.ondragstart = e => { const r = e.target.closest('.pp-ly'); if (!r) return; drg = rowOf(r); e.dataTransfer.effectAllowed = 'move'; requestAnimationFrame(() => r.classList.add('pp-dsrc')); };
        box.ondragend = () => { dClr(1); drg = null; };
        box.ondragover = e => { e.preventDefault(); const r = e.target.closest('.pp-ly'); dClr(); if (!r || !drg) return; const q = spot(e, r); if (q) r.classList.add(q.no ? 'pp-dno' : q.c); };
        box.ondrop = e => { e.preventDefault(); dClr(1); const r = e.target.closest('.pp-ly'); if (!r || !drg) return; const q = spot(e, r); if (!q) return; if (q.no) { say('🧵 종이는 늘 맨 아래예요'); return; }
            const D = drg; drg = null; histSt(); if (D.L) { fldPut([D.L], q.g, q.i); if (q.g && fldOf(q.g)) fldOf(q.g).open = true; }
            else { const m = grpLs(D.f.id), b = P.layers.slice(0, q.i).reverse().find(l => !m.includes(l)); if (m.length) { fldPut(m, D.f.id, q.i); if (q.of && !grpLs(q.of.id).length) q.of.at = m[m.length - 1].id; } else { D.f.at = b ? b.id : 0; P.flds = P.flds.filter(f => f !== D.f); const k = q.of ? P.flds.indexOf(q.of) + 1 : 0; P.flds.splice(k, 0, D.f); P.dirty = true; } }
            renderAll(); paintLayers(); drawOv(); };
    }
    let thT = 0; function thumbsSoon() { clearTimeout(thT); thT = setTimeout(thumbs, 250); }
    function thumbs() { document.querySelectorAll('#ppLy canvas[data-th]').forEach(c => { const L = P.layers.find(l => l.id === +c.dataset.th); if (!L) return; const x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); const k = Math.min(c.width / P.W, c.height / P.H), w = P.W * k, h = P.H * k; x.fillStyle = '#fff'; x.fillRect((c.width - w) / 2, (c.height - h) / 2, w, h); x.drawImage(layerImg(L), (c.width - w) / 2, (c.height - h) / 2, w, h); }); }
    function dupLay(L, x, at) { const N = addLayer(L.type, L.name + ' 복사', Object.assign({ shp: L.shp, gsh: L.gsh, op: L.op, blend: L.blend, aLock: L.aLock, img: L.img, s: L.s, ox: L.ox, oy: L.oy, wash: L.wash, blocks: L.blocks && JSON.parse(JSON.stringify(L.blocks)), pb: L.pb && JSON.parse(JSON.stringify(L.pb)), pa: L.pa && JSON.parse(JSON.stringify(L.pa)), els: L.els && JSON.parse(JSON.stringify(L.els)), box: L.box && Object.assign({}, L.box), text: L.text, env: L.env && Object.assign({}, L.env), gm: L.gm ? L.gm.slice() : null, grp: L.grp || 0 }, x), at); if (L.type === 'vec') { N.shapes = JSON.parse(JSON.stringify(L.shapes)); } else if (L.type !== 'css') N.cv.getContext('2d').drawImage(L.cv, 0, 0); return N; }
    function layerAct(a) {
        if (a === 'cutl') { if (!cutToLayer()) say('✂ 올가미(➰)로 떼어 낸 뒤 눌러요'); return; }
        if (a === 'fold') { commitFloat(); penEnd(); P.fdel = null; fldNew(); P.dirty = true; paintLayers(); drawOv(); return; }   // 📁 새 빈 폴더
        commitFloat(); penEnd(); const L = P.cur;
        if (a === 'fx') { if (fxMake()) { P.rTab = 'bk'; if (P.mode !== 'flt') setMode('flt'); else { paintTools(); paintProps(); } } return; }   // 🪄 필터보기 = 필터 탭으로 (도련 12-26)   // 🪄 필터 레이어 = 고른 그림 · 곡선 · 모양 · 사진 레이어를 소스로
        if (a === 'shp') { histSt(); const g = isG() || !SLOT.some(q => q[0] === a), m = g ? 'gshp' : a; P.cur = addLayer('vec', lyName(m), g ? { shp: 1, gsh: 1 } : { shp: 1 }); P.sel = null; P.shpSt = -1; if (P.mode !== m) { P.mode = m; P.tool = 'shp'; modeBtns(); } paintTools(); }   // ⚡ 모드면 = ⚡ 레이어   // 💠 모양 · 🔲 패턴 레이어 = 곡선 레이어 + shp · pat (도련 12-20)
        if (a === 'px') { histSt(); P.cur = addLayer(a, lyName(a)); if (P.mode !== a) { P.mode = a; P.tool = 'brush'; modeBtns(); paintTools(); } P.sel = null; }
        if (a === 'dup' && L) { if (L.type === 'paper') { say('🧵 종이는 하나예요'); return; } histSt();
            const N = dupLay(L); N.vis = L.vis; P.cur = N; }
        if (a === 'del' && L) { if (L.type === 'paper') { say('🧵 종이는 지울 수 없어요 · 꾸미려면 위에 레이어를 더해요'); return; } histSt(); const i = P.layers.indexOf(L); P.layers.splice(i, 1); P.cur = P.layers[Math.max(1, i - 1)] || P.layers[P.layers.length - 1]; P.sel = null; }
        /* 🔗 배치된 아래 레이어 = 합치기 전에 그 자리 그림으로 (gmOn) */
        if (a === 'merge' && L) { const i = P.layers.indexOf(L), B = P.layers[i - 1]; if (!B || B.type === 'paper' || L.type === 'paper') { say('⤓ 아래에 합칠 레이어가 없어요 (종이에는 안 합쳐요)'); return; } if (envOn(L) || envOn(B)) { say('🪄 필터가 붙은 레이어는 합치지 않아요'); return; } /* 필터 = 완성 때 따로 남아 움직여요 (도련 12-26) */ if (gmOn(B)) { const im = layerImg(B), c2 = mkCv(P.W, P.H); c2.getContext('2d').drawImage(im, 0, 0); histSt(); B.type = 'px'; B.cv = c2; delete B.cache; delete B.shp; B.shapes = []; B.gm = null; } const pc = mkCv(P.W, P.H); pc.getContext('2d').drawImage(B.cv, 0, 0); push({ t: 'multi', items: [snapSt(), { t: 'px', L: B, c: pc }] }); const bx = B.cv.getContext('2d'), Be = envOn(B) ? envFull(B) : null, Le = envFull(L); if (Be || B.type === 'vec' || B.type === 'css' || B.type === 'svg') { const im = Be || layerImg(B); bx.clearRect(0, 0, P.W, P.H); bx.drawImage(im, 0, 0); B.type = 'px'; delete B.env; delete B.cache; B.shapes = []; delete B.blocks; delete B.box; delete B.els; } bx.save(); bx.globalAlpha = L.op; bx.globalCompositeOperation = L.blend; bx.drawImage(Le, 0, 0); bx.restore(); P.layers.splice(i, 1); P.cur = B; say('⤓ 합쳤어요 (그림이 돼요)'); }
        if (a === 'lock' && L) { histSt(); L.lock = !L.lock; }
        if (a === 'del') { P.shpSt = -1; P.shpHd = -1; }
        P.dirty = true; renderAll(); paintLayers(); paintTools(); paintProps(); paintFloats();   // 🗂 왼쪽 '이 레이어의 모양' 도 같이 (도련 12-21 '레이어를 지웠는데 왼쪽에 남아 있어')
    }
    /* ✂ 잘라 붙이기 : 올가미로 떼어 낸 것 → 새 레이어 (P.fl 이 있을 때) */
    function cutToLayer() { const f = P.fl; if (!f) return false; P.fl = null; histSt(); const N = addLayer('px', '조각 ' + (P.layers.length)); N.cv.getContext('2d').drawImage(f.cv, f.dx, f.dy); P.cur = N; say('✂ 새 레이어로 붙였어요'); P.dirty = true; renderAll(); paintLayers(); paintProps(); return true; }

    /* ---------- 오른쪽 아래 : 고른 것 설정 ---------- */
    const chip = (k, v, n, on) => `<button type="button" data-${k}="${v}" class="${on ? 'on' : ''}">${n}</button>`;
    function rTab() {                                                          // 🗂️ 오른쪽 카테고리 : 그림 · 곡선 = 탭 없음 · 💠 모양 · 🔲 패턴 · 🪄 필터 = 🗂️ 레이어 | 만들기 (도련 12-24 '모션처럼 카테고리') · 🎬 모션 = 모션 칸 위 막대 · 돌려주는 값 = 만들기 탭이 열렸나
        const R = P.o && P.o.R; if (!R) return false;
        const mk = !!P.shpPanel || (P.mode === 'flt'); if (!mk) P.rTab = 'all'; else if (P.rTab === 'all') P.rTab = 'ly'; else if (P.rTab !== 'ly') P.rTab = 'bk';   // 만들기 · 모드 바꾸기 = 레이어 탭 그대로 (메뉴 탭은 종이 · GUI 를 누를 때만 · 도련 12-24)
        const bk = mk && P.rTab === 'bk', ly = mk && P.rTab === 'ly', shp = P.mode === 'vec' && P.sel && P.cur && P.cur.shapes && P.cur.shapes.includes(P.sel), cut = !!P.cur && P.cur.type !== 'paper' && !shp;
        R.dataset.rt = P.rTab; R.classList.remove('pp-tabon', 'pp-tab-bk'); R.classList.toggle('pp-rt-tabs', mk); R.classList.toggle('pp-rt-bk', bk); R.classList.toggle('pp-rt-ly', ly);
        const c = R.querySelector('#ppCutC'); if (c) c.style.display = cut ? '' : 'none';
        const nm = P.mode === 'flt' ? '🪄 필터' : '💠 모양';
        const T = $('ppRTab'); if (T) T.innerHTML = mk ? [['ly', '🗂️ 레이어'], ['bk', nm]].map(([k, n]) => `<button type="button" data-rt="${k}" role="tab" class="${P.rTab === k ? 'on' : ''}">${n}</button>`).join('') : '';
        return bk;
    }
    window.ppTabBtn = el => {                                                  // 💡 예시 : 숨은 탭 칸이면 = 그 탭 단추 (예시가 탭을 눌러서 열어요 · 도련 12-24)
        if (!el || !P.o || !el.closest || !P.o.R.contains(el)) return null; const T = $('ppRTab'); if (!T) return null;
        if (P.rTab === 'bk' && el.closest('.pp-lysec, #ppProp2C, #ppCutC')) return T.querySelector('[data-rt="ly"]');
        if (P.rTab === 'ly' && el.closest('#ppPropC')) return T.querySelector('[data-rt="bk"]');
        return null;
    };
    window.ppTabOf = el => {                                                   // 💡 예시 · 시험 : 숨은 카테고리 칸이면 그 카테고리를 열어요
        if (!el || !P.o) return false;
        if (P.rTab === 'bk' && el.closest && el.closest('.pp-lysec, #ppProp2C, #ppCutC') && P.o.R.contains(el)) { P.rTab = 'ly'; paintProps(); return true; }
        if (P.rTab === 'ly' && el.closest && el.closest('#ppPropC') && P.o.R.contains(el)) { P.rTab = 'bk'; paintProps(); return true; }
        return false;
    };
    function dragSort(box, hdSel, itSel, onMove) {                            // ↕ 끌어서 순서 (하나로 · 🪄 필터 · 💠 모양 · 🔲 패턴 단계 · 🎬 모션 표면 · 휘기) : 머리를 잡고 끌면 블록이 손을 따라오고 놓을 자리에 분홍 줄 (도련 12-24)
        if (!box || box._sd) return; box._sd = 1;
        box.addEventListener('pointerdown', e => {
            if (e.button || e.target.closest('button, input, select, textarea, label')) return;
            const hd = e.target.closest(hdSel); if (!hd || !box.contains(hd)) return;
            const it = hd.closest(itSel); if (!it || it.classList.contains('buy')) return; const all = [...it.parentElement.children].filter(x => x.matches(itSel)), from = all.indexOf(it); if (all.length < 2) return;
            const x0 = e.clientX, y0 = e.clientY; let on = false, gh = null, ln = null, gap = from;
            const mv = ev => { if (!on) { if (Math.hypot(ev.clientX - x0, ev.clientY - y0) < 6) return; on = true; const r = it.getBoundingClientRect();
                    gh = it.cloneNode(true); gh.className += ' pp-dgh'; Object.assign(gh.style, { width: r.width + 'px', left: r.left + 'px' }); document.body.appendChild(gh);
                    it.classList.add('pp-dsrc'); ln = document.createElement('div'); ln.className = 'pp-dline'; document.body.appendChild(ln); }
                ev.preventDefault(); gh.style.top = ev.clientY + 'px';
                gap = all.length; for (let k = 0; k < all.length; k++) { const r = all[k].getBoundingClientRect(); if (ev.clientY < r.top + r.height / 2) { gap = k; break; } }
                const R0 = all[Math.min(gap, all.length - 1)].getBoundingClientRect(), y = gap < all.length ? R0.top - 4 : R0.bottom + 2;
                Object.assign(ln.style, { left: R0.left + 'px', width: R0.width + 'px', top: y + 'px' }); ln.hidden = gap === from || gap === from + 1; };
            const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); if (!on) return;
                gh.remove(); ln.remove(); it.classList.remove('pp-dsrc'); const eat = ev => { ev.stopPropagation(); ev.preventDefault(); }; addEventListener('click', eat, { capture: true, once: true }); setTimeout(() => removeEventListener('click', eat, { capture: true }), 0);
                const to = gap > from ? gap - 1 : gap; if (to !== from) onMove(from, to, it, all); };
            addEventListener('pointermove', mv, { passive: false }); addEventListener('pointerup', up); addEventListener('pointercancel', up); });
    }
    window.ppDragSort = dragSort;
    function stackDrag() { const box = $('ppProp'); if (!box || box._sd) return; dragSort(box, '.pp-shhd, .pp-sfs > .h', '.pp-shcard, .pp-sfs', (a, b, it) => stackMove(it.classList.contains('pp-sfs') ? '.pp-sfs' : '.pp-shcard', a, b)); }
    function stackMove(sel, from, to) {                                         // ↕ 끈 블록 = 그 자리로
        if (sel === '.pp-sfs') { stkEdit(st => { const x = st.L.splice(from, 1)[0]; st.L.splice(to, 0, x); }); return; }
        const L = P.cur, s = shpCur(), K = window.ShapeKit; if (!L || !s || !K) return; histVec(L); const S = s.sh.steps, x = S.splice(from, 1)[0]; S.splice(to, 0, x);
        if (P.shpSt === from) P.shpSt = to; P.shpHd = P.shpSt; K.fixModes(S); shpRegen(false); paintProps(); paintTools();
    }
    function paintProps() { if (P.cbSw) return; stackDrag();
        if ($('ppPropC')) $('ppPropC').hidden = false; const B2 = $('ppProp2'), T2 = $('ppPropT2'); if (B2) { B2.innerHTML = ''; T2.innerHTML = ''; $('ppProp2C').hidden = true; }
        P.shpPanel = isShp() && shpLy(P.cur) && !!shpCur(); rTab();   // 💠 모양을 고른 때 = 오른쪽 탭 (🗂️ 레이어 | 💠 모양) · 다른 레이어를 고르면 탭 없이 그 레이어 칸
        if (P.shpPanel || P.mode === 'flt') { if (P.shpPanel) shpProps(); else stkProps(); if (B2) { propsBody(B2, T2); $('ppProp2C').hidden = !B2.innerHTML; } return; }   // 만들기 탭 = 쌓은 차례 · 🗂️ 레이어 탭 = 레이어 · 고른 레이어 · 칼선
        propsBody($('ppProp'), $('ppPropT'));
    }
    function lySetH(L) {                                                       // ⚙ 레이어 설정 (섞는 법 · 투명도 · 그리는 곳 · 클리핑 …) = 레이어 칸 그 줄 밑에 펼쳐요 (도련 12-24 · 잠금은 줄에)
        const pap = L.type === 'paper'; let h = '';
        if (pap) h = `<label class="pp-sl">투명도<input type="range" data-pk="lop" min="0" max="1" step=".05" value="${L.op}"><b>${Math.round(L.op * 100)}%</b></label><h4 class="pp-pkh">🧵 종이 고르기</h4><div class="pp-pks">${PAPERS.map(([k, n, m]) => `<button type="button" class="pp-pk${(L.mk && L.mk.pk || (L.mk && L.mk.bg === '#ffffff' && (!L.mk.g || L.mk.g === 'plain') ? 'white' : '')) === k ? ' on' : ''}" data-paper="${k}"><i style="background:${m.bg};${m.g === 'line' ? `background-image:repeating-linear-gradient(transparent 0 7px,${m.lc} 7px 8px)` : m.g === 'grid' ? `background-image:linear-gradient(${m.lc} 1px,transparent 1px),linear-gradient(90deg,${m.lc} 1px,transparent 1px);background-size:8px 8px` : m.g === 'dot' ? `background-image:radial-gradient(${m.lc} 1.2px,transparent 1.5px);background-size:8px 8px` : ''}"></i>${n}</button>`).join('')}</div>`;   // 🧵 종이 투명도 (도련 11-20)
        else {
            h = `<div class="r"><span>섞는 법</span><div>${BLEND.map(([v, n]) => chip('bl', v, n, L.blend === v)).join('')}</div></div>
                <label class="pp-sl">투명도<input type="range" data-pk="lop" min="0" max="1" step=".05" value="${L.op}"><b>${Math.round(L.op * 100)}%</b></label>
                ${L.type === 'px' ? `<div class="r"><span>칠하기</span><div>${chip('al', 1, '🫧 그린 곳만 칠', L.aLock)}</div></div>` : ''}
                <div class="r"><span>클리핑</span><div>${chip('clip', 1, '📎 아래 레이어 그림 안에만', !!L.clip)}</div></div>${P.flds.length ? `<div class="r"><span>폴더</span><div>${[{ id: 0, name: '밖' }, ...P.flds].map(f => chip('fto', f.id, f.id ? '📁 ' + esc(f.name) : f.name, (L.grp || 0) === f.id)).join('')}</div></div>` : ''}`;
            if (L.type === 'px') { const A = P.adj && P.adj.L === L ? P.adj : { h: 0, s: 100, b: 100, bl: 0 };
                h += `<h4>🎨 색 조정</h4><label class="pp-sl">색 돌리기<input type="range" data-pk="ah" min="-180" max="180" value="${A.h}"><b>${A.h}°</b></label><label class="pp-sl">채도<input type="range" data-pk="as" min="0" max="200" value="${A.s}"><b>${A.s}%</b></label><label class="pp-sl">밝기<input type="range" data-pk="ab" min="0" max="200" value="${A.b}"><b>${A.b}%</b></label><label class="pp-sl">흐리게<input type="range" data-pk="abl" min="0" max="20" value="${A.bl}"><b>${A.bl}</b></label>
                    <div class="r"><span></span><div><button type="button" data-adj="ok"${P.adj && P.adj.L === L ? '' : ' disabled'}>✔ 적용</button><button type="button" data-adj="reset"${P.adj && P.adj.L === L ? '' : ' disabled'}>↺ 처음대로</button></div></div>`; }
            if (L.type === 'photo') h += `<label class="pp-sl">사진 크기<input type="range" data-pk="ps" min="1" max="3" step=".01" value="${L.s}"><b>${Math.round(L.s * 100)}%</b></label><label class="pp-sl">연하게<input type="range" data-pk="pw" min="0" max=".85" step=".01" value="${L.wash}"><b>${Math.round(L.wash * 100)}%</b></label>`;
        }
        return h;
    }
    function propsBody(box, T) {                                               // 🎚 고른 레이어 · 고른 모양 설정 + ✂️ 칼선 · 완성
        if (!box) return; const L = P.cur, s = P.sel, cutBox = $('ppCut'); if (cutBox) cutBox.innerHTML = '';
        if (P.mode === 'vec' && s && L && L.shapes && L.shapes.includes(s)) {
            T.textContent = '✒️ 고른 모양';
            box.innerHTML = vecSelH(s);
            return;
        }
        box.innerHTML = ''; T.textContent = ''; const C0 = box.closest('.pp-rcard'); if (C0 && box.id === 'ppProp') C0.hidden = true;   // 🗂 레이어 설정 = 레이어 칸 그 줄 ⚙ (도련 12-24) · 고른 레이어 상자 없음
        if (L && L.type === 'paper') { if (C0 && box.id === 'ppProp') C0.hidden = false; T.textContent = '🧵 종이'; box.innerHTML = lySetH(L); return; }   // 🧵 종이 설정 = 밖에 늘 (도련 12-25 '종이 설정 메뉴는 밖으로')
        if (!L) return;
        const C = P.cut || { on: false, w: 12, c: '#ffffff' }; let h = '';
        h += `<h4>✂️ 자동 칼선</h4><div class="r"><span>칼선</span><div>${chip('cut', 1, C.on ? '켜짐' : '꺼짐', C.on)}${chip('cutc', '#ffffff', '하양', C.c === '#ffffff')}${chip('cutc', 'cur', `<i style="background:${C.c !== '#ffffff' ? C.c : P.color}"></i>지금 색`, C.c !== '#ffffff')}${chip('cutsh', 1, '그림자', !!C.sh)}</div></div><label class="pp-sl">두께<input type="range" data-pk="cw" min="2" max="40" value="${C.w}"><b>${C.w}px</b></label>`;
        h += `<div class="r"><span>완성 모양</span><div><span class="pp-done-k" title="✅ 완성하면 이 모양으로 서랍에 들어가요">${P.kind === 'tk' ? '🧻 떡메 한 묶음' : P.kind === 'tape' ? '🎀 테이프 한 롤' : P.kind === 'seal' ? '🏷️ 씰 시트 한 장' : P.kind === 'piece' ? '🧩 조각 봉투 (4조각)' : P.kind === 'paper' ? '📄 모조지 한 장' : '📃 속지 한 장'}</span></div></div>`;
        if (cutBox) cutBox.innerHTML = h; else box.innerHTML += h;
    }
    function adjSet(L, k, v) {                                                 // 🎨 색 조정 (그림 · 사파리도 같게 = 점마다 계산)
        if (!P.adj || P.adj.L !== L) { histPx(L); const b = mkCv(P.W, P.H); b.getContext('2d').drawImage(L.cv, 0, 0); P.adj = { L, base: b, h: 0, s: 100, b: 100, bl: 0 }; paintProps(); }
        P.adj[{ ah: 'h', as: 's', ab: 'b', abl: 'bl' }[k]] = v; cancelAnimationFrame(P.adjR); P.adjR = requestAnimationFrame(() => adjRun(L));
    }
    function adjRun(L) {
        const A = P.adj; if (!A || A.L !== L) return; const W = P.W, H = P.H, id = A.base.getContext('2d').getImageData(0, 0, W, H), d = id.data;
        const a = A.h * Math.PI / 180, co = Math.cos(a), si = Math.sin(a), S = A.s / 100, Bk = A.b / 100;
        const m = [.213 + co * .787 - si * .213, .715 - co * .715 - si * .715, .072 - co * .072 + si * .928, .213 - co * .213 + si * .143, .715 + co * .285 + si * .14, .072 - co * .072 - si * .283, .213 - co * .213 - si * .787, .715 - co * .715 + si * .715, .072 + co * .928 + si * .072];
        for (let i = 0; i < d.length; i += 4) { if (!d[i + 3]) continue; let r = d[i], g = d[i + 1], b = d[i + 2];
            if (A.h) { const R = r * m[0] + g * m[1] + b * m[2], G = r * m[3] + g * m[4] + b * m[5], Bb = r * m[6] + g * m[7] + b * m[8]; r = R; g = G; b = Bb; }
            if (S !== 1) { const l = .2126 * r + .7152 * g + .0722 * b; r = l + (r - l) * S; g = l + (g - l) * S; b = l + (b - l) * S; }
            d[i] = r * Bk; d[i + 1] = g * Bk; d[i + 2] = b * Bk; }
        const x = L.cv.getContext('2d'); x.clearRect(0, 0, W, H); x.putImageData(id, 0, 0);
        if (A.bl > 0) { const t = mkCv(W, H), tx = t.getContext('2d'), n = Math.max(6, A.bl * 2); tx.globalAlpha = 1 / n * 2; for (let i = 0; i < n; i++) { const an = i / n * Math.PI * 2; tx.drawImage(L.cv, Math.cos(an) * A.bl * .7, Math.sin(an) * A.bl * .7); } x.clearRect(0, 0, W, H); x.globalAlpha = 1; x.drawImage(t, 0, 0); x.drawImage(t, 0, 0, W, H); }
        P.dirty = true; renderAll();
    }
    let propH = 0;
    function onProp(e) {
        const L = P.cur, s = P.sel;
        const r = e.target.closest('input[type=range]');
        if (r && e.type === 'input') {
            const k = r.dataset.pk, v = +r.value, now = Date.now(); if (now - propH > 800) { if (['r', 'sw', 'op', 'ga'].includes(k)) histVec(L); else if (!['ah', 'as', 'ab', 'abl'].includes(k)) histSt(); } propH = now;
            if (k === 'r') s.r = v; if (k === 'sw') s.sw = v; if (k === 'op') s.op = v; if (k === 'ga' && s.grad) { s.grad.ang = v; L.dirtyV = true; r.nextElementSibling.textContent = v + '°'; P.dirty = true; renderAll(); return; } if (['r', 'sw', 'op'].includes(k)) L.dirtyV = true;
            if (k === 'lop') L.op = v; if (k === 'ps') { L.s = v; photoPaint(L); } if (k === 'pw') { L.wash = v; photoPaint(L); }
            if (k === 'cw') { P.cut = Object.assign({ on: true, w: 12, c: '#ffffff' }, P.cut, { w: v }); r.nextElementSibling.textContent = v + 'px'; P.dirty = true; cutSoon(); return; }
            if (['ah', 'as', 'ab', 'abl'].includes(k)) { adjSet(L, k, v); r.nextElementSibling.textContent = v + (k === 'ah' ? '°' : k === 'abl' ? '' : '%'); return; }
            r.nextElementSibling.textContent = k === 'op' || k === 'lop' || k === 'mos' || k === 'ps' || k === 'pw' ? Math.round(v * 100) + '%' : k === 'sw' ? v + 'px' : Math.round(v);
            P.dirty = true; renderAll(); if (k === 'lop') thumbsSoon(); return;
        }
        if (e.type !== 'click') return;
        const b = e.target.closest('button'); if (!b) return; const ds = b.dataset;
        if (ds.vg) { histVec(L); if (ds.vg === 'on') shapeAct('grad'); else if (s.grad) s.grad.c2 = P.color; L.dirtyV = true; }
        if (ds.vf || ds.vs || ds.vd || ds.vc) { histVec(L); const s0c = cbSt() && shpCur(), T0 = s0c && shpColT(s0c.sh), CC = (T0 && T0.g()) || P.color; if (ds.vf) s.fill = ds.vf === 'none' ? null : CC; if (ds.vs) { s.stroke = ds.vs === 'none' ? null : CC; if (s.stroke && !s.sw) s.sw = P.vsw || 4; } if (ds.vd) s.dash = !s.dash; if (ds.vc) s.cap = ds.vc; L.dirtyV = true; }
        if (ds.bl) { histSt(); L.blend = ds.bl; }
        if (ds.fto != null) fldMove(L, +ds.fto);   // 📁 폴더로 · 밖으로
        if (ds.clip) { histSt(); L.clip = !L.clip; say(L.clip ? '📎 바로 아래 레이어 그림 안에만 보여요' : '📎 클리핑 끔'); }
        if (ds.cut) { P.cut = Object.assign({ on: false, w: 12, c: '#ffffff' }, P.cut); P.cut.on = !P.cut.on; cutSoon(); }
        if (ds.cutc) { P.cut = Object.assign({ on: true, w: 12, c: '#ffffff' }, P.cut); P.cut.c = ds.cutc === 'cur' ? P.color : ds.cutc; P.cut.on = true; cutSoon(); }
        if (ds.paper && L && L.type === 'paper') { L.mk = paperMk(ds.paper); paperPaint(L); renderAll(); paintLayers(); paintProps(); P.dirty = true; return; }   // 🧵 종이 고르기 (12-14)
        if (ds.cutsh) { P.cut = Object.assign({ on: true, w: 12, c: '#ffffff' }, P.cut); P.cut.sh = !P.cut.sh; cutSoon(); }
        if (ds.adj) { if (ds.adj === 'reset' && P.adj && P.adj.L === L) { const x = L.cv.getContext('2d'); x.clearRect(0, 0, P.W, P.H); x.drawImage(P.adj.base, 0, 0); } P.adj = null; }
        if (ds.al) { histSt(); L.aLock = !L.aLock; }
        P.dirty = true; renderAll(); paintLayers(); paintProps();
    }


    /* ================= ↔ 양쪽 칸 폭 (도련 11-18) : 칸 사이 손잡이를 끌어 넓히고 줄여요 · 두 번 누르면 처음 폭 · 이 기기에 기억 (태블릿 작업대 세 칸만) ================= */
    const RSZ_K = 'mld_pp_cols', RSZ0 = { l: 262, r: 290 };
    function rszWire() {
        const o = P.o, host = o.L && o.L.parentElement; document.querySelectorAll('.pp-rsz').forEach(x => x.remove());
        if (!host || host !== o.R.parentElement || !host.classList.contains('shm-body') || !host.closest('#tbWs')) return;
        let W = lsGet(RSZ_K, {}) || {};   // 🧰 js/util.js
        const apply = () => { host.style.setProperty('--pp-lw', (W.l || RSZ0.l) + 'px'); host.style.setProperty('--pp-rw', (W.r || RSZ0.r) + 'px'); };
        const place = () => { if (!host.isConnected) return; [[hl, o.L, o.C], [hr, o.C, o.R]].forEach(([h, a, b]) => { const x = (a.offsetLeft + a.offsetWidth + b.offsetLeft) / 2; h.style.left = (x - 7) + 'px'; h.style.top = a.offsetTop + 'px'; h.style.height = Math.max(a.offsetHeight, b.offsetHeight) + 'px'; }); };
        const mk = side => { const h = document.createElement('div'); h.className = 'pp-rsz'; h.title = '끌어서 칸 넓이 바꾸기 · 두 번 누르면 처음대로'; h.setAttribute('role', 'separator'); h.setAttribute('aria-orientation', 'vertical'); host.appendChild(h);
            h.addEventListener('pointerdown', e => { e.preventDefault(); h.setPointerCapture(e.pointerId); h.classList.add('on'); const x0 = e.clientX, v0 = W[side] || RSZ0[side], k = host.getBoundingClientRect().width / host.offsetWidth || 1;
                const mv = ev => { const other = side === 'l' ? (W.r || RSZ0.r) : (W.l || RSZ0.l), mx = Math.max(200, host.offsetWidth - other - 380); W[side] = Math.round(Math.max(200, Math.min(mx, 560, v0 + (side === 'l' ? 1 : -1) * (ev.clientX - x0) / k))); apply(); place(); };
                const up = () => { h.removeEventListener('pointermove', mv); h.removeEventListener('pointerup', up); h.removeEventListener('pointercancel', up); h.classList.remove('on'); lsSet(RSZ_K, W); place(); };   // 종이는 P.ro 가 크기 그대로 · 가운데 기준 (도련 12-14 '놓으면 종이가 커져' 고침)
                h.addEventListener('pointermove', mv); h.addEventListener('pointerup', up); h.addEventListener('pointercancel', up); });
            h.addEventListener('dblclick', () => { delete W[side]; lsSet(RSZ_K, W); apply(); place(); });
            return h; };
        host.classList.add('pp-rszhost'); const hl = mk('l'), hr = mk('r'); apply(); requestAnimationFrame(place); setTimeout(place, 300);
        P.rszPlace = place;
    }
    async function layerPic(L) {                                               // 레이어 → 그림 주소 (그린 곳만 잘라서)
        const cr = cropCv(layerImg(L)); if (!cr) return '';
        return cr.c.toDataURL('image/png');
    }
    /* ---------- 📎 사진 ---------- */
    function addPhoto(f) {
        const u = URL.createObjectURL(f), im = new Image();
        im.onload = () => { histSt(); const at = P.layers.findIndex(l => l.type !== 'paper'); const L = addLayer('photo', '사진', Object.assign({ img: im, s: 1, ox: 0, oy: 0, wash: 0, op: 1 }, P.kind === 'seal' || P.kind === 'piece' ? { fit: 'c' } : {}), at < 0 ? P.layers.length : at); photoPaint(L); P.cur = L; P.dirty = true; if (P.mode === 'px') setTool('move'); renderAll(); paintLayers(); paintProps(); say('📎 사진 레이어 · ✋ 옮기기 · 오른쪽에서 크기 · 연하게', 2400); };
        im.onerror = () => { URL.revokeObjectURL(u); if (window.showMsg) showMsg('사진을 열지 못했어요.'); };
        im.src = u;
    }
    /* ================= 🏷️ 씰스티커 (도련 11-14) ================= */
    const SEAL_SZ = { tall: ['세로', 700, 1000], wide: ['가로', 1000, 700], square: ['정사각', 860, 860] };   // [이름, 종이 px 가로, 세로]
    const PAPER_SZ = { tall: ['세로', 720, 960], square: ['정사각', 720, 720], long: ['길쭉', 720, 1200] }, PAPER_K = .5;   // 📄 모조지 가로 720 = 페이지 360px (js/papermaker.js PM_W · 두 배로 선명하게)
    /* 📏 씰 시트 세로 644px = 148mm (js/stickerpeel.js PEL_SHEET_H · 스티커 그림 기준 1mm ≈ 4.35px · 떼어 붙이면 실제 크기 비율) → 1mm = P.H / 148 */
    const mmOf = s => +String(s || '').split(/[×x*]/)[1] || 0;
    const sealPh = () => (P.kind === 'seal' && +P.shm > 0 && P.shm) || 148;   // 📐 씰 시트 세로 mm (도련 11-19 : 크기를 직접 정해요 · 예전 시트 = 148)                                                // 📏 시트 그림 644px = 148mm (A6 · 1mm ≈ 4.35px · 다이어리 규격과 상관없이 · js/skins.js STK_MM · 도련 11-16 실제 크기 비율)
    function sealPastePop() {                                                  // 📔 다이어리에 붙여 보기 (도련 11-14 : 내 씰이 다이어리에서 얼마나 큰지)
        let pop = $('ppSpecPop'); if (pop) { pop.remove(); return; }
        commitFloat(); penEnd();
        const L = specList(); if (!L.length) { say('📔 붙여 볼 다이어리가 아직 없어요'); return; }
        const PA = P.kind === 'paper', PC = P.kind === 'piece', cut = PA ? [(() => { const c = mkCv(P.W, P.H), x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, P.W, P.H); compose(x, false); return cvUrl(c, PAPER_K); })()] : PC ? P.pcs.concat(pieceOne() || []) : sealOut(); if (!cut.length) { say(PC ? '🧩 먼저 조각을 그려 주세요' : '🏷️ 먼저 시트에 그림을 그려 주세요'); return; }
        const cur = { id: curId() }, all = L.flatMap(g => g.items);
        let pick = (P.spec && all.find(i => i.id === P.spec.id)) || all.find(i => i.id === cur.id) || all[0], at = 'r';
        pop = document.createElement('div'); pop.id = 'ppSpecPop'; pop.className = 'pp-pop pp-specpop';
        pop.innerHTML = `<div class="pp-pop-h"><b>📔 다이어리에 ${PA ? '놓아' : '붙여'} 보기</b><button type="button" class="win-x" aria-label="닫기">✕</button></div>
            <div class="pp-sp-b"><div class="pp-sp-l" id="ppSpL">${L.map(g => `<div class="pp-sg"><div class="pp-sg-h"><b>${esc(g.n)}</b><small>${esc(g.mm)}mm</small></div>
                <div class="pp-sg-i">${g.items.map(i => `<button type="button" data-sp="${esc(i.id)}"><i style="background:${esc(i.bd)}"></i>${esc(i.name)}${i.id === cur.id ? '<u>펼친 다이어리</u>' : ''}</button>`).join('')}</div></div>`).join('')}</div>
            <div class="pp-sp-r"><p class="pp-sp-h">${PA ? '📄 모조지 한 장을 <b>실제 크기 비율</b>로 다이어리 위에 놓아 봤어요 · ✂️ 오린 만큼 붙어요' : `${PC ? '🧩 봉투에서 꺼내 붙이면' : '🏷️ 시트에서 떼어 붙이면'} <b>이 크기 그대로</b> 다이어리에 붙어요`}</p><div class="pp-bkw" id="ppBk"></div><p class="pp-sp-t" id="ppSpT"></p>
            <div class="pp-sl-at" id="ppSlAt"><button type="button" data-at="l">◀ 왼쪽 페이지</button><button type="button" data-at="r" class="on">오른쪽 페이지 ▶</button></div></div></div>`;
        document.body.appendChild(pop); pop.querySelector('.win-x').onclick = () => pop.remove();
        const show = () => {
            const g = L.find(x => x.items.includes(pick)), ph = mmOf(g.mm) || 148, pw = +String(g.mm).split(/[×x*]/)[0] || 105;
            pop.querySelectorAll('[data-sp]').forEach(b => b.classList.toggle('on', b.dataset.sp === pick.id));
            let H = 300, W = Math.round(H / pick.r); const WM = Math.min(470, innerWidth - 64); if (W > WM) { W = WM; H = Math.round(W * pick.r); }   /* 📱 폰 = 화면 안으로 */
            const SH = H * 644 / 700 * sealPh() / ph, top = H * 52 / 700, SW = SH * P.W / P.H, cx = W * (at === 'r' ? .75 : .25);   // 📏 시트 세로 148mm : 쪽 세로 ph mm (실제 크기 비율 · 도련 11-16 · 예전 = 시트 세로 = 쪽)
            const kp = SH / PG_PX;                                             // 페이지 px → 미리보기 px
            let st = '';
            if (PA) { const o = cut[0], w = o.wh[0] * kp, h = o.wh[1] * kp;   // 📄 쪽 가운데에 한 장 (살짝 비스듬히)
                st = `<img class="pp-paon" src="${o.u}" alt="" style="left:${(cx - w / 2).toFixed(1)}px;top:${(top + Math.max(0, (SH - h) / 2)).toFixed(1)}px;width:${w.toFixed(1)}px;height:${h.toFixed(1)}px">`; }
            else if (PC) {                                                     // 🧩 조각 = 쪽 위에 나란히 (넘치면 다음 줄)
                let x = (at === 'r' ? W / 2 : 0) + 14 * kp + 8, y = top + 30 * kp, rh = 0; const xe = (at === 'r' ? W : W / 2) - 8;
                cut.forEach(o => { const w = o.wh[0] * kp, h = o.wh[1] * kp; if (x + w > xe && rh) { x = (at === 'r' ? W / 2 : 0) + 14 * kp + 8; y += rh + 8; rh = 0; }
                    st += `<img src="${o.u}" alt="" style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;width:${w.toFixed(1)}px;height:${h.toFixed(1)}px">`; x += w + 8; rh = Math.max(rh, h); });
            } else st = cut.map(o => `<img src="${o.u}" alt="" style="left:${(cx - SW / 2 + o.b[0] * SW).toFixed(1)}px;top:${(top + o.b[1] * SH).toFixed(1)}px;width:${(o.b[2] * SW).toFixed(1)}px;height:${(o.b[3] * SH).toFixed(1)}px">`).join('');
            $('ppBk').innerHTML = `<div class="pp-bk b-${pick.b}" style="--bd:${esc(pick.bd)};--pg:${esc(pick.pg)};--w:${W}px;--h:${H}px"><div class="pp-sprd pp-sprd-0"></div><i class="pp-bind"></i>
                <div class="pp-slon" style="width:${W}px;height:${H}px">${PC || PA ? '' : `<i class="pp-slsh" style="left:${(cx - SW / 2).toFixed(1)}px;top:${top.toFixed(1)}px;width:${SW.toFixed(1)}px;height:${SH.toFixed(1)}px"></i>`}${st}</div></div>`;
            const mm = 148 / PG_PX, big = cut.reduce((m, o) => o.wh[0] * o.wh[1] > m[0] * m[1] ? o.wh : m, [0, 0]);   // 그림 px = 페이지 px
            if (PA) { const v = cut[0].wh; $('ppSpT').innerHTML = `<b>${esc(pick.name)}</b> · 한 페이지 ${esc(g.mm)}mm<br>모조지 한 장 약 <b>${Math.round(v[0] * mm)} × ${Math.round(v[1] * mm)}mm</b>` + (v[1] * mm > ph ? '<br><span style="color:#c2457a">⚠ 모조지가 한 페이지보다 길어요</span>' : ''); return; }
            $('ppSpT').innerHTML = `<b>${esc(pick.name)}</b> · 한 페이지 ${esc(g.mm)}mm<br>${PC ? '조각 ' + cut.length + '개' : '스티커 ' + cut.length + '개'} · 가장 큰 것 약 <b>${Math.round(big[0] * mm)} × ${Math.round(big[1] * mm)}mm</b>`
                + (PC ? '' : (SW > W / 2 + 1 ? '<br><span style="color:#c2457a">⚠ 시트가 한 페이지보다 넓어요 (떼어서 나눠 붙여요)</span>' : '') + '<br><span style="font-size:11px;color:#8a6a76">점선 = 씰 시트 한 장 (세로 ' + sealPh() + 'mm · 실제 크기 비율)</span>');
        };
        $('ppSpL').onclick = e => { const b = e.target.closest('[data-sp]'); if (!b) return; pick = all.find(i => i.id === b.dataset.sp) || pick; const g = L.find(x => x.items.includes(pick)); P.spec = { n: g.n, mm: g.mm, r: pick.r, id: pick.id }; specBtn(); show(); };
        $('ppSlAt').onclick = e => { const b = e.target.closest('[data-at]'); if (!b) return; at = b.dataset.at; pop.querySelectorAll('[data-at]').forEach(x => x.classList.toggle('on', x === b)); show(); };
        show();
    }
    /* ================= 📐 종이 크기 한 창 (도련 11-19 : 떡메 창처럼 · 칸 고르기 + 직접 정하기 mm + 이 크기로)
       🏷️ 씰 시트 · 📄 모조지 · 🧩 조각 판 = mm 칸 + 직접 정하기 · 📃 속지 = 다이어리 규격 칸만 (끼울 다이어리와 같은 규격이어야 해서 직접 정하기 없음) · 🧻 떡메 · 🎀 테이프 = sizePop ================= */
    const SEAL_PXMM = 1000 / 148, PAPER_PXMM = 644 / 148 / PAPER_K, PIECE_PXMM = 644 / 148 / .5;   // 종이 1mm = 몇 px (페이지 644px = 148mm · 모조지 PAPER_K · 조각 PIECE_K = .5 · 씰 = 세로를 늘 1000px)
    const PP_SZ = {
        seal: { nm: '씰 시트', px: SEAL_PXMM, lim: [40, 200], L: [[105, 148, '세로 · A6'], [148, 105, '가로 · A6'], [120, 120, '정사각'], [74, 105, '작은 세로 · A7'], [100, 100, '작은 정사각'], [128, 182, '큰 세로 · B6']] },
        paper: { nm: '모조지', px: PAPER_PXMM, lim: [30, 150], L: [[83, 110, '세로'], [83, 83, '정사각'], [83, 138, '길쭉'], [110, 83, '가로'], [60, 60, '작은 정사각'], [105, 148, '큰 세로 · A6']] },
        piece: { nm: '조각 판', px: PIECE_PXMM, lim: [30, 150], L: [[92, 92, '보통 정사각'], [60, 60, '작은 정사각'], [120, 120, '큰 정사각'], [120, 80, '가로'], [80, 120, '세로'], [150, 100, '넓은']] }
    };
    function paperMm() {                                                      // 지금 종이 [가로, 세로] mm
        if (P.kind === 'seal') return [Math.round(sealPh() * P.W / P.H), sealPh()];
        const c = PP_SZ[P.kind]; if (c) return [Math.round(P.W / c.px), Math.round(P.H / c.px)];
        const m = P.spec && String(P.spec.mm || '').split(/[×x*]/).map(Number); return m && m[0] > 0 ? m : [0, 0];
    }
    function paperPop() {
        let pop = $('ppSizePop'); if (pop) { pop.remove(); return; }
        commitFloat(); penEnd();
        const LF = P.kind === 'leaf', C = PP_SZ[P.kind], now = paperMm();
        const L = LF ? specList() : C.L; if (LF && !L.length) { say('📐 고를 수 있는 다이어리 규격이 아직 없어요'); return; }
        pop = document.createElement('div'); pop.id = 'ppSizePop'; pop.className = 'pp-pop pp-sizepop';
        const card = LF ? (g, i) => { const m = String(g.mm).split(/[×x*]/).map(Number); return `<button type="button" data-i="${i}" data-w="${m[0]}" data-h="${m[1]}"><i style="aspect-ratio:${m[0] * (P.two ? 2 : 1)} / ${m[1]}"></i><b>${esc(g.n)}</b><small>${esc(g.mm)}mm${P.two ? ' · 펼침면' : ''}</small></button>`; }
            : (v, i) => `<button type="button" data-i="${i}" data-w="${v[0]}" data-h="${v[1]}"><i style="aspect-ratio:${v[0]} / ${v[1]}"></i><b>${v[0]} × ${v[1]}</b><small>${v[2]}</small></button>`;
        pop.innerHTML = `<div class="pp-pop-h"><b>📐 ${LF ? '속지 규격' : C.nm + ' 크기'}</b><button type="button" class="win-x" aria-label="닫기">✕</button></div>
            <div class="pp-sz-b"><div class="pp-sz-l">${L.map(card).join('')}</div>
            ${LF ? `<div class="pp-sz-c"><small>📃 속지는 <b>다이어리 규격</b>으로만 만들어요 · 같은 규격 다이어리에 끼워요${P.two ? ' · 📖 양쪽 디자인 = 펼침면' : ''}</small></div>`
                : `<div class="pp-sz-c"><b>직접 정하기</b><label>가로 <input type="number" id="ppSzW" min="${C.lim[0]}" max="${C.lim[1]}" value="${now[0]}"> mm</label><label>세로 <input type="number" id="ppSzH" min="${C.lim[0]}" max="${C.lim[1]}" value="${now[1]}"> mm</label><small>${C.lim[0]} ~ ${C.lim[1]}mm</small></div>`}
            <button type="button" class="pp-sp-go" id="ppSzGo">📐 이 ${LF ? '규격' : '크기'}로</button></div>`;
        document.body.appendChild(pop); pop.querySelector('.win-x').onclick = () => pop.remove();
        let pick = LF ? Math.max(0, L.findIndex(g => P.spec && g.n === P.spec.n && g.mm === P.spec.mm)) : -1;
        const wh = () => LF ? [+pop.querySelector(`[data-i="${pick}"]`).dataset.w, +pop.querySelector(`[data-i="${pick}"]`).dataset.h] : [+$('ppSzW').value, +$('ppSzH').value];
        const mark = () => { const [w, h] = wh(); pop.querySelectorAll('[data-i]').forEach(b => b.classList.toggle('on', LF ? +b.dataset.i === pick : Math.abs(+b.dataset.w - w) <= 1 && Math.abs(+b.dataset.h - h) <= 1)); };
        pop.querySelector('.pp-sz-l').onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; if (LF) pick = +b.dataset.i; else { $('ppSzW').value = b.dataset.w; $('ppSzH').value = b.dataset.h; } mark(); };
        if (!LF) pop.querySelector('.pp-sz-c').oninput = mark; mark();
        $('ppSzGo').onclick = async () => {
            let W2, H2, spec = null, what;
            if (LF) {
                const g = L[pick], cur = curId(), it = g.items.find(i => i.id === cur) || g.items[0];
                spec = { n: g.n, mm: g.mm, r: it.r, id: it.id }; W2 = P.W; H2 = Math.round(P.W * leafR(it.r)); what = `${g.n} (${g.mm}mm)`;
                if (H2 === P.H) { P.spec = spec; specBtn(); pop.remove(); say(`📐 ${g.n} 규격이에요`); return; }
            } else {
                const cl = v => Math.max(C.lim[0], Math.min(C.lim[1], Math.round(+v || 0))), w = cl($('ppSzW').value), h = cl($('ppSzH').value);
                if (w === now[0] && h === now[1]) { pop.remove(); return; }
                const k = P.kind === 'seal' ? Math.min(1000 / h, 1400 / w) : C.px;   // 🏷️ 씰 = 1000px 쯤 (선명함 그대로 · 실제 세로 mm = shm · 길쭉해도 1400px 까지)
                W2 = Math.round(w * k); H2 = Math.round(h * k); what = `${w} × ${h}mm`;
                if (P.kind === 'seal') { P.shm = h; P.sz = null; }
            }
            const has = P.dirty || P.layers.some(l => l.type === 'photo');
            if (has && window.showAsk && !(await showAsk(`📐 ${LF ? '속지' : C.nm}를 <b>${esc(what)}</b>${LF ? ' 규격' : ''}으로 바꿀까요?<br><span style="font-size:12px;color:#777;">그린 것은 왼쪽 위 기준 그대로 남아요 · ${W2 < P.W || H2 < P.H ? '작아지는 쪽은 <b>잘려요</b>' : '늘어난 곳은 빈 종이예요'}<br>되돌리기 기록은 비워져요</span>`, '바꾸기', '그대로'))) { if (P.kind === 'seal') P.shm = now[1]; return; }
            resizePaper(W2, H2, spec); pop.remove(); say(`📐 ${what} ${LF ? '속지' : C.nm}예요`, 1800);
        };
    }
    /* ✅ 완료 : 종이를 뺀 그림에서 떨어져 있는 덩어리마다 스티커 한 장 (하얀 칼선 · 자리 그대로) */
    const SEAL_R = 14, SEAL_GAP = 6;                                           // 칼선 두께 · 이만큼 가까우면 한 장 (그림 px)
    function sealCut(c, bare) {                                                      // 그림 → 둘레를 하얗게 넓힌 스티커 (그림 크기 그대로)
        const pad = SEAL_R + 2, t = mkCv(c.width + pad * 2, c.height + pad * 2); t.getContext('2d').drawImage(c, pad, pad); if (bare) return { c: t, pad };   // 🪞 필터를 입힌 스티커 = 하얀 테두리 없이 (도련 12-22)
        const sil = mkCv(t.width, t.height), sx = sil.getContext('2d'); sx.drawImage(t, 0, 0); sx.globalCompositeOperation = 'source-in'; sx.fillStyle = '#fff'; sx.fillRect(0, 0, t.width, t.height);
        const o = mkCv(t.width, t.height), x = o.getContext('2d');
        for (let a = 0; a < 32; a++) { const g = a / 32 * Math.PI * 2; for (const r of [SEAL_R, SEAL_R * .6]) x.drawImage(sil, Math.cos(g) * r, Math.sin(g) * r); }
        x.drawImage(sil, 0, 0); x.drawImage(t, 0, 0);
        return { c: o, pad };
    }
    const PG_PX = 644;                                                         // 스티커 그림 148mm = 644px (js/stickerpeel.js PEL_SHEET_H · js/skins.js STK_MM)
    const PIECE_PX = 800, PIECE_K = .5;                                        // 🧩 조각 판 800px = 페이지 400px (선명하게 두 배로 그려요)
    function artRaw(noEnv) {                                                        // 종이 · 칼선을 뺀 그림 (클리핑 그대로)
        const art = mkCv(P.W, P.H), ax = art.getContext('2d'); let base = null;
        P.layers.forEach(L => { if (L.type === 'paper' || !L.vis) return; if (noEnv && envOn(L)) return; let img = envFull(L); if (L.clip && base) img = mkCv(P.W, P.H), img.getContext('2d').drawImage(clipTo(envFull(L), base, null), 0, 0); else if (!L.clip) base = img; ax.save(); ax.globalAlpha = L.op; ax.globalCompositeOperation = L.blend || 'source-over'; ax.drawImage(img, 0, 0); ax.restore(); });
        return art;
    }
    function cutMake(art) {                                                    // ✂️ 자동 칼선 = 그림 둘레를 두껍게 (스티커 하얀 테두리)
        const w = P.cut.w, sil = mkCv(P.W, P.H), sx = sil.getContext('2d'); sx.drawImage(art, 0, 0); sx.globalCompositeOperation = 'source-in'; sx.fillStyle = P.cut.c || '#ffffff'; sx.fillRect(0, 0, P.W, P.H);
        const o = mkCv(P.W, P.H), ox = o.getContext('2d'); for (const f of [1, .66, .33]) { const n = Math.max(12, Math.round(w * f)); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; ox.drawImage(sil, Math.cos(a) * w * f, Math.sin(a) * w * f); } } ox.drawImage(sil, 0, 0);
        if (P.cut.sh) { const g = mkCv(P.W, P.H), gx = g.getContext('2d'); gx.shadowColor = 'rgba(61,53,82,.35)'; gx.shadowBlur = 10; gx.shadowOffsetY = 5; gx.drawImage(o, 0, 0); return g; }
        return o;
    }
    let cutT = 0; function cutSoon() { clearTimeout(cutT); if (!P.cut || !P.cut.on) { if (P.cutImg) { P.cutImg = null; render(); } return; } cutT = setTimeout(() => { if (!P.on || !P.cut.on) return; P.cutImg = cutMake(artRaw(true)); render(); }, 220); }
    function artCv() {                                                         // 종이를 뺀 그림 (투명 바탕 · ✂️ 칼선 켜면 그림 밑에)
        const raw = artRaw(); if (!(P.cut && P.cut.on)) return raw;
        const art = mkCv(P.W, P.H), ax = art.getContext('2d'); ax.drawImage(cutMake(P.layers.some(l => l.vis && envOn(l)) ? artRaw(true) : raw), 0, 0); ax.drawImage(raw, 0, 0); return art;   // 🪞 필터를 입힌 그림 = 칼선 없이 (도련 12-22)
    }
    function cvUrl(c, k) {                                                     // k 배로 줄여 굽기 (🗜 js/imgsmall.js 그림 굽기 엔진 · ✅ 완료 때 cvBest 로 한 번 더)
        const s = k !== 1 ? mkCv(Math.max(1, Math.round(c.width * k)), Math.max(1, Math.round(c.height * k))) : c;
        if (s !== c) s.getContext('2d').drawImage(c, 0, 0, s.width, s.height);
        return { u: window.imgBake ? imgBake(s) : s.toDataURL('image/png'), wh: [s.width, s.height], cv: s };
    }
    /* 🗜 ✅ 완료 = 같은 잣대로 가장 작게 (도련 11-17 · 원본 모습 그대로 · 용량은 가장 작게 · js/imgsmall.js imgBakeBest) */
    const cvBest = async c => window.imgBakeBest ? (await imgBakeBest(c)).url : c.toDataURL('image/png');
    async function cvBestAll(L) { for (const o of L) { if (o && o.cv instanceof HTMLCanvasElement) o.u = await cvBest(o.cv); if (o) delete o.cv; } return L; }
    function pieceOne() {                                                      // 🧩 판의 그림 전체 = 조각 하나 (하얀 칼선 · 페이지 크기로)
        const art = artCv(), d = art.getContext('2d').getImageData(0, 0, P.W, P.H).data;
        let x0 = P.W, y0 = P.H, x1 = -1, y1 = -1;
        for (let y = 0; y < P.H; y++) for (let x = 0; x < P.W; x++) if (d[(y * P.W + x) * 4 + 3] > 16) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
        if (x1 < 0) return null;
        const c = mkCv(x1 - x0 + 1, y1 - y0 + 1); c.getContext('2d').drawImage(art, -x0, -y0);
        const pad = SEAL_R + 2; return Object.assign(cvUrl(sealCut(c, P.layers.some(l => l.vis && envOn(l))).c, PIECE_K), { vb: [x0 - pad, y0 - pad, x1 - x0 + 1 + pad * 2, y1 - y0 + 1 + pad * 2] });
    }
    /* 🎬 조각도 움직이는 동안 닿는 곳까지 (도련 12-21 · 씰은 재고 있었는데 조각만 가운데 장면으로 칸을 정해서 밖으로 나가면 잘렸어요) : 칸 (vb) · 크기 (wh) · 그림 (cv) 을 같이 넓혀요 */
    async function pieceGrow(one) {
        const pad = SEAL_R + 2, v = one.vb; let a = [v[0] + pad, v[1] + pad, v[0] + v[2] - pad, v[1] + v[3] - pad], up = false;
        for (const l of P.layers) { if (!l.vis) continue; const m = envOn(l) ? await moRect(l) : shpAnimL(l) ? shpMoRect(l) : null; if (!m) continue; const b = [Math.min(a[0], m[0]), Math.min(a[1], m[1]), Math.max(a[2], m[2]), Math.max(a[3], m[3])].map((q, i) => i < 2 ? Math.floor(q) : Math.ceil(q)); if (b.some((q, i) => Math.abs(q - a[i]) > .5)) { a = b; up = true; } }
        if (!up) return; const n = [a[0] - pad, a[1] - pad, a[2] - a[0] + pad * 2, a[3] - a[1] + pad * 2], k = one.cv.width / v[2], c = mkCv(Math.max(1, Math.round(n[2] * k)), Math.max(1, Math.round(n[3] * k)));
        c.getContext('2d').drawImage(one.cv, (v[0] - n[0]) * k, (v[1] - n[1]) * k); one.vb = n; one.cv = c; one.wh = [c.width, c.height];
    }
    async function pieceBest(one) {                                            // 🧩 조각 하나 = 그림 · svg 중 가볍게 (그리던 판이 있을 때만)
        await pieceGrow(one).catch(e => console.warn('🎬 조각 칸', e));
        const img = await cvBest(one.cv); let b = null; try { b = await artSvg({ vb: one.vb, out: one.wh, seal: true }); } catch (e) { console.warn('✨ 조각 svg', e); }
        return pickBest(img, b, await fxSvg(one.vb, one.wh), gsSvg(one.vb, one.wh, true));
    }
    function pcPaint() {
        const box = $('ppPcs'), n = $('ppPcN'); if (!box) return;
        box.innerHTML = P.pcs.map((o, i) => `<button type="button" class="ipd-pc" data-i="${i}" title="빼기"><img src="${o.u}" alt=""><b>✕</b></button>`).join('') || '<span class="shm-hint">아직 없어요 · 그리고 ➕ 담기</span>';
        if (n) n.textContent = `${P.pcs.length} / 4`;
    }
    async function pcAdd() {
        commitFloat(); penEnd();
        if (P.pcs.length >= 4) { if (window.showMsg) showMsg('🧩 조각은 4개까지 담을 수 있어요.<br><span style="font-size:12px;color:#777;">✅ 완성을 눌러 도안으로 저장해요.</span>'); return; }
        const one = pieceOne(); if (!one) { say('🧩 먼저 조각을 그려 주세요'); return; }
        const u = await pieceBest(one); P.pcs.push(Object.assign({}, one, { u, cv: undefined, vb: undefined }));   // 🗜 담을 때 가장 작게 (그림 · svg 중 · 그림 판은 임시보관(IndexedDB)에 못 넣어서 글로만)
        delete P.pcs[P.pcs.length - 1].cv;
        P.layers = P.layers.filter(l => l.type === 'paper'); P.flds = []; P.gsel = null; P.cur = P.layers[0]; P.hist = []; P.redo = [];   // 담은 조각은 판에서 비워요 (↶ 로 되살리면 두 번 담겨요)
        P.dirty = true; renderAll(); paintLayers(); paintProps(); pcPaint();
        say(`🧩 ${P.pcs.length}번째 조각을 담았어요 · 새 조각을 그려요`, 2000);
        try { await saveDraft(true, true); } catch (e) {}
    }
    function alphaBox(c, th = 16) {                                                    // 그림이 있는 곳 [x0, y0, x1, y1] (없으면 null)
        if (!c) return null; const W = c.width, H = c.height, d = c.getContext('2d').getImageData(0, 0, W, H).data; let x0 = W, y0 = H, x1 = -1, y1 = -1;
        for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (d[(y * W + x) * 4 + 3] > th) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
        return x1 < 0 ? null : [x0, y0, Math.min(W, x1 + 2), Math.min(H, y1 + 2)];
    }
    function sealOut(rects, bare) {                                                 // rects = CSS · SVG 레이어 자리 (한 레이어 = 한 장 · 움직이는 범위까지 · 1324)
        const art = artCv(), ax = art.getContext('2d');
        const W = P.W, H = P.H, A = ax.getImageData(0, 0, W, H), d = A.data, S = 2, gw = Math.ceil(W / S), gh = Math.ceil(H / S);
        const on = new Uint8Array(gw * gh);
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 16) on[(y / S | 0) * gw + (x / S | 0)] = 1;
        (rects || []).forEach(r => { for (let y = Math.max(0, r[1] / S | 0); y < Math.min(gh, Math.ceil(r[3] / S)); y++) for (let x = Math.max(0, r[0] / S | 0); x < Math.min(gw, Math.ceil(r[2] / S)); x++) on[y * gw + x] = 1; });
        const g = Math.ceil(SEAL_GAP / S), dil = new Uint8Array(gw * gh);                // 가까운 그림은 한 장 (조금 넓혀서 이어 보기)
        for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) if (on[y * gw + x]) for (let j = -g; j <= g; j++) for (let i = -g; i <= g; i++) { const xx = x + i, yy = y + j; if (xx >= 0 && yy >= 0 && xx < gw && yy < gh) dil[yy * gw + xx] = 1; }
        const lab = new Int32Array(gw * gh), boxes = []; let n = 0;
        for (let st = 0; st < gw * gh; st++) {
            if (!dil[st] || lab[st]) continue; n++; const q = [st]; lab[st] = n; let x0 = gw, y0 = gh, x1 = -1, y1 = -1, ink = 0;
            while (q.length) { const p = q.pop(), x = p % gw, y = p / gw | 0; if (on[p]) { ink++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
                for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const xx = x + i, yy = y + j; if (xx < 0 || yy < 0 || xx >= gw || yy >= gh) continue; const k = yy * gw + xx; if (dil[k] && !lab[k]) { lab[k] = n; q.push(k); } } }
            if (ink > 2 && x1 >= 0) boxes.push({ n, x0: x0 * S, y0: y0 * S, x1: Math.min(W, (x1 + 1) * S), y1: Math.min(H, (y1 + 1) * S) });
        }
        return boxes.slice(0, 40).map(b => {                                    // 시트 한 장 = 40장까지
            const w = b.x1 - b.x0, h = b.y1 - b.y0, c = mkCv(w, h), cx = c.getContext('2d'), I = cx.createImageData(w, h);
            for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = b.x0 + x, Y = b.y0 + y; if (lab[(Y / S | 0) * gw + (X / S | 0)] !== b.n) continue; const si = (Y * W + X) * 4, di = (y * w + x) * 4; I.data[di] = d[si]; I.data[di + 1] = d[si + 1]; I.data[di + 2] = d[si + 2]; I.data[di + 3] = d[si + 3]; }
            cx.putImageData(I, 0, 0);
            const { c: o, pad } = sealCut(c, (bare || []).some(q => q[0] < b.x1 && q[2] > b.x0 && q[1] < b.y1 && q[3] > b.y0)), { u, wh, cv } = cvUrl(o, PG_PX * sealPh() / 148 / H);   // 📐 시트 세로 sealPh() mm (그림 1mm ≈ 4.35px 그대로)   // 시트 세로 = 페이지 644px → 떼어 붙여도 시트에서 본 크기 그대로
            return { u, wh, cv, b: [(b.x0 - pad) / W, (b.y0 - pad) / H, (w + pad * 2) / W, (h + pad * 2) / H] };   // cv = ✅ 완료 때 cvBestAll 이 가장 작게 다시 구워요 (도련 11-30 : 빠져 있어서 조각이 바로 굽기로 저장됐어요)
        });
    }
    async function pageBest(c) {                                              // 📃 한 장 전체 (종이까지) = 그림 · svg 중 가볍게
        const img = await cvBest(c); let b = null; try { b = await artSvg({ paper: true, vb: [0, 0, P.W, P.H], out: [P.W, P.H] }); } catch (e) { console.warn('✨ 한 장 svg', e); }
        return pickBest(img, b);
    }
    async function sealSave() {
        const anim = [], keep = [];   // 🎬 첫 장면이 비어도 자리는 찾게 (움직임을 뺀 모습으로 · 1324)
        const rects = [];                                                     // 🧩 CSS · SVG 레이어 = 그 레이어 그림 전체가 한 장 (글자 · 도장 조각이 나뉘지 않게) + 🎬 움직이는 동안 닿는 곳까지
        const bare = []; for (const l of P.layers) if (l.vis && envOn(l)) { const m = await moRect(l); if (m) { rects.push(m); bare.push(m); } } else if (shpAnimL(l)) { const m = shpMoRect(l); if (m) rects.push(m); }   // 🪞 필터 = 반사 · 그림자까지 한 장 · 테두리 없이
        let so; try { so = sealOut(rects, bare); } finally { anim.forEach((l, i) => { l.cache = keep[i]; }); }
        const L = await cvBestAll(so); if (!L.length) { if (window.showMsg) showMsg('시트에 그린 그림이 없어요.'); return false; }
        const W0 = P.W, H0 = P.H, bx = L.map(o => [o.b[0] * W0, o.b[1] * H0, o.b[2] * W0, o.b[3] * H0]);   // ✨ 다른 스티커와 안 겹치는 것만 svg 후보 (겹치면 그림 그대로)
        for (let i = 0; i < L.length; i++) { const a = bx[i]; if (bx.some((q, j) => j !== i && q[0] < a[0] + a[2] && a[0] < q[0] + q[2] && q[1] < a[1] + a[3] && a[1] < q[1] + q[3])) { (P.lastPick = P.lastPick || []).push({ fmt: 'img', why: 'overlap' }); continue; }
            let b = null; try { b = await artSvg({ vb: a, out: L[i].wh, seal: true }); } catch (e) { console.warn('✨ 씰 svg', e); } L[i].u = await pickBest(L[i].u, b, await fxSvg(a, L[i].wh), gsSvg(a, L[i].wh, true)); }
        const W = P.W, H = P.H, sbc = mkCv(Math.round(644 * W / H), 644), sx = sbc.getContext('2d'); sx.fillStyle = '#ffffff'; sx.fillRect(0, 0, sbc.width, sbc.height);
        let sb = ''; try { sb = sbc.toDataURL('image/webp', .85); } catch (e) {} if (!/^data:image\/webp/.test(sb)) sb = sbc.toDataURL('image/png');
        const tc = mkCv(Math.round(240 * W / H), 240), t = tc.getContext('2d'); t.fillStyle = '#ffffff'; t.fillRect(0, 0, tc.width, tc.height);
        const ims = await Promise.all(L.map(o => loadImgOk(o.u)));   // 🖼 js/util.js
        ims.forEach((im, i) => { if (im) { const b = L[i].b; t.drawImage(im, b[0] * tc.width, b[1] * tc.height, b[2] * tc.width, b[3] * tc.height); } });
        let th = ''; try { th = tc.toDataURL('image/webp', .8); } catch (e) {} if (!/^data:image\/webp/.test(th)) th = tc.toDataURL('image/png');
        const sealT = { k: 'seal', from: 'mine', nm: '내가 그린 씰', baked: true, imgs: L.map(o => o.u), wh: L.map(o => o.wh), L: Object.assign({ r: W / H, b: L.map(o => o.b) }, sealPh() !== 148 ? { hm: sealPh() } : {}), x: { sb } };
        if (P.gate && !(await P.gate(sealT))) return -1;   // 👀 시트 미리보기 → 더 고치기 = 저장 안 해요
        await ownAdd(sealT, { th });
        return L.length;
    }
    /* ================= ✨ 저장 = 그림 · svg 중 가장 가볍게 (도련 11-19 · 아이패드 시험 결과대로)
       사용자는 ✅ 완료만 · 앱이 두 가지를 다 만들어 보고 작은 쪽으로 (움직임이 있으면 svg · 무거운 svg 필터만 있으면 그림)
       svg = 곡선 · svg 블록은 그대로 · 그림 · 사진 · css 상자는 96색 그림으로 구워 넣고 움직임은 svg 쪽 (css 상자를 svg 안에 그대로 넣으면 아이패드에서 잘려요)
       간단한 css 상자 (바탕색 · 직선 그라데이션 · 둥근 모서리 · 실선 · 점선 테두리 · 그림자 · 투명도) = svg 네모로 바꿔요 (더 작아요) ================= */
    const n1 = v => Math.round((+v || 0) * 10) / 10;
    function cropCv(c) {                                                       // 투명한 둘레 잘라내기 → { c, x, y } (빈 그림 = null)
        const W = c.width, H = c.height, d = c.getContext('2d').getImageData(0, 0, W, H).data; let x0 = W, y0 = H, x1 = -1, y1 = -1;
        for (let y = 0; y < H; y++) { const o = y * W * 4; for (let x = 0; x < W; x++) if (d[o + x * 4 + 3]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
        if (x1 < 0) return null; const o = mkCv(x1 - x0 + 1, y1 - y0 + 1); o.getContext('2d').drawImage(c, -x0, -y0); return { c: o, x: x0, y: y0 };
    }
    async function cvImg(c) { const r = cropCv(c); if (!r) return ''; return `<image x="${r.x}" y="${r.y}" width="${r.c.width}" height="${r.c.height}" href="${await cvBest(r.c)}"/>`; }
    /* ---- 🧩 css 블록 상자 → svg ---- */
    /* ---- 레이어 하나 → svg ---- */
    /* 🎞 그림 띠 (도련 12-19 '모션 15장') : 한 줄 16000px 까지 · 조금 (25% 까지) 줄여서 한 줄에 들어가면 한 줄 (아이패드에서 확인한 방식) · 아니면 여러 줄 · 전체 STRIP_PX 까지 (아이패드 사파리 캔버스 한도 안쪽)
         한 줄 = translateX + steps · 여러 줄 = 장면마다 자리 (step-end) */
    const STRIP_PX = 6400000;
    function stripGrid(n, w, h) { const cols = Math.max(1, Math.min(n, Math.floor(16000 / Math.max(1, w)))); return { cols, rows: Math.ceil(n / cols) }; }
    function stripAnim(K, id, n, cols, w, h, dur) {
        const t = n1(dur * 1000) / 1000;
        if (cols >= n) { K.push(`@keyframes ${id}{to{transform:translateX(${-n * w}px)}}`); return `animation:${id} ${t}s steps(${n}) infinite`; }
        const at = i => `transform:translate(${-(i % cols) * w}px,${-Math.floor(i / cols) * h}px)`; let s = '';
        for (let i = 0; i < n; i++) s += `${+(100 * i / n).toFixed(4)}%{${at(i)}}`;
        K.push(`@keyframes ${id}{${s}100%{${at(n - 1)}}}`); return `animation:${id} ${t}s step-end infinite`;
    }
    async function moBake(L) {                                                 // 🎬 도안완료 = 움직임 굽기 : 초당 15장 (ANIM_FPS · 모션 칸과 같게 · 모션 길이는 2초까지라 30장까지 · 도련 12-19) · webp 띠 (길면 여러 줄 · stripGrid) · 🔍 움직이는 동안 닿는 곳만 잘라서 굽기 (상자가 종이 전체라 · 12-16) · 한 칸 320px 까지 · 🪞 필터를 입힌 레이어도 이 길 (물결 = 2초 · 멈춘 필터 = 한 장)
        const E = envOn(L); if (!E) return null;
        const dur = envSec(L), mv = EnvFx.anim(L.env), M = Math.max(P.W, P.H), k = 512 / M, key = 'img' + cvSig(layerImg(L)) + '|' + P.W + 'x' + P.H + JSON.stringify(L.env); let n = mv ? envSec(L) * ANIM_FPS : 1;
        if (L._bk && L._bk.key === key) return L._bk;
        const draw = envFrames(L, k);   // t = 0 ~ 1
        const lo = 192; let wb = null;                                          // 1) 작게 그려서 닿는 곳 찾기 (모션 세상 512 = 종이 긴 쪽)
        for (let i = 0; i < n; i++) { const b = alphaBox(draw(i / n, lo, 512, 256, 256), 2); if (b) wb = wb ? [Math.min(wb[0], b[0]), Math.min(wb[1], b[1]), Math.max(wb[2], b[2]), Math.max(wb[3], b[3])] : b; }
        if (!wb) return null; { const hw = P.W * k * lo / 1024, hh = P.H * k * lo / 1024; wb = [Math.max(wb[0], lo / 2 - hw), Math.max(wb[1], lo / 2 - hh), Math.min(wb[2], lo / 2 + hw), Math.min(wb[3], lo / 2 + hh)]; if (wb[2] <= wb[0] || wb[3] <= wb[1]) return null; }   // 🪞 종이 밖으로 번진 것은 빼요
        const q = 512 / lo, cx = (wb[0] + wb[2]) / 2 * q, cy = (wb[1] + wb[3]) / 2 * q, ws = Math.min(1024, Math.max(wb[2] - wb[0], wb[3] - wb[1]) * q + 20), cs = ws / k;   // + 20 = 작게 잰 만큼 (한 칸 2.7 × 두 칸씩) 넉넉히 (예전 8 = 끝이 잘리고 옆 칸이 비쳤어요 · 12-21)   // 칸 = 닿는 곳을 감싼 정사각 (모션 세상 ws 칸 · 종이 cs px)
        const fs0 = Math.max(48, Math.min(Math.round(cs), n === 1 ? 1000 : 320, Math.floor(Math.sqrt(STRIP_PX / n)))), fs1 = Math.floor(16000 / n), fs = fs1 >= fs0 * .75 ? Math.max(Math.min(48, fs0), Math.min(fs0, fs1)) : fs0, G = stripGrid(n, fs, fs), st = mkCv(fs * G.cols, fs * G.rows), sx = st.getContext('2d'); let box = null;
        for (let i = 0; i < n; i++) { const c = draw(i / n, fs, ws, cx, cy); sx.drawImage(c, (i % G.cols) * fs, Math.floor(i / G.cols) * fs); const b = alphaBox(c, 2); if (b) box = box ? [Math.min(box[0], b[0]), Math.min(box[1], b[1]), Math.max(box[2], b[2]), Math.max(box[3], b[3])] : b; }
        if (!box) return null;
        return (L._bk = { key, cv: st, u: '', n, fs, cols: G.cols, rows: G.rows, dur, box, rect: [P.W / 2 + (cx - 256) / k - cs / 2, P.H / 2 + (cy - 256) / k - cs / 2, cs] });   // rect = 칸이 놓일 종이 자리 [x, y, 한 변]
    }
    /* 🗜 장면 띠 굽기 = 완료의 다른 그림과 같은 잣대 (cvBest · 도련 12-21 '여러 방법으로 구워 보고 작은 걸로 · 모션 든 모조지 · 속지 · 떡메 · 마테만 빠졌어') : 예전 = 브라우저 WebP · 아이패드는 PNG 가 됐어요
         쓸 때 한 번만 구워요 (B.u) · 🏷️ 테두리 있는 스티커 = 띠를 그대로 (B.cv) 테두리와 합친 뒤 한 번만 구워요 (edgeArt) */
    const moUrl = async B => B.u || (B.u = await cvMo(B.cv));
    /* 🗜 장면 띠 = 용량 줄이기 (도련 12-21 아이패드에서 네 가지를 섞어 보고 '모두 괜찮아요' → 가장 작은 것) : 품질 55 WebP 와 96색 무손실 가운데 작은 것 · 🏷️ 씰 · 🧩 조각 = 한 칸도 360 → 270px (edgeArt)
         엔진 (js/imgsmall.js · 상품공방과 한 벌) 은 그대로 · 품질 값은 이 한 번 (기다림 없이) 만 바꿨다가 바로 되돌려요 = 다른 그림 굽기에 안 섞여요 */
    const MO_Q = .55, MO_EDGE = 270, MO_ONE = 400;
    async function cvMo(c) {
        if (!window.imgBakeInfo || !window.IMGS) return cvBest(c);
        await imgBakeBest(mkCv(2, 2));                                          // WebP 프로그램이 올 때까지
        const a = imgBakeInfo(c), k = [IMGS.LOSSY, IMGS.QUANT_MAX]; let b = a; try { IMGS.LOSSY = MO_Q; IMGS.QUANT_MAX = -1; b = imgBakeInfo(c); } finally { [IMGS.LOSSY, IMGS.QUANT_MAX] = k; }
        return b.url.length < a.url.length ? b.url : a.url;
    }
    function shpMoRect(L) { const f0 = P.envF, n = Math.max(1, ...L.shapes.filter(q => q.sh).map(q => ShapeKit.tsOf(q.sh) * ANIM_FPS)); let b = null; for (let i = 0; i < 12; i++) { P.envF = i / 12 * n; L.dirtyV = true; const q = alphaBox(layerImg(L)); if (q) b = b ? [Math.min(b[0], q[0]), Math.min(b[1], q[1]), Math.max(b[2], q[2]), Math.max(b[3], q[3])] : q; } P.envF = f0; L.dirtyV = true; return b; }   // ◆ 움직이는 모양 = 한 바퀴 동안 닿는 곳까지 (잘리지 않게)
    async function moRect(L) { const B = await moBake(L); if (!B) return null; const [x, y, s2] = B.rect, k = s2 / B.fs, m = 2; return [x + (B.box[0] - m) * k, y + (B.box[1] - m) * k, x + (B.box[2] + m) * k, y + (B.box[3] + m) * k]; }   // 🏷️ 씰 = 움직이는 동안 닿는 곳까지 한 장
    async function layerSvg(L, D, K) {
        if (envOn(L)) {                                                           // 🪄 필터 레이어 = 장면들을 한 줄 그림으로 · 상자 안에서 한 칸씩 넘겨요
            const B = await moBake(L); if (!B) return ''; const [x, y, s2] = B.rect, id = 'mo' + L.id;
            const cl = B.cols || B.n, rw = B.rows || 1; if (B.n > 1) D.anim = true;
            let u; if (D.moT) { u = `mo-strip:${D.moT.length}:`; D.moT.push(B); } else u = await moUrl(B);   // artSvg = 자리만 적고 정말 쓰일 때 구워요
            return `<svg x="${n1(x)}" y="${n1(y)}" width="${n1(s2)}" height="${n1(s2)}" viewBox="0 0 ${B.fs} ${B.fs}" overflow="hidden"><image x="0" y="0" width="${cl * B.fs}" height="${rw * B.fs}" href="${u}"${B.n > 1 ? ` style="${stripAnim(K, id, B.n, cl, B.fs, B.fs, B.dur)}"` : ''}/></svg>`;
        }
        return await cvImg(layerImg(L));                                        // 그림 · 사진 = 96색 그림
    }
    /* 🏷️ 움직이는 스티커 테두리 굽기 (도련 12-19 '모션 아이패드 시험' · 사파리는 움직이는 svg 안의 테두리 필터 (feMorphology) 를 장면마다 다시 계산해서 아주 느려요)
         쌓는 순서 = ① 안 움직이는 층 테두리 (그림 한 장 · CSS · SVG 로 움직이는 층은 첫 장면 모양) ② 움직이는 모션 층 테두리 (장면마다 구운 띠 · 같이 넘겨요) ③ 그림 그대로
         테두리가 그림보다 아래라 필터로 만든 모양 (겹친 곳까지 하나로 이어진 테두리) 과 같아요 · 두께 = 모양에서 떨어진 거리 (거리 재기 3-4 · 가장자리 부드럽게) · 다이컷 그림자도 같이 */
    function edgeOf(src, sx, sy, w, h, r, col, sh, k) {                        // src 의 (sx, sy, w, h) 칸 모양 → 테두리 (+그림자) 만 그린 캔버스 (k = 그림 px / 종이 px)
        const c = mkCv(w, h), g = c.getContext('2d'); g.drawImage(src, sx, sy, w, h, 0, 0, w, h);
        const im = g.getImageData(0, 0, w, h), a = im.data, N = w * h, d = new Float32Array(N), BIG = 1e9;
        for (let i = 0; i < N; i++) d[i] = a[i * 4 + 3] > 8 ? 0 : BIG;
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; let v = d[i]; if (!v) continue; if (x) v = Math.min(v, d[i - 1] + 1); if (y) { v = Math.min(v, d[i - w] + 1); if (x) v = Math.min(v, d[i - w - 1] + 1.4142); if (x < w - 1) v = Math.min(v, d[i - w + 1] + 1.4142); } d[i] = v; }
        for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) { const i = y * w + x; let v = d[i]; if (!v) continue; if (x < w - 1) v = Math.min(v, d[i + 1] + 1); if (y < h - 1) { v = Math.min(v, d[i + w] + 1); if (x < w - 1) v = Math.min(v, d[i + w + 1] + 1.4142); if (x) v = Math.min(v, d[i + w - 1] + 1.4142); } d[i] = v; }
        const rr = r * k, m = /^#?([0-9a-f]{6})$/i.exec(String(col || '#fff').replace(/^#?([0-9a-f])([0-9a-f])([0-9a-f])$/i, '#$1$1$2$2$3$3')), cr = m ? parseInt(m[1].slice(0, 2), 16) : 255, cg = m ? parseInt(m[1].slice(2, 4), 16) : 255, cb = m ? parseInt(m[1].slice(4, 6), 16) : 255;
        for (let i = 0; i < N; i++) { const al = Math.max(0, Math.min(1, rr + .5 - d[i])); a[i * 4] = cr; a[i * 4 + 1] = cg; a[i * 4 + 2] = cb; a[i * 4 + 3] = Math.round(al * 255); }
        g.putImageData(im, 0, 0); if (!sh) return c;
        const o2 = mkCv(w, h), g2 = o2.getContext('2d'); g2.shadowColor = 'rgba(61,53,82,.35)'; g2.shadowOffsetY = 5 * k; g2.shadowBlur = 10 * k; g2.drawImage(c, 0, 0); return o2;   // 🔲 다이컷 그림자 (필터 feDropShadow dy 5 · 흐림 5 와 같게)
    }
    const svgCv = async (inner, D, K, vb, W, H) => {                           // svg 글 조각 → 캔버스 (움직임 멈춘 첫 장면)
        const [vx, vy, vw, vh] = vb, sv = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="${vx} ${vy} ${vw} ${vh}"><style>${K.join('')}*{animation:none!important}</style>${D.defs.length ? `<defs>${D.defs.join('')}</defs>` : ''}${inner}</svg>`;
        const im = await tmoP(new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('edge svg')); i.src = svgData(sv); }), 8000);
        const c = mkCv(W, H); c.getContext('2d').drawImage(im, 0, 0, W, H); return c;
    };
    /* ✏️ 움직이는 층 테두리 = 그 층의 일부로 (도련 12-19 '앱이 그리는 흰 테두리를 구울 때 그림의 일부로 처리하면 되지 않아?') : 층 글을 한 벌 더 써서 흰색으로
         모양 · 글자 = 흰 칠 + 흰 선 (두께 = 테두리 × 2 + 원래 선 · 둥근 모서리) · 그림 (<image>) = 그 그림 모양 테두리 그림으로 (테두리만큼 넓혀서) · 움직임 (CSS · SVG) 은 그대로 = 테두리가 같이 움직여요 · 진하기도 같이
         색 · 선 · 필터를 바꾸는 움직임만 빼요 · 정의 (defs · style) 는 빼요 (원래 층 것을 같이 써요) */
    const BC_SHAPE = new Set(['path', 'rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon', 'text', 'tspan', 'textPath', 'use']), BC_SKIP = new Set(['defs', 'style', 'filter', 'clipPath', 'mask', 'pattern', 'marker', 'symbol', 'linearGradient', 'radialGradient', 'title', 'desc', 'metadata']);
    async function borderCopy(part, E) {
        const doc = new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">${part}</svg>`, 'image/svg+xml'), root = doc.documentElement;
        if (!root || root.querySelector('parsererror')) return '';
        const col = E.c || '#fff', jobs = [];
        const walk = (el, inNone) => {                                          // inNone = 위 묶음이 칠 없음 (선만 · 그대로 물려받아요)
            for (const c of [...el.children]) {
                const t = c.localName;
                if (BC_SKIP.has(t)) { c.remove(); continue; }
                if (/^(animate|set|animateColor)$/.test(t) && /^(fill|stroke|stroke-width|stroke-opacity|fill-opacity|filter|color)$/.test(c.getAttribute('attributeName') || '')) { c.remove(); continue; }   // 선 그리기 (stroke-dasharray · dashoffset) 움직임은 그대로 = 테두리도 같이 그려져요
                c.removeAttribute('filter'); c.removeAttribute('mask');
                const st0 = c.getAttribute('style') || '', f0 = (c.getAttribute('fill') || (/(?:^|;)\s*fill\s*:\s*([^;!]+)/.exec(st0) || [])[1] || '').trim(), none = f0 ? /^(none|transparent)$/i.test(f0) || /^#([0-9a-f]{3}0|[0-9a-f]{6}00)$/i.test(f0) || /rgba\([^)]*,\s*0(\.0*)?\s*\)/i.test(f0) || c.getAttribute('fill-opacity') === '0' : inNone;   // 칠 없음 = none · 투명 색 (#rrggbb00 …)
                if (BC_SHAPE.has(t)) {
                    const st = c.getAttribute('style') || '', fa = (c.getAttribute('fill') || (/fill\s*:\s*([^;]+)/.exec(st) || [])[1] || '').trim(), sa = (c.getAttribute('stroke') || (/stroke\s*:\s*([^;]+)/.exec(st) || [])[1] || '').trim();
                    const sw = sa && sa !== 'none' ? (parseFloat(c.getAttribute('stroke-width') || (/stroke-width\s*:\s*([\d.]+)/.exec(st) || [])[1] || '1') || 1) : (none ? 1 : 0), noFill = none;
                    c.setAttribute('style', `${st}${st && !/;\s*$/.test(st) ? ';' : ''}fill:${noFill ? 'none' : col}!important;stroke:${col}!important;stroke-width:${n1(sw + E.r * 2)}px!important;stroke-linejoin:round!important;stroke-linecap:round!important;${noFill ? '' : 'stroke-dasharray:none!important;'}fill-opacity:1!important;stroke-opacity:1!important;filter:none!important`);
                    ['fill', 'stroke', 'stroke-width', 'fill-opacity', 'stroke-opacity'].concat(noFill ? [] : ['stroke-dasharray']).forEach(a => c.removeAttribute(a));
                } else if (t === 'image') jobs.push(c);
                walk(c, none);
            }
        };
        walk(root, false);
        for (const im of jobs) {                                               // 🖼 그림 = 그 모양 테두리 그림 (테두리만큼 넓혀서 · 같은 자리)
            const href = im.getAttribute('href') || im.getAttributeNS('http://www.w3.org/1999/xlink', 'href') || ''; if (!href) { im.remove(); continue; }
            try {
                const g = await tmoP(new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('bc img')); i.src = href; }), 8000);
                const w = parseFloat(im.getAttribute('width')) || g.naturalWidth, h = parseFloat(im.getAttribute('height')) || g.naturalHeight, x = parseFloat(im.getAttribute('x')) || 0, y = parseFloat(im.getAttribute('y')) || 0;
                const su = g.naturalWidth / Math.max(1e-6, w), pp = Math.ceil(E.r * su) + 1, W = g.naturalWidth + pp * 2, H = g.naturalHeight + pp * 2, cv = mkCv(W, H); cv.getContext('2d').drawImage(g, pp, pp);
                const pu = pp / su; im.setAttribute('href', await cvBest(edgeOf(cv, 0, 0, W, H, E.r, col, false, su))); im.removeAttributeNS('http://www.w3.org/1999/xlink', 'href');
                im.setAttribute('x', n1(x - pu)); im.setAttribute('y', n1(y - pu)); im.setAttribute('width', n1(w + pu * 2)); im.setAttribute('height', n1(h + pu * 2));
            } catch (e) { im.remove(); }
        }
        const xs = new XMLSerializer(); return [...root.childNodes].map(n => xs.serializeToString(n)).join('').replace(/ xmlns(:xlink)?="[^"]*"/g, '');
    }
    async function edgeArt(parts, MOV, LIVE, D, K, vb, E) {                     // → 그림 svg 글 전체 (테두리 포함 · 필터 없음) · 못 하면 null (그대로 필터)
        const [vx, vy, vw, vh] = vb, mv = new Map(MOV.map(m => [m.i, m])), lv = new Set(LIVE);
        const liveB = (await Promise.all(LIVE.map(i => D.moE && D.moE[i] != null ? D.moE[i] : borderCopy(parts[i], E).catch(() => '')))).join('');   // ✏️ 움직이는 CSS · SVG 층 테두리 = 그 층의 일부로 (같이 움직여요 · 맨 아래에 모아서)
        if (!MOV.length) {                                                      // 🌀 CSS · SVG 움직임만 = 안 움직이는 층 테두리 한 장 + 움직이는 층 테두리 (같이 움직여요) → 그 위에 그림 그대로
            const still = parts.filter((p, i) => !lv.has(i)); let base = '';
            if (still.length) { const sc = Math.min(2, 2048 / Math.max(vw, vh, 1)), W = Math.max(1, Math.round(vw * sc)), H = Math.max(1, Math.round(vh * sc)), c = await svgCv(still.join(''), D, K, vb, W, H); base = `<image x="${n1(vx)}" y="${n1(vy)}" width="${n1(vw)}" height="${n1(vh)}" href="${await cvBest(edgeOf(c, 0, 0, W, H, E.r, E.c, E.sh, sc))}"/>`; }
            return base + liveB + parts.join('');
        }
        /* 🎬 모션이 있으면 = 스티커 전체를 장면마다 한 장으로 (안 움직이는 층 · 모션 층을 층 순서대로 + 테두리 아래) → 그림 띠 하나만 넘겨요 (도련 12-19 'A 처럼' · 두 장이 따로 넘어가면 사파리에서 잘리고 끊겨 보였어요)
             장면 = 초당 15장 (ANIM_FPS) · 가장 긴 모션 길이 (짧은 모션은 그 안에서 되풀이) · 한 칸 긴 쪽 270px 까지 (MO_EDGE) · 한 줄 16000px 까지 (넘으면 여러 줄 · 전체 STRIP_PX 까지) · CSS · SVG 로 움직이는 층은 그대로 위에 (테두리 = 그 층의 일부로 맨 아래 · borderCopy) */
        const N = Math.max(...MOV.map(m => m.B.n)), dur = Math.max(...MOV.map(m => m.B.dur));   // 모션 장 수 = 길이 × 15 라서 가장 긴 것 기준
        const s0 = Math.min(MO_EDGE / Math.max(vw, vh, 1), Math.sqrt(STRIP_PX / (N * Math.max(vw, 1) * Math.max(vh, 1))), 4), s1 = 16000 / (N * Math.max(vw, 1)), s = s1 >= s0 * .75 ? Math.min(s0, s1) : s0, W = Math.max(8, Math.floor(vw * s + 1e-6)), H = Math.max(8, Math.round(vh * s)), G = stripGrid(N, W, H);
        const order = []; let seg = [];                                         // 층 순서 : 안 움직이는 층 묶음 · 모션 · (CSS · SVG 움직임 = 그림에선 빼요)
        parts.forEach((p, i) => { if (mv.has(i)) { if (seg.length) order.push({ c: seg }); seg = []; order.push({ m: mv.get(i) }); } else if (!lv.has(i)) seg.push(p); }); if (seg.length) order.push({ c: seg });
        for (const o of order) if (o.c) o.cv = await svgCv(o.c.join(''), D, K, vb, W, H);
        for (const o of order) if (o.m) o.im = o.m.B.cv;
        const strip = mkCv(W * G.cols, H * G.rows), sg = strip.getContext('2d'), fr = mkCv(W, H), fg = fr.getContext('2d');
        for (let f = 0; f < N; f++) {
            fg.clearRect(0, 0, W, H);
            for (const o of order) {
                if (o.cv) { fg.drawImage(o.cv, 0, 0); continue; }
                const B = o.m.B, [x, y, s2] = B.rect, k = Math.floor(f * B.n / N * (dur / B.dur)) % B.n; fg.globalAlpha = o.m.op; const cl = B.cols || B.n; fg.drawImage(o.im, (k % cl) * B.fs, Math.floor(k / cl) * B.fs, B.fs, B.fs, (x - vx) * s, (y - vy) * s, s2 * s, s2 * s); fg.globalAlpha = 1;
            }
            const gx = (f % G.cols) * W, gy = Math.floor(f / G.cols) * H; sg.drawImage(edgeOf(fr, 0, 0, W, H, E.r, E.c, E.sh, s), gx, gy); sg.drawImage(fr, gx, gy);
        }
        const id = 'edg' + Math.random().toString(36).slice(2, 7);
        return liveB + `<svg x="${n1(vx)}" y="${n1(vy)}" width="${n1(vw)}" height="${n1(vh)}" viewBox="0 0 ${W} ${H}" overflow="hidden"><image x="0" y="0" width="${G.cols * W}" height="${G.rows * H}" href="${await cvMo(strip)}" style="${stripAnim(K, id, N, G.cols, W, H, dur)}"/></svg>` + LIVE.map(i => parts[i]).join('');
    }
    async function artSvg(o) {                                                 // o = { paper, vb: [x, y, w, h], out: [w, h], seal } → { svg, anim, heavy, part } · 못 하면 null
        const D = { defs: [], anim: false, heavy: false, part: false, moT: [] }, K = [], parts = [], MOV = [], LIVE = []; let paper = '';
        let bare = false; for (const l of P.layers) if (l.vis && envOn(l)) { const q = await moRect(l), v = o.vb; if (q && q[0] < v[0] + v[2] && q[1] < v[1] + v[3] && q[2] > v[0] && q[3] > v[1]) bare = true; } if (bare) o = Object.assign({}, o, { seal: false });   // 🪞 필터를 입힌 스티커 = 하얀 테두리 없이 (도련 12-22)
        const ENVP = new Set(), EDGE = bare ? null : o.seal ? { r: SEAL_R, c: '#fff', sh: false } : P.cut && P.cut.on ? { r: +P.cut.w || 0, c: P.cut.c || '#ffffff', sh: !!P.cut.sh } : null;
        for (const L of P.layers) {
            if (!L.vis) continue;
            if (L.type === 'paper') { if (o.paper) { let im = layerImg(L); if (L.op < 1) { const t = mkCv(P.W, P.H), tx = t.getContext('2d'); tx.globalAlpha = L.op; tx.drawImage(im, 0, 0); im = t; } paper += await cvImg(im); } continue; }   // 🧵 종이 투명도 그대로 (도련 11-20)
            if (L.clip) return null;                                            // 📎 클리핑 = 그림으로
            if (envOn(L)) { const q = await moRect(L), v = o.vb; if (!q || q[0] >= v[0] + v[2] || q[1] >= v[1] + v[3] || q[2] <= v[0] || q[3] <= v[1]) continue; ENVP.add(parts.length); }
            const an0 = D.anim; D.anim = false; const s = await layerSvg(L, D, K); const anL = D.anim; D.anim = an0 || anL; if (!s) continue;
            const op = L.op < 1 ? ` opacity="${n1(L.op * 100) / 100}"` : '', bl = L.blend && L.blend !== 'source-over' ? ` style="mix-blend-mode:${L.blend}"` : '';
            parts.push(op || bl ? `<g${op}${bl}>${s}</g>` : s);
            if (envOn(L) && L._bk && L._bk.n > 1) MOV.push({ i: parts.length - 1, B: L._bk, id: 'mo' + L.id, op: L.op < 1 ? L.op : 1 });   // 🎬 움직이는 모션 (테두리와 같이 한 장으로 구워요)
            else if (anL) LIVE.push(parts.length - 1);                              // 🌀 CSS · SVG 로 움직이는 층 (그대로 위에 · 테두리는 첫 장면 모양)
        }
        const [vx, vy, vw, vh] = o.vb.map(n1), reg = `filterUnits="userSpaceOnUse" x="${vx}" y="${vy}" width="${vw}" height="${vh}"`;
        let art = bare && P.cut && P.cut.on ? parts.map((p, i) => ENVP.has(i) ? p : `<g filter="url(#mcut)">${p}</g>`).join('') : parts.join('');
        if (EDGE && EDGE.r > 0 && D.anim) {                                     // 🏷️ 움직이는 스티커 = 테두리 필터 대신 그림에 구워요 (도련 12-19 · 아이패드 사파리 = 필터가 있으면 장면마다 다시 계산 → 3개 = 1초에 10번 · 구우면 60)
            const e = await edgeArt(parts, MOV, LIVE, D, K, o.vb, EDGE).catch(er => { console.warn('🏷️ 테두리 굽기', er); return null; });
            if (e != null) { art = e; o = Object.assign({}, o, { seal: false, edgeBaked: true }); }   // 아래 필터는 안 붙어요
        }
        for (let i = 0; i < D.moT.length; i++) if (art.includes(`mo-strip:${i}:`)) art = art.split(`mo-strip:${i}:`).join(await moUrl(D.moT[i]));   // 🗜 정말 쓰인 장면 띠만 구워요
        if (P.cut && P.cut.on && !o.edgeBaked) { D.defs.push(`<filter id="mcut" ${reg}><feMorphology in="SourceAlpha" operator="dilate" radius="${P.cut.w}"/><feFlood flood-color="${P.cut.c || '#ffffff'}"/><feComposite in2="${'r0'}" operator="in" result="o"/>${P.cut.sh ? '<feDropShadow in="o" dx="0" dy="5" stdDeviation="5" flood-color="#3d3552" flood-opacity=".35" result="o"/>' : ''}<feMerge><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`.replace('radius="' + P.cut.w + '"/>', 'radius="' + P.cut.w + '" result="r0"/>')); if (!bare) art = `<g filter="url(#mcut)">${art}</g>`; }
        if (o.seal) { D.defs.push(`<filter id="mseal" ${reg}><feMorphology in="SourceAlpha" operator="dilate" radius="${SEAL_R}" result="r0"/><feFlood flood-color="#fff"/><feComposite in2="r0" operator="in" result="o"/><feMerge><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`); art = `<g filter="url(#mseal)">${art}</g>`; }
        const css = K.join('');
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${Math.round(o.out[0])}" height="${Math.round(o.out[1])}" viewBox="${vx} ${vy} ${vw} ${vh}">${css ? `<style>${css}</style>` : ''}${D.defs.length ? `<defs>${D.defs.join('')}</defs>` : ''}${o.paper ? `<rect x="${vx}" y="${vy}" width="${vw}" height="${vh}" fill="#fff"/>${paper}` : ''}${art}</svg>`;
        return { svg: D.anim ? animFps(svg) : svg, anim: D.anim, heavy: D.heavy, part: D.part };
    }
    const tmoP = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('time')), ms))]);
    async function pickBest(img, built, fx, gs) {                                  // ⚡ 모양 레시피 (gs) 후보까지 → 가장 가볍게
        const r = await pickBest0(img, built, fx), rec = P.lastPick[P.lastPick.length - 1];
        if (!gs || gs.length >= r.length) return r; rec.fmt = 'gs'; rec.gs = gs.length; return gs; }
    async function pickBest0(img, built, fx) {                                      // 그림 url · svg 후보 → 저장할 url (가장 가볍게)
        const rec = { fmt: 'img', img: img.length, svg: 0, anim: false, heavy: false };
        P.lastPick = P.lastPick || []; P.lastPick.push(rec);
        if (!built) { rec.why = 'clip'; return img; }
        const url = svgData(built.svg); Object.assign(rec, { svg: url.length, anim: built.anim, heavy: built.heavy, part: built.part });
        try { await tmoP(new Promise((ok, no) => { const im = new Image(); im.onload = () => im.naturalWidth ? ok() : no(new Error('svg')); im.onerror = () => no(new Error('svg')); im.src = url; }), 6000); } catch (e) { rec.why = 'load'; console.warn('✨ svg 저장 확인', e); return img; }
        const useSvg = built.anim || (!built.heavy && url.length < img.length * (/<image /.test(built.svg) ? .9 : 1));   // 그림이 든 svg 는 10% 넘게 작을 때만 (다듬기 · 사진틀은 그림만 돼요)
        if (useSvg) { rec.fmt = 'svg'; if (built.anim) P.savedAnim = true; if (built.anim && fx && fx.length < url.length) { rec.fmt = 'fx'; rec.fx = fx.length; return fx; } return url; }   // 🪞 장면 띠 ↔ 그림 1장 + 속성 중 작은 쪽 (도련 12-22)
        return img;
    }
    /* ================= 🗄️ 서랍에 넣기 ================= */
    async function save() {
        if (P.saving) return;
        if (P.tour) { say('💡 예시 보기를 먼저 끝내요'); return; }
        commitFloat(); penEnd();
        if (!P.dirty && !(P.pcs && P.pcs.length) && !P.layers.some(l => l.type === 'photo' || (l.type === 'vec' && l.shapes.length) || (l.type === 'px' && !isBlank(l.cv)))) { /* 💾 임시보관한 뒤(dirty 아님)에도 그린 게 있으면 넣어요 */ if (window.showMsg) showMsg('먼저 그림을 그리거나 📎 사진을 넣어 주세요.'); return; }
        if (window.dkTrialNoSave && dkTrialNoSave()) return;
        if (!window.ownTake) { if (window.comingSoon) comingSoon('🗄️ 서랍에 넣기'); return; }
        // ✅ 완료 · 취소는 만든 결과를 보여 준 뒤에 (donePreview · 도련 12-16)
        if (P.saving || !P.on) return;
        const b = $('ppGo'); P.saving = true; b.disabled = true; b.textContent = '👀 미리보기 만드는 중…';   // 도련 12-18 : 미리보기 전 = 저장 중 아니에요
        P.lastPick = []; P.savedAnim = false;
        let g = gauge(`${PV_NM[P.kind] || '🎨 도안'} 미리보기 제작 중`); g(12);   // 👀 미리보기를 만드는 동안 = 상품 종류 이름 + 미리보기 제작 중 (도련 12-18 · 이대로 완성 뒤에 = 도안을 저장하고 있어요)
        P.gate = async o => { g(-1); b.textContent = '👀 확인 중…'; const yes = await donePreview(o); if (yes) { b.textContent = '💾 저장 중…'; g = gauge(); g(80); } return yes; };   // 👀 이렇게 만들어져요 → 이대로 완료 / 더 고치기 await new Promise(r => requestAnimationFrame(() => setTimeout(r, 30)));   // 📊 저장 중 게이지 (도련 11-15 · 다 되면 저절로 닫혀요)
        let ok = false;
        try {
            const c = mkCv(P.W, P.H), x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, P.W, P.H); compose(x, false);
            g(35);
            let nSeal = 0; if (window.ownAdd) ownAdd.design = '';
            if (P.kind === 'seal') { if (!window.ownAdd) throw new Error('ownAdd'); nSeal = await sealSave(); if (!nSeal || nSeal < 0) return; }
            else if (P.kind === 'paper') { const t = { k: 'paper', from: 'mine', imgs: [await pageBest(c)] }; if (!(await P.gate(t))) return; await ownTake(t); }   // 📄 보이는 그대로 인쇄된 한 장 (js/papermaker.js openPaperSheet · 가로 = PM_W)
            else if (P.kind === 'piece') {                                     // 🧩 담은 조각 + 그리던 것 (4개까지) → 봉투 하나 (🖨 뽑으면 늘 4조각 · own.js ownDesignPrint)
                const cur = pieceOne(), L = P.pcs.slice();
                if (cur) { if (L.length < 4) L.push(cur); else if (window.showAsk && !(await showAsk('🧩 조각 4개가 가득 찼어요.<br><span style="font-size:12px;color:#777;">지금 그리던 조각은 빠져요 · 그래도 완성할까요?</span>', '완성', '그만'))) return; }
                if (!L.length) { if (window.showMsg) showMsg('먼저 조각을 그려 주세요.'); return; }
                for (const o of L) if (o.cv) { o.u = await pieceBest(o); delete o.cv; delete o.vb; }
                { const t = { k: 'piece', from: 'mine', baked: true, nm: '내가 만든 조각', imgs: L.map(o => o.u), wh: L.map(o => o.wh) }; if (!(await P.gate(t))) return; await ownTake(t); }
                nSeal = L.length; P.pcs = [];
            }   // 🏷️ 떨어진 그림마다 한 장 · 놓은 자리 그대로 한 시트
            else if (P.kind === 'tape') { const t = await tapeOut(); if (!(await P.gate(Object.assign({ pv: [t.anim || big2url(c)] }, t)))) return; delete t.anim; await ownTake(t); }   // 🎀 한 롤 (붙인 길이만큼 줄어요) · 📏 폭 · 한 칸 mm 가 그림 안에 (js/tape.js tapeFit)
            else if (P.kind === 'tk') { const t = { k: 'tk', from: 'mine', imgs: [await pageBest(c)], x: { pad: 'my', glue: P.glue || '', mm: P.tkmm.slice() } }; if (!(await P.gate(t))) return; await ownTake(t); }   // 🧻 한 묶음(50장) · 📏 실제 크기 mm (js/leafpad.js tkDim)
            else { const t = { k: 'leaf', from: 'mine', imgs: [await pageBest(c)], x: Object.assign({ lf: 'my', two: !!P.two }, P.spec ? { sz: { n: P.spec.n, mm: P.spec.mm, r: P.spec.r } } : {}) }; if (!(await P.gate(t))) return; await ownTake(t); }   // 📐 어느 규격으로 그렸는지 (나중에 쓰려고 적어 둬요)
            P.dirty = false; g(85); if (P.savedAnim) say('✨ 움직이는 스티커로 저장했어요', 2200);
            if (window.draftDrop) { try { await draftDrop(DRAFT_K[P.kind] || P.kind, true); } catch (e) { console.warn('📐 작업 중 파일 지우기', e); } }   // ✅ 완료 = 작업 중 파일은 이제 필요 없어요
            if (window.ownAdd && ownAdd.design && window.ownDzMsg) ownDzMsg('design:' + ownAdd.design, nSeal ? (P.kind === 'piece' ? `🧩 조각 ${nSeal}개` : `🏷️ 스티커 ${nSeal}개`) : '');   // 📐 도안 (📱 태블릿 = 책상 프린터 · 📱 폰 = 🖨 지금 바로 뽑기)
            else if (P.kind === 'paper' && window.showMsg) showMsg('📄 모조지 한 장을 <b>🗄️ 서랍</b>에 넣었어요!<br><span style="font-size:12px;color:#777;">✂️ 가위로 오려 붙여요.</span>');
            else if (P.kind === 'piece' && window.showMsg) showMsg(`🧩 조각 ${nSeal}개를 <b>🗄️ 서랍</b>에 넣었어요!`);
            else if (P.kind === 'seal' && window.showMsg) showMsg(`🏷️ 스티커 ${nSeal}개짜리 씰 시트를 <b>🗄️ 서랍</b>에 넣었어요!`);
            else if (window.showMsg) showMsg(`${P.kind === 'tk' ? '🧻 떡메 한 묶음을' : P.kind === 'tape' ? '🎀 테이프 한 롤을' : '📃 속지를'} <b>🗄️ 서랍</b>에 넣었어요!<br><span style="font-size:12px;color:#777;">다이어리에서 서랍을 열어 꺼내 써요.</span>`);
            g(100); ok = true; await waitMs(350);        // 가득 찬 것을 잠깐 보여 주고
            g(-1);
            if (P.o.done) P.o.done();
        } catch (e) { g(-1); if (window.showMsg) showMsg('⚠ 서랍에 넣지 못했어요.<br>' + (window.ownErrText ? ownErrText(e) : '')); }
        finally { if (!ok) g(-1); P.gate = null; P.saving = false; if (b.isConnected) { b.disabled = false; b.textContent = '✅ 도안완성'; } }
    }
    const big2url = c => { try { return c.toDataURL('image/png'); } catch (e) { return ''; } };
    /* 👀 도안완료 미리보기 (도련 12-16 '완성하면 수정이 안 돼 · 스티커 결과를 보여 주고 확인을 받고 완성') : 실제로 서랍에 들어갈 그림 그대로 (다시 굽지 않아요)
         씰 = 시트 위 자리 그대로 + 몇 장 · 조각 = 조각들 · 그 밖 = 한 장 · ✨ 움직여요 / 🖼 멈춘 그림 · 📏 실제 크기 → [✏️ 더 고치기] [✅ 이대로 완료] */
    function donePreview(t) {
        return new Promise(done => {
            const mm = P.kind === 'tape' || P.kind === 'tk' ? P.tkmm.slice() : paperMm(), KN = { seal: '🏷️ 씰 시트', piece: '🧩 조각 스티커', leaf: '📃 속지', paper: '📄 모조지', tk: '🧻 떡메', tape: '🎀 테이프' }, imgs = t.pv || t.imgs || [];
            const chk = 'background:#fff;background-image:linear-gradient(45deg,#f6eef2 25%,transparent 25%,transparent 75%,#f6eef2 75%),linear-gradient(45deg,#f6eef2 25%,transparent 25%,transparent 75%,#f6eef2 75%);background-size:16px 16px;background-position:0 0,8px 8px';
            let view = '', what = '';
            if (t.k === 'seal' && t.L) { const r = t.L.r; view = `<div class="pp-dpv-sheet" data-pvbg style="width:min(56vh,${Math.round(520 * r)}px,100%);aspect-ratio:${r};${chk}">${imgs.map((u, i) => { const b = t.L.b[i]; return `<img src="${u}" alt="" draggable="false" style="left:${b[0] * 100}%;top:${b[1] * 100}%;width:${b[2] * 100}%;height:${b[3] * 100}%">`; }).join('')}</div>`; what = `스티커 <b>${imgs.length}장</b>이 붙은 시트 한 장 · 떨어져 있는 그림마다 한 장이에요 (번호 = 한 장)`; }   // 🔢 스티커마다 오른쪽 위에 번호 (도련 12-16 · 🪡 떼어 보기는 지웠어요)
            else if (t.k === 'piece') { view = `<div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center">${imgs.map(u => `<img src="${u}" alt="" data-pvbg style="max-width:${imgs.length > 2 ? 22 : 40}%;max-height:46vh;${chk};border:2px solid #f3c6d6;border-radius:10px">`).join('')}</div>`; what = `조각 <b>${imgs.length}개</b> (뽑으면 늘 4조각)`; }
            else if (t.k === 'tape') { view = `<div class="pp-dpv-tape" style="background-image:${(imgs[0] && typeof tapeUrl === 'function' ? tapeBg(imgs[0]) : 'none').replace(/"/g, '&quot;')}"></div>`; what = '한 칸 그림이 쭉 이어져서 한 롤이 돼요'; }   // 🎀 테이프 모양 그대로 (오른쪽 테이프 미리보기와 같은 모습 · 도련 12-16)
            else { view = `<img src="${imgs[0] || ''}" alt="" data-pvbg style="display:block;max-width:100%;max-height:56vh;margin:0 auto;${chk};border:2px solid #f3c6d6;border-radius:10px">`; what = '한 장'; }
            /* 🧵 종이 깔고 구경하기 (도련 12-18 '종이 고르기의 종이들로 스티커 배경에 깔아서 구경') : 투명 + PAPERS 8가지 · 미리보기만 (저장하는 그림은 그대로) */
            const pvBg = mk => { if (!mk) return chk; const c = mk.lc || '#f3dcc8', bg = `background-color:${mk.bg};`;
                return mk.g === 'line' ? bg + `background-image:repeating-linear-gradient(to bottom,transparent 0 23px,${c} 23px 24px)` : mk.g === 'grid' ? bg + `background-image:linear-gradient(${c} 1px,transparent 1px),linear-gradient(90deg,${c} 1px,transparent 1px);background-size:18px 18px`
                    : mk.g === 'dot' ? bg + `background-image:radial-gradient(${c} 1.6px,transparent 2px);background-size:16px 16px` : bg + 'background-image:none'; };
            const tiles = t.k === 'tape' ? '' : `<div class="pp-dpv-bgs">${[['', '투명', null]].concat(PAPERS).map(([k, n, mk], i) => `<button type="button" data-pvk="${k}" class="${i ? '' : 'on'}"><i style="${pvBg(mk)}"></i><span>${n}</span></button>`).join('')}</div>`;
            const html = `<div id="ppDonePv" style="text-align:left">${view}${tiles}<div class="pp-dpv-warn">완성한 도안은 수정할 수 없어요 · 생각한 모습이 아니면 더 고쳐요</div></div>`;   // 검은 글 (제목 · 무엇 · 움직임 · 실제 크기) 없앴어요 · 빨간 글 = 가운데 크게 (도련 12-18)
            setTimeout(() => { const box = document.getElementById('ppDonePv'); if (!box) return; box.addEventListener('click', e => { const b = e.target.closest('[data-pvk]'); if (!b) return; box.querySelectorAll('[data-pvk]').forEach(x => x.classList.toggle('on', x === b)); const mk = b.dataset.pvk ? paperMk(b.dataset.pvk) : null, st = pvBg(mk); box.querySelectorAll('[data-pvbg]').forEach(el => { el.style.backgroundImage = ''; el.style.backgroundSize = ''; el.style.backgroundPosition = ''; el.style.cssText += ';' + st; }); }); }, 0);
            const M = document.getElementById('customAlertModal'); if (M) M.classList.add('pp-donepv');   // 넓은 창
            Promise.resolve(window.showAsk ? showAsk(html, '✅ 이대로 완성', '✏️ 더 고치기') : true).then(v => { if (M) M.classList.remove('pp-donepv'); done(!!v); });
        });
    }
    window.ppDonePv = () => $('ppDonePv');
    /* 📊 저장 중 게이지 : 그림판 위에 덮개 + 막대 (g(0~100) = 채우기 · g(-1) = 닫기) */
    const PV_NM = { seal: '🏷️ 씰스티커', piece: '🧩 조각스티커', leaf: '📃 속지', paper: '📄 모조지스티커', tk: '🧻 떡메모지', tape: '🎀 마스킹테이프' };
    function gauge(title) {                                                   // 📊 게이지 = 하나 (js/util.js gaugeOpen · 도련 11-23 · 1421)
        const G = gaugeOpen(title || '💾 도안을 저장하고 있어요', '잠시만 기다려 주세요', 'ppSaving');
        return v => { if (v < 0) G.close(); else G.set(v); };
    }

    /* ================= 💾 임시보관 (이 기기 → 닫을 때 도안/임시-<종류>.json · 도련 11-14 · 12-27) ================= */
    const DRAFT_K = window.PP_DRAFT_K;   // 💾 임시보관 이름 = js/tablet.js (그림판을 읽기 전에도 써요 · 도련 12-05)
    const isBlank = c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < d.length; i += 4) if (d[i]) return false; return true; };
    function photoData(im) {                                                  // 📎 사진 = 종이 크기에 맞게 줄여서 (긴 쪽 1800px · JPEG)
        const k = Math.min(1, 1800 / Math.max(im.width, im.height)), c = mkCv(Math.round(im.width * k), Math.round(im.height * k));
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', .88);
    }
    function snapshot() {
        return { v: 1, kind: P.kind, sz: P.kind === 'seal' || P.kind === 'paper' ? P.sz : undefined, shm: P.kind === 'seal' ? sealPh() : undefined, pcs: P.kind === 'piece' ? P.pcs : undefined, W: P.W, H: P.H, spec: P.spec || null, two: P.kind === 'leaf' ? !!P.two : undefined, tkmm: P.kind === 'tk' || P.kind === 'tape' ? P.tkmm : undefined, glue: P.glue || '', at: Date.now(), cur: P.layers.indexOf(P.cur),
            set: { mode: P.mode, tool: P.tool, brush: P.brush, size: P.size, op: P.op, soft: P.soft, stab: P.stab, vsw: P.vsw, color: P.color, gradB: P.gradB, gradOA: gradO('gradOA'), gradOB: gradO('gradOB'), gradS: P.gradS, gd: gdOk(), gdOn: !!P.gdOn, grid: P.grid, sym: P.sym, symN: P.symN || 0, cut: P.cut || null, stampK: P.stampK, qshape: P.qshape, qsK: P.qsK, flow: P.flow },
            flds: P.flds.map(f => ({ id: f.id, name: f.name, vis: f.vis, lock: f.lock, open: f.open, at: P.layers.findIndex(l => l.id === f.at) })),
            layers: P.layers.map(L => {
                const o = { type: L.type, name: L.name, vis: L.vis, lock: L.lock, op: L.op, blend: L.blend, aLock: L.aLock, clip: !!L.clip }; if (L.ov != null) o.vis = L.ov; if (L.ok != null) o.lock = L.ok;   // 📁 폴더에 가려진 레이어 = 제 눈 · 잠금으로
                if (gmOn(L)) o.gm = L.gm.map(v => Math.round(v * 1e5) / 1e5); if (L.grp) o.grp = L.grp;   // 📁 폴더
                if (L.type === 'paper') o.mk = L.mk;
                if (L.env) o.env = L.env;                                       // 🪞 필터 (js/envfx.js)
                
                if (L.type === 'px') { o.png = isBlank(L.cv) ? '' : L.cv.toDataURL('image/png'); }
                if (L.type === 'vec') { o.shapes = L.shapes; if (L.shp) o.shp = 1; if (L.gsh) o.gsh = 1; }   // 🎨 트레이싱 페인트 칸 · 뗀 점
                if (L.type === 'photo') Object.assign(o, { img: L.imgData || (L.imgData = photoData(L.img)), s: L.s, ox: L.ox, oy: L.oy, wash: L.wash, fit: L.fit || '' });
                return o;
            }) };
    }
    /* 📱 그리는 동안 = 이 기기 · 닫거나 앱을 내릴 때 = 드라이브에 한 번 (js/drive.js draftPushAll · 도련 12-27) : 💾 버튼 = 지금 저장하고 알려 줘요 · 그리는 동안 자동으로도 (auto = 그리던 것을 끊지 않아요) */
    const hm = t => new Date(t).toLocaleTimeString('ko-KR', { hour: 'numeric', minute: '2-digit' });
    function tmpShow() { const t = $('ppTmpT'); if (t) t.textContent = '💾 임시보관' + (P.savedAt ? ' · ' + hm(P.savedAt) : ' (자동으로도 저장돼요)'); }
    async function saveDraft(quietly, auto) {
        if (P.saving) return false;
        if (P.tour) { if (!auto) say('💡 예시 보기 중에는 저장하지 않아요 · 끝내고 저장해요'); return false; }
        if (!auto) { commitFloat(); penEnd(); }
        if (window.dkTrialNoSave && dkTrialNoSave()) return false;
        if (!window.draftWrite) { if (window.comingSoon) comingSoon('💾 임시보관'); return false; }
        if (ppEmpty()) { P.dirty = false; if (window.draftDrop) { try { await draftDrop(DRAFT_K[P.kind] || P.kind); } catch (e) { console.warn('🫙 빈 도안 임시보관 지우기', e); } } return true; }   // 🫙 빈 도안 = 저장하지 않고 예전 임시보관도 지워요 (도련 12-18)
        const b = auto ? null : $('ppTmp'); P.saving = true; if (b) { b.disabled = true; b.textContent = '💾 저장 중…'; }
        const g = auto ? null : gaugeWait('💾 임시보관하고 있어요');   // ⏳ 누른 저장만 (자동 저장은 조용히 · js/util.js)
        try {
            P.dirty = false;                                                  // 저장하는 사이에 그린 것은 다음 자동 저장으로
            await draftWrite(DRAFT_K[P.kind] || P.kind, snapshot()); P.savedAt = Date.now(); tmpShow();
            if (!quietly) say(`💾 임시보관했어요 (${hm(P.savedAt)}) · 그림판을 닫으면 다른 기기에서도 이어서 할 수 있어요 · ${P.kind === 'tk' ? '떡메' : P.kind === 'tape' ? '테이프' : P.kind === 'seal' ? '씰' : P.kind === 'piece' ? '조각' : P.kind === 'paper' ? '모조지' : '속지'}마다 하나`, 3200);
            return true;
        }
        catch (e) { P.dirty = true; console.warn('💾 임시보관', e); if (!auto && window.showMsg) showMsg('⚠ 임시보관하지 못했어요.<br>' + (window.ownErrText ? ownErrText(e) : '잠시 뒤 다시 해 주세요.')); return false; }
        finally { P.saving = false; if (g) g.close(); if (b && b.isConnected) { b.disabled = false; b.textContent = '💾 임시보관'; } }
    }
    tsAuto({ dirty: () => P.on && !P.tour && P.dirty && !P.saving && !P.drag && !P.fl && !P.pen, save: () => saveDraft(true, true) });   // 📱 자동 임시보관 = 공통 (js/tempsave.js TS.ms · 앱을 내릴 때도 · 바뀐 게 있을 때만 · 이 기기에 · 도련 11-15)
    function restoreDraft(d, keep) {                                          // keep = 📐 규격 바꾸기 (조용히 · 그린 것은 그대로)
        const loadImg = loadImgOk;   // 🖼 js/util.js (12-02)
        P.layers = []; P.cur = null; P.flds = []; P.gsel = null; P.fdel = null; P.fnm = null;
        Object.assign(P, d.set || {});
        (d.layers || []).forEach(o => {
            const L = addLayer(o.type, o.name, { vis: o.vis !== false, lock: !!o.lock, op: o.op == null ? 1 : o.op, blend: o.blend || 'source-over', aLock: !!o.aLock, clip: !!o.clip, gm: o.gm || null, grp: o.grp || 0 }, P.layers.length);
            if (o.type === 'paper') { L.mk = o.mk || { bg: '#ffffff' }; paperPaint(L); }
            if (o.env && window.EnvFx && EnvFx.kind(o.env)) L.env = o.env;
            
            if (o.type === 'vec') { L.shapes = o.shapes || []; if (o.shp) L.shp = 1; if (o.gsh) L.gsh = 1; L.dirtyV = true; }
            if (o.type === 'px' && o.png) loadImg(o.png).then(im => { if (im) { L.cv.getContext('2d').drawImage(im, 0, 0); renderAll(); thumbsSoon(); } });
            if (o.type === 'photo') { Object.assign(L, { fit: o.fit || '', s: o.s || 1, ox: o.ox || 0, oy: o.oy || 0, wash: o.wash || 0, imgData: o.img }); loadImg(o.img).then(im => { if (im) { L.img = im; photoPaint(L); renderAll(); thumbsSoon(); } }); }
        });
        if (!P.layers.some(l => l.type === 'paper')) { const pp = addLayer('paper', '종이', { lock: true, mk: paperMk('diary') }, 0); paperPaint(pp); }
        { const seenF = new Set(); P.flds = (Array.isArray(d.flds) ? d.flds : []).filter(f => f && +f.id > 0 && !seenF.has(+f.id) && seenF.add(+f.id)).slice(0, 99).map(f => ({ id: +f.id, name: String(f.name || '폴더').slice(0, 20), vis: f.vis !== false, lock: !!f.lock, open: f.open !== false, at: P.layers[f.at] ? P.layers[f.at].id : 0 })); fldSync(); }   // 📁 폴더
        P.cur = P.layers[d.cur] || P.layers[P.layers.length - 1];
        uiPaintAll('이어서');   // 🛟 하나가 실패해도 나머지 칸은 그려요 (도련 12-20 '도안앱에 들어갔을 때 메뉴가 안 보여요')
        document.querySelectorAll('.pp-view [data-v]').forEach(b => b.classList.toggle('on', (b.dataset.v === 'grid' && P.grid) || (b.dataset.v === 'guide' && P.gdOn) || (b.dataset.v === 'sym' && (P.sym || P.symN)) || (b.dataset.v === 'wrap' && P.wrap)));
        { const sb = document.querySelector('.pp-view [data-v="sym"]'); if (sb) sb.textContent = P.symN ? `🌸 만화경 ${P.symN}` : '⇋ 대칭'; } cutSoon();
        if (!keep) { P.dirty = false; say('✏️ 이어서 그려요', 1500); }
    }

    /* ================= 📐 다이어리 규격 (도련 11-14) : 앱의 모든 바인더 · 노트 크기 중에서 골라 끼워 보기 · 그 크기로 종이 맞추기
       - 상품 그대로 (📔 날짜형바인더 · 날짜형노트 js/app.js DY_DESIGNS · 🗂️ 페이지바인더 · 📕 페이지노트 js/skins.js DY_TYPES · 숨김 상품은 빼요) · 같은 규격(이름 + mm)끼리 묶어요
       - 📏 속지 = 종이 한 쪽 (규격 mm · js/skins.js dyLeafR) · 📖 양쪽 디자인 = 펼침면 (가로 × 2) · 다이어리에는 쪽마다 그 mm 그대로 (늘이지 않아요 · js/leafpad.js) · 같은 규격 다이어리에만 (도련 11-16)
       - 종이 맞추기 = 가로 900 그대로 · 세로 = 900 × 그 다이어리 속지 비율 · 그린 것은 위 기준 그대로 (작아지면 아래가 잘려요) ================= */
    const SPEC_B = { ring: '링 바인더', tn: '고무줄 노트', spread: '쫙 펼침', hard: '하드커버', thin: '얇은 노트' };
    function specList() {
        const out = [], yr = new Date().getFullYear();
        const lr = mm => dyLeafR({ mm });                                    // 📃 한 쪽 종이 mm 비율 (규격만 · js/skins.js)
        const add = (n, mm, r, it) => { if (!(r > 0) || !n) return; let g = out.find(x => x.n === n && x.mm === mm); if (!g) out.push(g = { n, mm, items: [] }); it.r = lr(mm); g.items.push(it); };
        (typeof DY_DESIGNS !== 'undefined' ? DY_DESIGNS : []).forEach(d => { if (d.off && !d.mine) return; const c = (typeof DY_COL !== 'undefined' && DY_COL[d.id]) || {};
            add(d.n, d.mm, d.r, { id: d.id, name: d.mine ? d.name : `${yr} ${d.kind} · ${d.name}`, b: d.b, bd: c.border || d.c, pg: c.page || '#fffdfb' }); });
        (typeof DY_TYPES !== 'undefined' ? DY_TYPES : []).forEach(t => { if (t.off) return;
            add(t.n, t.mm, t.r, { id: t.id, name: `${t.k === '바인더' ? '페이지바인더' : '페이지노트'} · ${t.g}`, b: t.b, bd: (t.cols && t.cols.테두리색) || t.c, pg: (t.cols && t.cols.속지색) || '#fffdfb' }); });
        return out;
    }
    function curId() {                                                        // 지금 펼친 다이어리 (📔 날짜형은 dyLook id 가 'basic' → 같은 이름 · 규격 디자인)
        const t = window.dyLook ? dyLook() : null; if (!t) return '';
        if (t.id !== 'basic') return t.id;
        const d = (typeof DY_DESIGNS !== 'undefined' ? DY_DESIGNS : []).find(x => x.name === t.g && x.n === t.n && x.mm === t.mm); return d ? d.id : '';
    }
    function specNow() {                                                       // 지금 펼친 다이어리의 규격
        const t = window.dyLook ? dyLook() : null; if (!t) return null; const id = curId();
        const L = specList(), all = L.flatMap(g => g.items.map(i => [g, i])), m = all.find(([, i]) => i.id === id) || all.find(([g, i]) => g.n === t.n && g.mm === t.mm && i.b === t.b);
        if (m) return { n: m[0].n, mm: m[0].mm, r: m[1].r, id: m[1].id };
        return { n: t.n || '', mm: t.mm || '', r: dyLeafR(t), id };
    }
    function specBtn() {
        if (P.kind === 'paper') {
            const a = document.querySelector('#ppBarX [data-q="seal"]'), b = document.querySelector('#ppBarX [data-q="spec"]'), v = PAPER_SZ[P.sz] || PAPER_SZ.tall;
            if (a) { const m = paperMm(); a.innerHTML = `<b>📐 모조지 크기</b><small>${m[0]} × ${m[1]}mm</small>`; }
            if (b) b.innerHTML = `<b>📔 다이어리에 놓아 보기</b><small>${P.spec ? '지금 다이어리 · ' + esc(P.spec.n) : '다이어리 고르기'}</small>`;
            return;
        }
        if (P.kind === 'piece') { const a = document.querySelector('#ppBarX [data-q="seal"]'), m = paperMm(); if (a) a.innerHTML = `<b>📐 조각 판 크기</b><small>${m[0]} × ${m[1]}mm</small>`; const b = document.querySelector('#ppBarX [data-q="spec"]'); if (b) b.innerHTML = `<b>📔 다이어리에 붙여 보기</b><small>${P.spec ? '지금 다이어리 · ' + esc(P.spec.n) : '다이어리 고르기'}</small>`; return; }
        if (P.kind === 'seal') {
            const a = document.querySelector('#ppBarX [data-q="seal"]'), b = document.querySelector('#ppBarX [data-q="spec"]'), s = P.spec;
            if (a) { const m = paperMm(); a.innerHTML = `<b>📐 씰 시트 크기</b><small>${m[0]} × ${m[1]}mm</small>`; }
            if (b) b.innerHTML = `<b>📔 다이어리에 붙여 보기</b><small>${s ? '지금 다이어리 · ' + esc(s.n) : '다이어리 고르기'}</small>`;
            return;
        }
        if (P.kind === 'tk' || P.kind === 'tape') {
            const a = document.querySelector('#ppBarX [data-q="size"]'), b = document.querySelector('#ppBarX [data-q="spec"]'), s = P.spec;
            if (a) a.innerHTML = P.kind === 'tape' ? `<b>📏 테이프 크기</b><small>폭 ${P.tkmm[1]}mm · 한 칸 ${P.tkmm[0]}mm</small>` : `<b>📏 떡메 크기</b><small>${P.tkmm[0]} × ${P.tkmm[1]} mm</small>`;
            if (b) b.innerHTML = `<b>📔 다이어리에 붙여 보기</b><small>${s ? '지금 다이어리 · ' + esc(s.n) : '다이어리 고르기'}</small>`;
            return;
        }
        const a = document.querySelector('#ppBarX [data-q="seal"]'); if (a) a.innerHTML = `<b>📐 속지 규격</b><small>${P.spec ? esc(P.spec.n) + ' · ' + esc(P.spec.mm) + 'mm' : '규격 고르기'}</small>`;
        const b = document.querySelector('#ppBarX [data-q="spec"]'); if (!b) return;
        const s = P.spec; b.innerHTML = `<b>📔 다이어리에 끼워 보기</b><small>${s ? '지금 다이어리 · ' + esc(s.n) : '다이어리 고르기'}</small>`;   // 누르기 전에 무엇인지 알게 (도련 11-14)
        const t = document.querySelector('#ppBarX .pp-two'); if (t) t.innerHTML = P.two ? '<b>📖 양쪽 디자인</b>' : '<b>📄 한 페이지 디자인</b>';
        const ov = $('ppStage'); if (ov) ov.classList.toggle('pp-two-on', !!P.two);
    }
    const leafR = r => P.two ? r / 2 : r;                                     // 📃 종이 비율 (세로 ÷ 가로) : 한 쪽 = 규격 · 📖 양쪽 = 펼친 두 쪽 (가로 × 2)
    const ratioOk = r => Math.abs(leafR(r) - P.H / P.W) < .015;
    function twoFlip() {                                                      // 📄 한 쪽 ↔ 📖 양쪽 디자인 (도련 11-16 · 가로 900 그대로 · 세로를 그 비율로)
        P.two = !P.two; const r = P.spec && P.spec.r > 0 ? P.spec.r : P.H / P.W * (P.two ? 1 : .5);
        resizePaper(P.W, Math.round(P.W * leafR(r)), P.spec); say(P.two ? '📖 양쪽 디자인 · 가운데 점선 왼쪽 = 왼쪽 페이지 · 오른쪽 = 오른쪽 페이지' : '📄 한 페이지 디자인 · 끼울 때 양쪽 페이지에 같이 · 한 페이지에만 골라요', 2600);
    }
    function specShot() {                                                      // 미리보기용 작은 그림
        const w = 320, h = Math.round(w * P.H / P.W), c = mkCv(w, h), x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h);
        const big = mkCv(P.W, P.H); compose(big.getContext('2d'), false); x.drawImage(big, 0, 0, w, h); return c.toDataURL('image/jpeg', .85);
    }
    function specPop() {
        let pop = $('ppSpecPop'); if (pop) { pop.remove(); return; }
        commitFloat(); penEnd();
        const L = specList(); if (!L.length) { say('📐 고를 수 있는 다이어리가 아직 없어요'); return; }
        const cur = { id: curId() };
        let pick = (P.spec && L.flatMap(g => g.items).find(i => i.id === P.spec.id)) || L.flatMap(g => g.items).find(i => i.id === cur.id) || L[0].items[0];
        const shot = specShot();
        pop = document.createElement('div'); pop.id = 'ppSpecPop'; pop.className = 'pp-pop pp-specpop';
        pop.innerHTML = `<div class="pp-pop-h"><b>📐 다이어리 규격 · 끼워 보기</b><button type="button" class="win-x" aria-label="닫기">✕</button></div>
            <div class="pp-sp-b"><div class="pp-sp-l" id="ppSpL">${L.map(g => `<div class="pp-sg"><div class="pp-sg-h"><b>${esc(g.n)}</b><small>${esc(g.mm)}mm</small>${g.items.some(i => ratioOk(i.r)) ? '<em>지금 종이</em>' : ''}</div>
                <div class="pp-sg-i">${g.items.map(i => `<button type="button" data-sp="${esc(i.id)}"><i style="background:${esc(i.bd)}"></i>${esc(i.name)}${i.id === cur.id ? '<u>펼친 다이어리</u>' : ''}</button>`).join('')}</div></div>`).join('')}</div>
            <div class="pp-sp-r"><p class="pp-sp-h">📃 속지 한 장 = <b>${P.two ? '펼침면 (양쪽 디자인)' : '한 페이지'}</b> 크기예요</p><div class="pp-bkw" id="ppBk"></div><p class="pp-sp-t" id="ppSpT"></p><button type="button" class="pp-sp-go" id="ppSpGo"></button></div></div>`;
        document.body.appendChild(pop); pop.querySelector('.win-x').onclick = () => pop.remove();
        const groupOf = it => L.find(g => g.items.includes(it));
        const show = () => {
            const g = groupOf(pick), same = ratioOk(pick.r);
            pop.querySelectorAll('[data-sp]').forEach(b => b.classList.toggle('on', b.dataset.sp === pick.id));
            let H = 250, W = Math.round(H / pick.r); const WM = Math.min(470, innerWidth - 64); if (W > WM) { W = WM; H = Math.round(W * pick.r); }   /* 📱 폰 = 화면 안으로 */
            $('ppBk').innerHTML = `<div class="pp-bk b-${pick.b}" style="--bd:${esc(pick.bd)};--pg:${esc(pick.pg)};--w:${W}px;--h:${H}px"><div class="pp-sprd" style="background-image:url('${shot}')"></div><i class="pp-bind"></i></div>`;
            $('ppSpT').innerHTML = `<b>${esc(pick.name)}</b> · ${esc(g.n)} ${esc(g.mm)}mm · ${SPEC_B[pick.b] || ''}<br>` + (same ? '✅ 지금 종이와 같은 비율이라 그대로 꼭 맞아요' : `⚠ 지금 종이와 비율이 달라서 <b>${pick.r > P.H / P.W ? '세로로 늘어나' : '납작하게 눌려'}</b> 보여요`);
            const go = $('ppSpGo'); go.disabled = same && !!P.spec && P.spec.id === pick.id; go.textContent = same ? (go.disabled ? '📐 지금 이 다이어리에 맞춰 그리고 있어요' : '📐 이 다이어리로 정하기') : `📐 이 다이어리 크기로 종이 맞추기`;
        };
        $('ppSpL').onclick = e => { const b = e.target.closest('[data-sp]'); if (!b) return; pick = L.flatMap(g => g.items).find(i => i.id === b.dataset.sp) || pick; show(); };
        $('ppSpGo').onclick = async () => {
            const g = groupOf(pick), spec = { n: g.n, mm: g.mm, r: pick.r, id: pick.id };
            if (ratioOk(pick.r)) { P.spec = spec; specBtn(); pop.remove(); say(`📐 ${g.n} 규격이에요`); return; }
            const H2 = Math.round(P.W * leafR(pick.r)), has = P.dirty || P.layers.some(l => l.type === 'photo');
            if (has && window.showAsk && !(await showAsk(`📐 종이를 <b>${esc(g.n)} (${esc(g.mm)}mm)</b> 크기로 바꿀까요?<br><span style="font-size:12px;color:#777;">그린 것은 위쪽 기준 그대로 남아요 · ${H2 < P.H ? '종이가 짧아져서 <b>아래쪽이 잘려요</b>' : '아래쪽에 빈 종이가 늘어나요'}<br>되돌리기 기록은 비워져요</span>`, '바꾸기', '그대로'))) return;
            resizePaper(P.W, H2, spec); pop.remove(); say(`📐 ${g.n} 크기 종이로 바꿨어요`, 2000);
        };
        show();
    }
    function resizePaper(W2, H2, spec) {
        commitFloat(); penEnd();
        const d = snapshot(); P.W = W2; P.H = H2; if (spec) P.spec = spec;
        ['ppCv', 'ppOv'].forEach(id => { const c = $(id); if (c) { c.width = P.W; c.height = P.H; } });
        P.hist = []; P.redo = []; P.sel = null; P.pt = null;
        restoreDraft(d, true); P.dirty = true; fit(); requestAnimationFrame(() => realSize(true)); specBtn();   // 📏 종이 모양을 바꿔도 실제 크기로 (화면에 들어가면 · 도련 11-19 1313)
        if (P.kind === 'tk' || P.kind === 'tape') requestAnimationFrame(() => realSize(true));
        if (P.kind === 'tape') { ['ppGhL', 'ppGhR'].forEach(id => { const g = $(id); if (g) { g.width = P.W; g.height = P.H; } }); renderAll(); }
    }

    /* ================= 🧻 떡메 (도련 11-14) : 📏 실제 크기(mm) 정하기 · 💗 풀칠 띠 · 📔 다이어리에 붙여 보기 (실제 크기 비율) ================= */
    const PXMM = 8, TK_MM0 = [50, 50], PXMM_T = 16, TAPE_MM0 = [30, 15];   // 🎀 테이프 = 1mm 16px (가늘어서 더 촘촘히) · 처음 한 칸 30mm · 폭 15mm
    const TAPE_W = [10, 15, 20, 30, 50];                                      // 🎀 흔한 테이프 폭 (mm)
    async function tapeOut() {                                                      // 🎀 서랍에 넣을 한 롤 : 한 칸 그림(작게) → 늘어나는 테이프 그림 (js/tape.js tapeSvg) · 실제 mm 를 적어 둬요
        const big = mkCv(P.W, P.H); compose(big.getContext('2d'), false);
        const th = 96, tw = Math.max(8, Math.round(th * P.W / P.H)), c = mkCv(tw, th); c.getContext('2d').drawImage(big, 0, 0, tw, th);
        const d = window.imgBake ? imgBake(c) : c.toDataURL('image/png');   // 🗜 js/imgsmall.js
        const h = 30, w = Math.round(h * P.W / P.H * 100) / 100;              // 예전 테이프처럼 높이 30 기준 (붙일 때 실제 폭으로 맞춰요)
        let b = null; try { b = await artSvg({ paper: true, vb: [0, 0, P.W, P.H], out: [P.W, P.H] }); } catch (e) { }   // 🎬 움직이는 한 칸 (도련 12-17) = 한 칸 그림 글을 그대로 테이프 무늬 안에 (사진으로 굳히면 멈춰요)
        const au = b && b.anim ? svgData(b.svg) : '', nest = au && window.svgNest ? svgNest(au, w, h, 'tp') : '';
        const u = tapeUrl({ id: 'm-' + Date.now().toString(36), name: '', bg: 'none', w, h, mm: [P.tkmm[0], P.tkmm[1]], p: nest || `<image href="${d}" width="${w}" height="${h}" preserveAspectRatio="none"/>` });
        return { k: 'tape', from: 'mine', imgs: [u], th: u, x: { mm: P.tkmm.slice() }, anim: nest ? au : '' };
    }                                        // 종이 1mm = 8px (50mm = 400px) · 처음 크기
    const TK_SIZES = [[[50, 50], '작은 정사각'], [[75, 75], '정사각'], [[100, 100], '큰 정사각'], [[76, 51], '가로 긴'], [[51, 76], '세로 긴'], [[76, 127], '긴 메모']];
    const GLUES = [['', '다이어리 색'], ['#ffb3c6', '분홍'], ['#ffcf9e', '살구'], ['#ffe98a', '노랑'], ['#b9ebcf', '민트'], ['#b7dcff', '하늘'], ['#d6c6ff', '보라'], ['#d9bf94', '크라프트']];   // js/leafmaker.js 와 같아요
    const glueCol = () => P.glue || 'color-mix(in srgb, var(--primary-accent, #ff8fb1) 62%, #fff)';
    function glueShow() {
        const g = $('ppGlueBar'); if (g) g.style.background = `linear-gradient(180deg, rgba(255,255,255,.55), rgba(255,255,255,0) 45%, rgba(0,0,0,.06)), ${glueCol()}`;
        document.querySelectorAll('#ppGlue [data-g]').forEach(b => b.classList.toggle('on', b.dataset.g === P.glue));
    }
    const mmW = () => P.kind === 'seal' ? sealPh() * P.W / P.H : P.kind === 'piece' ? sealPh() * P.W * PIECE_K / 644 : P.kind === 'paper' ? sealPh() * P.W * PAPER_K / 644 : P.kind === 'tk' || P.kind === 'tape' ? P.tkmm[0] : (P.spec && +String(P.spec.mm || '').split(/[×x*]/)[0]) * (P.two ? 2 : 1) || 0;   // 종이 가로 = 몇 mm (📃 속지 한 쪽 = 규격 가로 · 📖 양쪽 디자인만 두 배 · 도련 11-19 1313 : 늘 두 배라 실제 크기가 2배로 컸어요)
    function viewFlags(put) {                                                  // ✋ ▦ ⇋ = 모션과 같은 켜짐 하나 (PaperView.SH) · put = 그림판에서 바꿨어요 · 아니면 받아 와요
        const H = PaperView.SH; if (put) { H.hand = !!P.hand; H.grid = !!P.grid; H.sym = !!P.sym; } else { P.hand = H.hand; P.grid = H.grid; if (!P.symN) P.sym = H.sym; }
        document.querySelectorAll('.pp-view [data-v]').forEach(b => b.classList.toggle('on', (b.dataset.v === 'hand' && P.hand) || (b.dataset.v === 'grid' && P.grid) || (b.dataset.v === 'guide' && P.gdOn) || (b.dataset.v === 'sym' && (P.sym || P.symN)) || (b.dataset.v === 'wrap' && P.wrap)));
    }
    function realSize(auto) {                                                  // 📏 화면에 실제 크기 (1mm = MM_PX · js/skins.js 한 곳)
        const st = $('ppStage'), mw = mmW(); if (!st || !mw) { if (!auto) say('📏 이 종이는 실제 크기를 몰라요'); return; }
        const r = st.getBoundingClientRect(), k = MM_PX * mw / P.W;
        if (P.W * k > r.width - 20 || P.H * k > r.height - 20) { if (auto) return; say('📏 실제 크기는 화면보다 커요 · 손바닥으로 옮겨 보세요', 2000); }
        PaperView.setK(P, k, st.clientWidth, st.clientHeight); view();
        if (!auto) say(`📏 실제 크기 (${mw}mm${P.kind === 'tk' || P.kind === 'tape' ? ' × ' + P.tkmm[1] + 'mm' : ''})`, 1400);
    }
    function sizePop() {
        let pop = $('ppSizePop'); if (pop) { pop.remove(); return; }
        commitFloat(); penEnd();
        pop = document.createElement('div'); pop.id = 'ppSizePop'; pop.className = 'pp-pop pp-sizepop';
        const TP = P.kind === 'tape', LIM = TP ? [[10, 100], [5, 60]] : [[20, 150], [20, 150]], SZ = TP ? TAPE_W.map(w => [[P.tkmm[0], w], w + 'mm 폭']) : TK_SIZES;   // 🎀 = 폭 고르기 + 한 칸 길이
        pop.innerHTML = `<div class="pp-pop-h"><b>📏 ${TP ? '마스킹테이프' : '떡메모지'} 크기</b><button type="button" class="win-x" aria-label="닫기">✕</button></div>
            <div class="pp-sz-b"><div class="pp-sz-l${TP ? ' tp' : ''}">${SZ.map(([m, n]) => `<button type="button" data-w="${m[0]}" data-h="${m[1]}"><i style="aspect-ratio:${TP ? '60 / ' + m[1] : m[0] + ' / ' + m[1]}"></i><b>${TP ? m[1] + 'mm' : m[0] + ' × ' + m[1]}</b><small>${TP ? ['아주 가는', '가는', '보통', '넓은', '아주 넓은'][TAPE_W.indexOf(m[1])] : n}</small></button>`).join('')}</div>
            <div class="pp-sz-c"><b>직접 정하기</b><label>${TP ? '한 칸 길이' : '가로'} <input type="number" id="ppSzW" min="${LIM[0][0]}" max="${LIM[0][1]}" value="${P.tkmm[0]}"> mm</label><label>${TP ? '폭' : '세로'} <input type="number" id="ppSzH" min="${LIM[1][0]}" max="${LIM[1][1]}" value="${P.tkmm[1]}"> mm</label><small>${TP ? '한 칸 = 되풀이되는 무늬 길이 (10~100mm) · 폭 5~60mm' : '20 ~ 150mm'}</small></div>
            <button type="button" class="pp-sp-go" id="ppSzGo">📏 이 크기로</button></div>`;
        document.body.appendChild(pop); pop.querySelector('.win-x').onclick = () => pop.remove();
        const mark = () => { const w = +$('ppSzW').value, h = +$('ppSzH').value; pop.querySelectorAll('[data-w]').forEach(b => b.classList.toggle('on', (TP || +b.dataset.w === w) && +b.dataset.h === h)); };
        pop.querySelector('.pp-sz-l').onclick = e => { const b = e.target.closest('[data-w]'); if (!b) return; if (!TP) $('ppSzW').value = b.dataset.w; $('ppSzH').value = b.dataset.h; mark(); };
        pop.querySelector('.pp-sz-c').oninput = mark; mark();
        $('ppSzGo').onclick = async () => {
            const cl = (v, L) => Math.max(L[0], Math.min(L[1], Math.round(+v || 0))), w = cl($('ppSzW').value, LIM[0]), h = cl($('ppSzH').value, LIM[1]);
            if (w === P.tkmm[0] && h === P.tkmm[1]) { pop.remove(); return; }
            const PX = TP ? PXMM_T : PXMM, W2 = Math.round(w * PX), H2 = Math.round(h * PX), has = P.dirty || P.layers.some(l => l.type === 'photo');
            if (has && window.showAsk && !(await showAsk(`📏 ${TP ? '테이프를 <b>폭 ' + h + 'mm · 한 칸 ' + w + 'mm</b>' : '떡메를 <b>' + w + ' × ' + h + 'mm</b>'} 로 바꿀까요?<br><span style="font-size:12px;color:#777;">그린 것은 왼쪽 위 기준 그대로 남아요 · ${W2 < P.W || H2 < P.H ? '작아지는 쪽은 <b>잘려요</b>' : '늘어난 곳은 빈 종이예요'}<br>되돌리기 기록은 비워져요</span>`, '바꾸기', '그대로'))) return;
            P.tkmm = [w, h]; resizePaper(W2, H2, null); pop.remove(); say(TP ? `📏 폭 ${h}mm · 한 칸 ${w}mm 테이프예요` : `📏 ${w} × ${h}mm 떡메예요`, 1800);
        };
    }
    function tkPastePop() {                                                    // 📔 다이어리에 붙여 보기 : 고른 다이어리 펼친 모습 위에 실제 크기 비율로
        let pop = $('ppSpecPop'); if (pop) { pop.remove(); return; }
        commitFloat(); penEnd();
        const L = specList(); if (!L.length) { say('📔 붙여 볼 다이어리가 아직 없어요'); return; }
        const cur = { id: curId() }, all = L.flatMap(g => g.items), TP = P.kind === 'tape';
        let pick = (P.spec && all.find(i => i.id === P.spec.id)) || all.find(i => i.id === cur.id) || all[0];
        const shot = specShot();
        pop = document.createElement('div'); pop.id = 'ppSpecPop'; pop.className = 'pp-pop pp-specpop';
        pop.innerHTML = `<div class="pp-pop-h"><b>📔 다이어리에 붙여 보기</b><button type="button" class="win-x" aria-label="닫기">✕</button></div>
            <div class="pp-sp-b"><div class="pp-sp-l" id="ppSpL">${L.map(g => `<div class="pp-sg"><div class="pp-sg-h"><b>${esc(g.n)}</b><small>${esc(g.mm)}mm</small></div>
                <div class="pp-sg-i">${g.items.map(i => `<button type="button" data-sp="${esc(i.id)}"><i style="background:${esc(i.bd)}"></i>${esc(i.name)}${i.id === cur.id ? '<u>펼친 다이어리</u>' : ''}</button>`).join('')}</div></div>`).join('')}</div>
            <div class="pp-sp-r"><p class="pp-sp-h">${TP ? `🎀 폭 <b>${P.tkmm[1]}mm</b> 테이프를 <b>실제 크기 비율</b>로 붙여 봤어요` : `🧻 <b>${P.tkmm[0]} × ${P.tkmm[1]}mm</b> 떡메 한 장을 <b>실제 크기 비율</b>로 붙여 봤어요`}</p><div class="pp-bkw" id="ppBk"></div><p class="pp-sp-t" id="ppSpT"></p></div></div>`;
        document.body.appendChild(pop); pop.querySelector('.win-x').onclick = () => pop.remove();
        const show = () => {
            const g = L.find(x => x.items.includes(pick)), ph = +String(g.mm).split(/[×x*]/)[1] || 148, pw = +String(g.mm).split(/[×x*]/)[0] || 105;
            pop.querySelectorAll('[data-sp]').forEach(b => b.classList.toggle('on', b.dataset.sp === pick.id));
            let H = 260, W = Math.round(H / pick.r); const WM = Math.min(470, innerWidth - 64); if (W > WM) { W = WM; H = Math.round(W * pick.r); }   /* 📱 폰 = 화면 안으로 */
            const k = H / ph, tw = P.tkmm[0] * k, th = P.tkmm[1] * k;   // 1mm = k px (쪽 높이 기준)
            if (TP) {                                                          // 🎀 오른쪽 쪽에 70mm 쯤 비스듬히 + 왼쪽 쪽 위 모서리에 짧게
                const tu = typeof tapeUrl === 'function' ? tapeUrl({ id: 'pv', name: '', bg: 'none', w: tw, h: th, p: `<image href="${shot}" width="${tw}" height="${th}" preserveAspectRatio="none"/>` }) : '';
                $('ppBk').innerHTML = `<div class="pp-bk b-${pick.b}" style="--bd:${esc(pick.bd)};--pg:${esc(pick.pg)};--w:${W}px;--h:${H}px"><div class="pp-sprd pp-sprd-0"></div><i class="pp-bind"></i>
                    <i class="pp-tpon" style="width:${(70 * k).toFixed(1)}px;height:${th.toFixed(1)}px;left:calc(75% - ${(35 * k).toFixed(1)}px);top:calc(40% - ${(th / 2).toFixed(1)}px);transform:rotate(-8deg);background-image:url(&quot;${tu}&quot;)"></i>
                    <i class="pp-tpon" style="width:${(36 * k).toFixed(1)}px;height:${th.toFixed(1)}px;left:${(12 * k).toFixed(1)}px;top:${(14 * k).toFixed(1)}px;transform:rotate(-38deg);background-image:url(&quot;${tu}&quot;)"></i></div>`;
                $('ppSpT').innerHTML = `<b>${esc(pick.name)}</b> · 한 페이지 ${esc(g.mm)}mm<br>테이프 폭이 한 페이지 세로의 ${Math.round(P.tkmm[1] / ph * 100)}% 쯤이에요`;
                return;
            }
            $('ppBk').innerHTML = `<div class="pp-bk b-${pick.b}" style="--bd:${esc(pick.bd)};--pg:${esc(pick.pg)};--w:${W}px;--h:${H}px"><div class="pp-sprd pp-sprd-0"></div><i class="pp-bind"></i>
                <div class="pp-tkon" style="width:${tw.toFixed(1)}px;height:${th.toFixed(1)}px;left:calc(75% - ${(tw / 2).toFixed(1)}px);top:calc(50% - ${(th / 2).toFixed(1)}px)"><img src="${shot}" alt=""><i class="pp-tktape"></i></div></div>`;   /* 뜯어 붙인 한 장 = 테이프로 (풀칠 띠는 묶음에 남아요) */
            const big = P.tkmm[0] > pw || P.tkmm[1] > ph;
            $('ppSpT').innerHTML = `<b>${esc(pick.name)}</b> · 한 페이지 ${esc(g.mm)}mm<br>` + (big ? '⚠ 떡메가 다이어리 한 페이지보다 커요' : `떡메가 한 페이지의 가로 ${Math.round(P.tkmm[0] / pw * 100)}% · 세로 ${Math.round(P.tkmm[1] / ph * 100)}% 쯤이에요`);
        };
        $('ppSpL').onclick = e => { const b = e.target.closest('[data-sp]'); if (!b) return; pick = all.find(i => i.id === b.dataset.sp) || pick; show(); };
        show();
    }

    window.ppOpen = ppOpen; window.ppClose = ppClose; window.ppDirty = ppDirty; window.ppDiscard = ppDiscard; window.ppEmpty = ppEmpty; window.ppSaveDraft = saveDraft; window.ppSpecList = specList;
    window.ppTourHook = {                                                     // 💡 예시 보기 (js/padtour.js) : 지금 그림은 보관 · 빈 연습 종이 · 끝나면 가져가기 / 그냥 닫기
        get kind() { return P.kind; },                                                                        // 💡 지금 종류 (js/padtour.js 전용 예시)
        get mode() { return P.mode; },                                                                        // 💠 모양 모드 = 모양 예시만 (js/padtour.js · 모션처럼 따로 · 12-20)
        get on() { return !!P.on; }, get busy() { return !!P.tour; },
        begin() { if (!P.on || P.tour) return false; commitFloat(); penEnd(); P.tour = { s0: snapshot(), dirty: P.dirty }; P.sym = false; P.symN = 0; P.dd = null; P.shpSt = -1;
            const pp = P.layers.filter(l => l.type === 'paper'); P.layers = pp; P.flds = []; P.gsel = null; P.fdel = null; P.cur = pp[0] || null; P.hist = []; P.redo = []; P.sel = null; P.many = []; P.pt = null; P.cbOpen = null; P.sbSel = null; P.sbOpen = null; P.cbPart = 'blocks'; P.cbNode = 'root'; P.cbBox = false; P.cbCode = false; P.sbCode = false;
            P.mode = ''; setMode('px'); renderAll(); paintLayers(); paintProps(); return true; },   // ✏️ 늘 새 그림 레이어부터 (이미 그림 모드였으면 종이에 그려졌어요 · 1444)
        end() { const T = P.tour; if (!T) return; commitFloat(); penEnd(); P.tour = null;   // 💡 예시 보기 결과는 버리고 원래 그림으로 (가져가기 없음 · 도련 11-19)
            restoreDraft(T.s0, true); P.hist = []; P.redo = []; P.dirty = T.dirty; },
        layerOf: t => { const l = [...P.layers].reverse().find(q => q.type === t || q[t]); return l ? l.id : null; }
    };
    window.ppTest = () => P; window.ppTest.draft = () => restoreDraft(snapshot(), true); window.ppTest.all = () => { renderAll(); paintLayers(); }; window.ppTest.pic = L => layerPic(L); window.ppTest.sb = (sh, r) => shpBuild(sh, r); window.ppTest.img = L => layerImg(L); window.ppTest.xf = () => xfNow(); window.ppTest.hd = () => shpHandles().map(h => h.h ? h.h.id : h.id); window.ppTest.grH = () => { const C = document.getElementById('ppCv').getBoundingClientRect(); return shpHandles().map(h => [h.id || (h.h && h.h.id), [C.left + h.p[0] / P.W * C.width, C.top + h.p[1] / P.H * C.height]]); }; window.ppTest.hdTr = () => shpHandles().map(h => [h.h ? h.h.id : h.id, !!(h.tr && h.tr.length) || !!h.o]);   // 🕹 지금 조절 틀 (tests/t_xform.py)               // 🧪 시험용 (tests/t_padpaint.py · .pic = 레이어 → 저장 그림 주소 · t_padtrace)
})();

/* 이 파일을 끝까지 문제없이 읽었다는 표시 */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['padpaint'] = true;
