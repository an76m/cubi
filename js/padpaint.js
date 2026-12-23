/* 말랑달콤 다이어리 - js/padpaint.js
   🎨 태블릿 그림판 (도련 11-13 · 1172 · 시안 '그리기시안' 그대로) : 📃 속지부터 · 나중에 떡메 · 마테 · 조각 · 모조지에도 같은 작업대
   - 💻 📲 태블릿 작업대(js/tablet.js #tbWs) 세 칸에 그려요 : 왼쪽 = 가져오기 · 도구 · 도구 설정 · 색 / 가운데 = 종이 · 보기 막대 / 오른쪽 = 레이어 · 고른 것 설정 · 🗄️ 서랍에 넣기
   - 위 = 🖌️ 그림 ↔ ✒️ 곡선 · ↶ ↷
   - 🗂️ 레이어 : 종이(맨 아래 · 하얀 종이 · 꾸미기는 블록 레이어로 · 도련 11-18 종이 꾸미기 창 없앰) · 사진(📎) · 그림 · 곡선 · 🧩 블록(css 공식 기능 · js/cssblocks.js) 섞어서 · 👁 · 🔒 · 섞는 법 · 투명도 · 그린 곳만 칠
   - 🖌️ 그림 = 손으로 쓱쓱 (펜 압력 = 굵기 · 떨림 보정 = 마우스도 매끈) : 브러시(붓 모양 6) · 연필 · 마커 · 에어 · 지우개 · 채우기 · 스포이드 · 올가미 · 옮기기 · 모양 · 글씨 · 확대
   - ✒️ 곡선 = 점을 찍어 그려요 (펜 없이 마우스로도) : 선택 · 점 고치기 · 점 찍기(클릭 = 꺾인 점 · 끌기 = 둥근 점 · 첫 점 = 닫기 · Enter = 끝) · 곡선 · 네모 · 동그라미 · 하트 · 별 · 글씨 · 점 자르기 · 칠하기 · 옮기기 · 🖌 단순화
   - 🌀 그림 → 곡선 (도련 11-29 '트레이싱을 앱 곡선에') : 📥 가져오기 🌀 그림 (하드) · 🖌️ 그림 레이어 → 트레이싱 레이어 (선 + 🎨 페인트 칸 · js/trace_line.js · 그리기 js/paint_render.js · 필요할 때만 불러요)
     페인트 칸 = 선 사이 빈 곳을 표시 자리에서 채워요 (L.paints · 면 점 없음) · 보이지 않는 경계선 (s.h · 색 경계 · 화면엔 안 그려요) · 닿은 점 = 같이 움직여요 (✂️ 점 자르기 = 떼기 · L.loose)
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
    const SW = ['#3d2b33', '#ff5d8f', '#ff9a3c', '#ffd23f', '#5cc98a', '#4aa8ff', '#9b7bff', '#ffffff', '#ffb3c8', '#ffe7a3', '#bfe9d3', '#cfe3ff'];
    const T_PX = [['brush', '🖌️', '브러시'], ['pencil', '✏️', '연필'], ['marker', '🖍️', '마커'], ['air', '💨', '에어'], ['stamp', '⭐', '스탬프'], ['smudge', '👆', '문지르기'], ['erase', '🧽', '지우개'], ['fill', '🪣', '채우기'], ['grad', '🌈', '그라데이션'], ['drop', '💧', '스포이드'], ['lasso', '➰', '올가미'], ['move', '✋', '선택'], ['shape', '⬛', '모양'], ['text', '🔤', '글씨'], ['zoom', '🔍', '확대']];   // ▦ 칸 그림 뺐어요 (도련 12-18 · 도트는 🎬 모션 층 만들기 도트에서)
    const T_IC = { brush: ['pk', 'M4 20c2 0 4-1 4-4l9-9 3 3-9 9c-3 0-4 2-7 1z'], pencil: ['pk', 'M4 20l1-5L16 4l4 4L9 19z M14 6l4 4'], marker: ['pk', 'M7 15l8-8 3 3-8 8z M6 18l-2 2h5'], air: ['pk', 'M8 10h8v10H8z M10 10V6h4v4 M18 4h1 M20 7h1'],
        stamp: ['pc', 'M9 4h6v6l3 3v3H6v-3l3-3z M5 20h14'], smudge: ['pc', 'M9 11V5a2 2 0 014 0v6 M13 9a2 2 0 014 0v4c0 4-3 7-6 7s-5-2-6-5l-1-3a2 2 0 013-1l2 2'], erase: ['pc', 'M4 16l9-9 6 6-7 7H7z M9 11l6 6'],
        fill: ['sk', 'M5 12l6-6 7 7-6 6z M19 14c1 2 2 3 2 4a2 2 0 01-4 0c0-1 1-2 2-4'], grad: ['sk', 'M4 4h16v16H4z M4 20L20 4'], drop: ['sk', 'M14 4l6 6-2 2-6-6z M12 8l-7 7v4h4l7-7'],
        lasso: ['lv', 'M12 4c5 0 8 2 8 5s-4 5-8 5-8-2-8-5 3-5 8-5z M7 13c-1 2 0 4 2 4 1 0 2 1 1 3'], move: ['lv', 'M12 3v18 M3 12h18 M9 6l3-3 3 3 M9 18l3 3 3-3 M6 9l-3 3 3 3 M18 9l3 3-3 3'], shape: ['lv', 'M4 4h9v9H4z M14 17a4 4 0 108 0 4 4 0 10-8 0'],
        text: ['yl', 'M5 6V4h14v2 M12 4v16 M9 20h6'], zoom: ['yl', 'M10 4a6 6 0 110 12 6 6 0 010-12z M15 15l5 5'],
        select: ['lv', 'M5 3l14 8-6 2-2 6z'], direct: ['lv', 'M5 19L19 5 M5 19a2 2 0 100 .1 M19 5a2 2 0 100 .1 M12 12a2 2 0 100 .1'], pen: ['pk', 'M12 3l6 9-6 9-6-9z M12 12v0 M5 21h14'], curve: ['pk', 'M3 17c4-10 8 4 12-4s4-6 6-6'],
        rect: ['sk', 'M4 6h16v12H4z'], ellipse: ['sk', 'M12 5a8 7 0 110 14 8 7 0 010-14z'], heart: ['pc', 'M12 20s-8-5-8-11a4 4 0 018-1 4 4 0 018 1c0 6-8 11-8 11z'], star: ['yl', 'M12 3l3 6 6 1-4.5 4 1 6-5.5-3-5.5 3 1-6L3 10l6-1z'],
        poly: ['sk', 'M12 3l8 5v8l-8 5-8-5V8z'], line: ['pc', 'M5 19L19 5'], arrow: ['pc', 'M4 12h15 M13 6l6 6-6 6'], vtext: ['yl', 'M5 6V4h14v2 M12 4v16 M9 20h6'], paint: ['sk', 'M5 12l6-6 7 7-6 6z M19 14c1 2 2 3 2 4a2 2 0 01-4 0c0-1 1-2 2-4'], vmove: ['lv', 'M8 11V5a1.5 1.5 0 013 0v5 M11 10V4a1.5 1.5 0 013 0v6 M14 10V5a1.5 1.5 0 013 0v7c0 5-3 8-7 8s-5-2-6-4l-2-4a1.5 1.5 0 012.5-1.5L8 13'] };   // 🎨 도구 아이콘 = 색 칸 + 선 그림 (도련 12-14 그림판 UI 시안 A · 없는 도구는 예전 그림 글자)
    const icTile = (k, e) => { const a = T_IC[k]; return a ? `<i class="pp-ti ${a[0]}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${a[1]}"></path></svg></i>` : `<i class="pp-ti">${e}</i>`; };
    const T_VC = [['select', '↖️', '선택'], ['direct', '◦', '점 고치기'], ['pen', '✒️', '점 찍기'], ['curve', '〰️', '곡선'], ['rect', '▭', '네모'], ['ellipse', '◯', '동그라미'], ['heart', '♡', '하트'], ['star', '☆', '별'], ['poly', '⬡', '다각형'], ['line', '╱', '선'], ['arrow', '➝', '화살표'], ['vtext', '🔤', '글씨'], ['paint', '🪣', '칠하기'], ['vmove', '✋', '옮기기']];   // ✂️ 분리 · 🖌 단순화 = ◦ 점 고치기 방법 안으로 (도련 11-29 · 트레이싱 도구와 같게)
    const BRUSH = [['pencil', '연필'], ['round', '둥근 펜'], ['water', '수채'], ['crayon', '크레용'], ['hi', '형광펜'], ['glit', '반짝이'], ['pixel', '픽셀 아트']];
    const STAMPS = [['heart', '💗 하트'], ['star', '⭐ 별'], ['spark', '✨ 반짝'], ['flower', '🌸 꽃'], ['dot', '⚪ 동그라미'], ['drop', '💧 물방울']];   // ⭐ 스탬프 붓 (도련 11-18)
    const BLEND = [['source-over', '보통'], ['multiply', '곱하기'], ['screen', '밝게'], ['overlay', '겹치기'], ['darken', '어두운 쪽'], ['lighten', '밝은 쪽'], ['color-dodge', '닷지'], ['soft-light', '부드럽게'], ['difference', '차이'], ['hue', '색상만'], ['color', '색만']];   // 🧩 css 섞는 법 모두 (도련 11-18)
    const TAG = { paper: ['pp', '종이'], photo: ['ph', '사진'], px: ['px', '그림'], vec: ['vc', '곡선'], css: ['cb', 'CSS'], svg: ['sv', 'SVG'], mo: ['mo', '모션'], fx: ['fx', '필터'] };
    const P = {};                                                                // 지금 그림판
    let uid = 1;
    const mkCv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    const say = (t, ms) => { const b = $('ppSay'); if (!b) return; b.textContent = t; b.classList.add('on'); clearTimeout(b._t); b._t = setTimeout(() => b.classList.remove('on'), ms || 1800); };
    const hexRgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
    const rgbHex = (r, g, b) => '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
    const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

    /* ================= 열기 · 닫기 ================= */
    function ppOpen(o) {
        if (P.on) ppClose();                                                  // 🐞 두 번 열려도 막대 · 단축키가 겹치지 않게 (도련 11-14 : 위 막대가 두 벌 → 끼워 보기가 열리자마자 닫혔어요)
        const TPD = o.kind === 'tape', TKD = o.kind === 'tk' || TPD, PX = TPD ? PXMM_T : PXMM;   // 🧻 떡메 · 🎀 테이프 = 실제 크기(mm)로 (도련 11-14 · 테이프 tkmm = [한 칸 길이, 폭])
        const tkmm = (o.draft && Array.isArray(o.draft.tkmm) && o.draft.tkmm) || o.tkmm || (TPD ? TAPE_MM0 : TK_MM0);
        const SZ = o.kind === 'seal' ? SEAL_SZ[(o.draft && o.draft.sz) || o.sz || 'tall'] || SEAL_SZ.tall : o.kind === 'paper' ? PAPER_SZ[(o.draft && o.draft.sz) || o.sz || 'tall'] || PAPER_SZ.tall : o.kind === 'piece' ? ['조각', PIECE_PX, PIECE_PX] : null;   // 🏷️ 씰 시트 규격
        const W = (o.draft && +o.draft.W) || (SZ ? SZ[1] : TKD ? Math.round(tkmm[0] * PX) : o.W || 900), H = (o.draft && +o.draft.H) || (SZ ? SZ[2] : TKD ? Math.round(tkmm[1] * PX) : o.H || 1395);   // 💾 이어서 = 저장할 때 종이 크기 그대로 (📐 규격)
        Object.assign(P, { on: true, savedAt: 0, o, kind: o.kind || 'leaf', /* 🎬 6개 종류 모두 움직일 수 있어요 (도련 12-17 · 예전 P.still 로 막던 것 모두 없앰) */ pcs: ((o.draft && o.draft.pcs) || []).slice(0, 4), sz: (o.draft && o.draft.sz) || o.sz || 'tall', W, H, spec: (o.draft && o.draft.spec) || specNow(), tkmm: tkmm.slice(), glue: (o.draft && o.draft.glue) || '', wrap: TPD, layers: [], cur: null, mode: 'px', tool: 'brush', brush: 'round', size: 8, op: .9, soft: .45, stab: .6,
            vsw: 6, vround: 12, color: '#ff5d8f', recent: ['#4aa8ff', '#ffd23f', '#5cc98a'], hsv: [340, .64, 1], z: 1, px: 0, py: 0, base: 1, grid: false, sym: false,
            hist: [], redo: [], sel: null, many: [], addSel: false, cut: null, cutImg: null, symN: 0, adj: null, pt: null, pen: null, lasso: null, fl: null, drag: null, shapeK: 'rect', shapeFill: false, dirty: false, keyOn: true });
        lagWatch(true);   // 🌡 ⚡ 모양 버벅 기록 (gsPaint 위 · ⚡ 모양을 쓸 때만 적어요)
        P.two = !!(o.draft && o.draft.two); P.shm = (o.draft && +o.draft.shm) || 148;
        if (!o.draft && P.kind === 'leaf' && P.spec && P.spec.r > 0) P.H = Math.round(P.W * leafR(P.spec.r));   // 📐 새 종이 = 지금 펼친 다이어리 한 쪽 규격 (📖 양쪽 = 펼친 두 쪽)
        if (o.draft) { buildUI(); fit(); restoreDraft(o.draft); moPre(); P.savedAt = +o.draft.at || 0; tmpShow(); }
        else {
            const paper = addLayer('paper', '종이', { lock: true, mk: P.kind !== 'tape' || !(o.bg || o.mk) ? paperMk('diary') : Object.assign({ bg: o.bg || '#ffffff' }, o.mk || {}) });   // 🧵 새 종이 기본 = 📒 다이어리 페이지 (도련 12-14 '새 종이 = 기본 종이를 다이어리로' · 속지 · 씰 · 떡메 · 모조지 모두) · 🎀 테이프만 예전 그대로 (띠 색)
            P.cur = paper;   // 처음 = 종이만 (도련 12-15 '쓸지 안 쓸지 모르는 레이어가 미리 채워져 있는 건 별로') · 그리기 시작하면 그 레이어가 생겨요
            buildUI(); paperPaint(paper); fit(); uiPaintAll('새로'); moPre();
        }
        requestAnimationFrame(() => realSize(true)); setTimeout(uiHeal, 450); setTimeout(uiHeal, 1500);   // 🛟 칸이 비어 있으면 다시 그려요                         // 🧻 떡메 · 📃 속지 = 처음엔 실제 크기(100%)로 보여요 (화면에 다 들어가면 · 아니면 맞춤)
        window.addEventListener('resize', rszOn);   // 창 크기 = P.ro (js/paperview.js watch) 가 종이 크기 그대로 document.addEventListener('keydown', onKey);
    }
    const rszOn = () => { if (P.rszPlace) P.rszPlace(); };
    /* 🛟 화면 칸 한꺼번에 (도련 12-20 '도안앱에 들어갔을 때 메뉴 · 종이가 안 보여요 · 나갔다 들어오면 보여요') : 하나씩 따로 (하나가 실패해도 나머지는 그려요) · 💠 모양 엔진이 없으면 ✒️ 곡선으로 */
    function uiPaintAll(tag) {
        if (isShp() && !window.ShapeKit) { P.mode = 'vec'; P.tool = 'select'; }
        [modeBtns, paintTools, () => setColor(P.color), renderAll, paintLayers, paintProps].forEach(f => { try { f(); } catch (e) { console.error('🛟 그림판 화면', tag, e); } });
    }
    function uiHeal() {                                                         // 🛟 열고 잠시 뒤 = 도구 · 레이어 칸이 비었으면 다시 (한 번 더 맞추기도)
        if (!P.on || P.mo) return; { const R = document.getElementById('moRoot'); if (R && !R.hidden) { R.hidden = true; console.warn('🛟 모션 칸이 아닌데 모션이 보여서 숨겼어요'); } } const T = $('ppTools'), Ly = $('ppLy'); if (!T || !Ly) return;
        if (!T.children.length || !Ly.children.length || !$('ppToolT').textContent) { console.warn('🛟 그림판 칸이 비어서 다시 그려요'); try { fit(); } catch (e) { console.error(e); } uiPaintAll('다시'); }
    }
    function ppClose() {
        if (!P.on) return; P.on = false; lagWatch(false); if (window.ppBridge) ppBridge.close();   // 👣 징검다리 창도 같이 닫아요
        window.removeEventListener('resize', rszOn); if (P.ro) { P.ro.disconnect(); P.ro = null; } document.removeEventListener('keydown', onKey);
        document.querySelectorAll('.pp-rsz').forEach(x => x.remove()); P.rszPlace = null;
        const x = $('ppBarX'); if (x) x.remove();
        const pop = $('ppPop'); if (pop) pop.remove();
        const mo = $('moRoot'); if (mo) { mo.hidden = true; if (mo.parentElement) mo.parentElement.classList.remove('pp-mo-on'); const ws = mo.closest('#tbWs'); if (ws) ws.classList.remove('pp-mo-on'); } P.mo = false; P.moL = null; { const c = document.querySelector('#moRoot .pp-rbox'); if (c) c.remove(); document.querySelectorAll('.pp-rbox-ph').forEach(x => x.remove()); P.lyHome = null; }   // 🎬 모션 칸도 닫아요 (모션은 이 기기에 저절로 기억 · 다음에 그대로)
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
            : L.type === 'css' ? !((L.blocks || []).length || (L.kids || []).length) : L.type === 'mo' ? !L.mo : false);
    }

    /* ================= 레이어 ================= */
    function addLayer(type, name, extra, at) {
        const L = Object.assign({ id: uid++, type, name, vis: true, lock: false, op: 1, blend: 'source-over', aLock: false, cv: mkCv(P.W, P.H), shapes: [], dirtyV: true }, extra || {});
        if (type === 'vec' || type === 'css' || type === 'svg') L.cache = mkCv(P.W, P.H);
        if (type === 'svg' && !L.els) L.els = [];                             // 🌀 svg 블록 레이어 = 모양 목록 (js/svgblocks.js)
        if (type === 'css') { if (!L.kids) L.kids = []; if (!L.cls) L.cls = {}; if (!L.pfl) L.pfl = []; if (!L.pfn) L.pfn = []; if (!L.blocks) L.blocks = [];   /* 🧩 빈 상자부터 (미리 넣는 바탕색 없음 · 도련 11-24 · 1445) */ if (!L.pb) L.pb = []; if (!L.pa) L.pa = []; if (!L.box) L.box = { x: .15, y: .15, w: .7, h: .7 }; if (L.text == null) L.text = ''; }   // 🧩 블록 레이어 = 상자 하나 + 블록 + 상자 안 글자 (js/cssblocks.js)
        if (at == null) { const i = P.cur ? P.layers.indexOf(P.cur) + 1 : P.layers.length; P.layers.splice(i, 0, L); } else P.layers.splice(at, 0, L);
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
        if (L.paints && L.paints.length) { const f = trFills(L); if (f) x.drawImage(f, 0, 0, P.W, P.H); }   // 🎨 페인트 칸 = 선 밑에 먼저
        L.shapes.forEach(s => drawShape(x, s)); L.dirtyV = false; L._ver = (L._ver || 0) + 1;   // 🔍 화면 공간 그림(layerHi)이 다시 그려요
    }
    /* ================= 🌀 그림 → 곡선 (트레이싱 · 도련 11-29) ================= */
    const TR_M = { line: '✒️ 선', both: '✒️🎨 선 + 면', plain: '🎨 면' };   // 🌀 트레이싱 세 가지 (도련 12-01 '선 · 선+면 · 면' · 🤖 자동은 뺐어요 · 처음 = ✒️ 선 · 어느 방법이든 그림은 그대로 · 점 두는 곳만 달라요) · line = TraceLine only · both = TraceLine · plain = Trace1.run
    const trNeed = () => jsNeed('trace');   // 🌀 엔진 한 벌 = 쓸 때만 (js/util.js JS_LAZY trace · 도구/AI도구/그림트레이싱 html 도 이 파일을 넣어요)
    const pathD = s => { const a = s.pts; if (!a.length) return ''; const P2 = q => `${n1(q.x)} ${n1(q.y)}`, seg = (u, v) => `C${P2(u.ho || u)} ${P2(v.hi || v)} ${P2(v)}`; let d = 'M' + P2(a[0]); for (let i = 1; i < a.length; i++) d += seg(a[i - 1], a[i]); if (a.length === 1) d += 'l0 0'; if (s.closed && a.length > 1) d += seg(a[a.length - 1], a[0]) + 'Z'; return d; };
    function trDoc(L) {                                                         // 트레이싱 레이어 → 그림 json (선 = 막 · 페인트 표시) · 화면 칠 · 저장 svg 칠이 같이
        const lines = []; L.shapes.forEach(s => { if (s.k !== 'path' || !s.pts.length) return; if (s.h) lines.push({ d: pathD(s), h: 1 }); else if (s.stroke && s.sw > 0) lines.push(Object.assign({ d: pathD(s), w: s.sw }, s.z ? { z: 1 } : {})); });
        return { lines, paints: L.paints || [] };
    }
    function trFills(L) {                                                       // 🎨 선 (보이는 · 보이지 않는) 을 막으로 · 표시 자리에서 채우기 (js/paint_render.js) · 끄는 동안 = 반 크기
        if (!window.PaintRender) { trNeed().then(() => { P.layers.forEach(l => { if (l.paints) l.dirtyV = true; }); renderAll(); }).catch(() => {}); return null; }
        const lines = trDoc(L).lines;
        const half = !!(P.drag && (P.drag.anchor || P.drag.smove || P.drag.vmoveAll || P.drag.handle || P.drag.manyMove)), k = half ? .5 : 1, key = k + JSON.stringify([lines, L.paints]);
        if (L._fk === key && L._fc) return L._fc;
        const W = Math.round(P.W * k), H = Math.round(P.H * k), doc = { lines, paints: L.paints }, c = L._fc && L._fc.width === W && L._fc.height === H ? L._fc : mkCv(W, H);
        c.getContext('2d').putImageData(half ? PaintRender.fills(doc, W, H, k) : PaintRender.fillsAA(doc, W, H, k, 2), 0, 0); L._fc = c; L._fk = key; return c;
    }
    function trShapes(doc, k, ox, oy) {                                         // 그림 json (선 · 페인트) → 곡선 모양 (점 + 손잡이 · 종이 좌표)
        const T = (x, y) => ({ x: ox + x * k, y: oy + y * k }), out = [];
        for (const l of doc.lines) {
            const t = l.d.match(/[MmLlCcZz]|-?\d+\.?\d*/g) || []; let i = 0, cmd = '', cx = 0, cy = 0, sh = null;
            const num = () => +t[i++], isN = () => i < t.length && !/[a-z]/i.test(t[i]);
            const fin = () => { if (!sh) return; const a = sh.pts; if (a.length === 1) a.push({ x: a[0].x + .01, y: a[0].y, hi: null, ho: null, sm: false });   /* 점 하나 = 아주 짧은 선 (둥근 끝 = 동그라미) */ if (sh.closed && a.length > 1) { const z = a[a.length - 1]; if (Math.hypot(z.x - a[0].x, z.y - a[0].y) < .01) { a[0].hi = z.hi; a.pop(); } } if (a.length) out.push(sh); sh = null; };
            while (i < t.length) {
                if (/[a-z]/i.test(t[i])) { cmd = t[i++]; if (/z/i.test(cmd) && sh) { sh.closed = true; fin(); } continue; }
                const rel = cmd === cmd.toLowerCase(), C = cmd.toUpperCase(), bx = rel ? cx : 0, by = rel ? cy : 0;
                if (C === 'M') { fin(); cx = bx + num(); cy = by + num(); sh = l.h ? { k: 'path', h: 1, pts: [], closed: false, fill: null, stroke: null, sw: 0, op: 1, cap: 'round' } : Object.assign({ k: 'path', pts: [], closed: false, fill: null, stroke: l.c, sw: +(l.w * k).toFixed(2), op: 1, cap: 'round', dash: false }, l.z ? { z: 1 } : {}); sh.id = uid++; sh.tr = 1; const q = T(cx, cy); sh.pts.push({ x: q.x, y: q.y, hi: null, ho: null, sm: false }); cmd = rel ? 'l' : 'L'; continue; }
                if (!sh || !isN()) { i++; continue; }
                const a = sh.pts[sh.pts.length - 1];
                if (C === 'L') { cx = bx + num(); cy = by + num(); const q = T(cx, cy); if (Math.hypot(q.x - a.x, q.y - a.y) < .01 && sh.pts.length === 1) continue; sh.pts.push({ x: q.x, y: q.y, hi: null, ho: null, sm: false }); continue; }
                if (C === 'C') { const c1 = T(bx + num(), by + num()), c2 = T(bx + num(), by + num()); cx = bx + num(); cy = by + num(); const q = T(cx, cy); a.ho = c1; sh.pts.push({ x: q.x, y: q.y, hi: c2, ho: null, sm: true }); continue; }
                i++;
            }
            fin();
        }
        return out;
    }
    function trFaces(svg, k, ox, oy) {                                         // 🖼 그림 그대로 (Trace1.run svg) → 곡선 면 모양 · 색마다 path · 구멍 = 빼기 그룹 (바깥 − 구멍)
        const T = (x, y) => ({ x: ox + x * k, y: oy + y * k, hi: null, ho: null, sm: false }), out = [];
        const area = a => { let A = 0; for (let i = 0; i < a.length; i++) { const p = a[i], q = a[(i + 1) % a.length]; A += p.x * q.y - q.x * p.y; } return A / 2; };
        const samp = a => a.flatMap((u, i) => { const v = a[(i + 1) % a.length], c1 = u.ho || u, c2 = v.hi || v; return [0, .25, .5, .75].map(t => { const m = 1 - t; return { x: m * m * m * u.x + 3 * m * m * t * c1.x + 3 * m * t * t * c2.x + t * t * t * v.x, y: m * m * m * u.y + 3 * m * m * t * c1.y + 3 * m * t * t * c2.y + t * t * t * v.y }; }); });   // 곡선을 점으로 (넓이 · 안쪽 재기)
        const inside = (p, a) => { let c = false; for (let i = 0, j = a.length - 1; i < a.length; j = i++) if ((a[i].y > p.y) !== (a[j].y > p.y) && p.x < (a[j].x - a[i].x) * (p.y - a[i].y) / (a[j].y - a[i].y) + a[i].x) c = !c; return c; };
        for (const m of svg.matchAll(/<path fill="(#[0-9a-fA-F]{6})" d="([^"]+)"/g)) {
            const col = m[1], t = m[2].match(/[MmLlCcZz]|-?\d+\.?\d*/g) || [], subs = []; let i = 0, cmd = '', cx = 0, cy = 0, sx = 0, sy = 0, sh = null;
            const num = () => +t[i++], isN = () => i < t.length && !/[a-z]/i.test(t[i]);
            const fin = () => { if (!sh) return; const a = sh.pts, z = a[a.length - 1]; if (a.length > 1 && Math.hypot(z.x - a[0].x, z.y - a[0].y) < .01) { a[0].hi = z.hi; a[0].sm = z.sm; a.pop(); } if (a.length >= 2) { sh.poly = samp(a); sh.A = area(sh.poly); if (Math.abs(sh.A) > .5) subs.push(sh); } sh = null; };
            while (i < t.length) {
                if (/[a-z]/i.test(t[i])) { cmd = t[i++]; if (/z/i.test(cmd)) { fin(); cx = sx; cy = sy; } continue; }
                const rel = cmd === cmd.toLowerCase(), C = cmd.toUpperCase(), bx = rel ? cx : 0, by = rel ? cy : 0;
                if (C === 'M') { fin(); cx = sx = bx + num(); cy = sy = by + num(); sh = { pts: [T(cx, cy)] }; continue; }
                if (!sh || !isN()) { i++; continue; }
                const a = sh.pts[sh.pts.length - 1];
                if (C === 'L') { cx = bx + num(); cy = by + num(); sh.pts.push(T(cx, cy)); continue; }
                if (C === 'C') { const c1 = T(bx + num(), by + num()), c2 = T(bx + num(), by + num()); cx = bx + num(); cy = by + num(); a.ho = { x: c1.x, y: c1.y }; sh.pts.push(Object.assign(T(cx, cy), { hi: { x: c2.x, y: c2.y }, sm: true })); continue; }
                i++;
            }
            fin(); if (!subs.length) continue;
            const big = subs.reduce((a, b) => Math.abs(b.A) > Math.abs(a.A) ? b : a), sg = Math.sign(big.A), outs = subs.filter(x => Math.sign(x.A) === sg), holes = subs.filter(x => Math.sign(x.A) !== sg);
            outs.forEach(o => o.holes = []);
            const box = a => [Math.min(...a.map(p => p.x)), Math.min(...a.map(p => p.y)), Math.max(...a.map(p => p.x)), Math.max(...a.map(p => p.y))];
            subs.forEach(x => { x.b = box(x.poly); x.c = { x: x.poly.reduce((t, p) => t + p.x, 0) / x.poly.length, y: x.poly.reduce((t, p) => t + p.y, 0) / x.poly.length }; });
            holes.forEach(h => {                                                  // 구멍 = 그걸 감싼 가장 작은 바깥 (상자 안 · 가운데 점이 안 · 점 사이 곡선이라 꼭짓점 근처는 상자로만)
                const inBox = outs.filter(o => o.b[0] <= h.b[0] + .5 && o.b[1] <= h.b[1] + .5 && o.b[2] >= h.b[2] - .5 && o.b[3] >= h.b[3] - .5).sort((a, b) => Math.abs(a.A) - Math.abs(b.A));
                const o = inBox.find(o => inside(h.c, o.poly)) || inBox[0] || outs.filter(o => inside(h.c, o.poly)).sort((a, b) => Math.abs(a.A) - Math.abs(b.A))[0]; if (o) o.holes.push(h);
            });
            const face = x => Object.assign(V0(), { k: 'path', pts: x.pts, closed: true, fill: col, stroke: null, sw: 0, op: 1 });   // 점 2개 닫힌 면 = 동그라미 (그림판이 그려요)
            for (const o of outs) out.push(o.holes.length ? Object.assign(V0(), { k: 'group', bop: 'sub', items: [face(o), ...o.holes.map(face)], fill: col, grad: null, stroke: null, op: 1 }) : face(o));
        }
        return out;
    }
    /* ================= 💠 모양 (도련 12-20 '곡선 · 모션 사이 · 완성 모양 말고 원리 부품을 쌓아서 · 초등부터 대학 수학까지 · 사람이 쓰기 좋게 · 재미있게') =================
       - 계산 = js/shapekit.js (ShapeKit) : 쌓은 차례 → 거리장 → 경계 고리 · 여기 = 화면 · 손길 · ✒️ 곡선 모양으로 굳히기 (trFaces = 구멍은 빼기 그룹)
       - 💠 모양 레이어 = 곡선 레이어 + L.shp (＋ 모양 단추 · 이름 '모양 N' · 그리기 · 저장 · 도안완료는 곡선 그대로)
       - 모양 = 그 레이어의 모양 하나 (여러 조각 = 묶음 그룹) + s.sh = { steps, ox, oy, s = 전체 크기, r = 전체 돌리기, c, line } (차례를 늘 같이 저장 · 💠 에서 다시 고쳐요)
       - 종이 위 손잡이 = 펼친 단계의 점 (🟡 자리 · 🟢 크기 · 🔵 각도 · 🩷 그 밖 · ShapeKit hd) + 모양 전체 (↘ 크기 · ⟳ 돌리기) · 모션 알갱이처럼 끌어서
       - 좌표 = 종이 짧은 쪽 = 300 칸 (shpU) · 가운데 = 종이 가운데 + ox · oy
       - ✒️ 곡선 모드에서 점을 고쳐도 되지만 💠 에서 차례를 다시 바꾸면 차례대로 새로 그려요 (점 고친 것은 사라져요)
       - 🎓 예시 = 위 막대 예시 보기 (js/padtour.js · ShapeKit.REC) · 시험 tests/t_shape.py */
    const COL_BASE = ['#ff8fc2', '#ffd23f', '#3dbb7a', '#4a7cf0', '#9b7cf2', '#ff8a3d', '#ff6f7d', '#a8d8ff', '#ffffff', '#6b4438'];   // 🎨 기본 색 열 + 🎨 마음대로 (도련 12-21 '나열된 색이 너무 많아')
    function colRow(at, cur, pre) { const c = String(cur || '').toLowerCase(), ex = c && !COL_BASE.includes(c) ? [c] : [], hx = /^#[0-9a-f]{6}$/.test(c) ? c : '#ff8fc2';
        return `<div class="pp-shcol pp-colrow">${pre || ''}${COL_BASE.concat(ex).map(q => `<i data-${at}="${q}" class="${q === c ? 'on' : ''}" style="background:${q}"></i>`).join('')}<label class="pp-colx" title="🎨 마음대로 고르기"><input type="color" data-colx="${at}" value="${hx}"><span>🎨</span></label></div>`; }
    window.ppColBase = COL_BASE;
    const shpU = () => Math.min(P.W, P.H) / 300, SHP_COLS = ['#ff8fc2', '#ffd23f', '#3dbb7a', '#4a7cf0', '#9b7cf2', '#ff8a3d', '#7fdcc0', '#ff6f7d', '#a8d8ff', '#f7e7c6', '#ffffff', '#6b4438', '#8f9a5a', '#f6d6dc', '#d4f0e2', '#f7a8cc', '#e8b850', '#8fb4d4', '#f39a7a', '#bcc29a', '#b7c9e2', '#b8323f', '#f9cdd4', '#f29aab', '#e8443a'];   // + 연파랑회색 · 진한 빨강 · 깅엄 연분홍 · 깅엄 분홍 · 토마토 (패턴 예시 · 12-20)   // 🌿 올리브 · 🌸 연분홍 (빈티지 꽃 틀 예시) · 연민트 · 딸기 · 겨자 · 바랜 파랑 · 살구 · 세이지 (딸기 · 꼬불 줄기 패턴 예시 · 12-20)
    const isShp = () => P.mode === 'shp' || P.mode === 'pat' || P.mode === 'gshp' || P.mode === 'gpat', kitNow = () => P.mode === 'pat' || P.mode === 'gpat' ? 'pat' : 'shp', isG = () => P.mode === 'gshp' || P.mode === 'gpat', shpM = m => m === 'shp' || m === 'pat' || m === 'gshp' || m === 'gpat';   // ⚡ 모양 = 셰이더 모양 (js/glshape.js · 12-23 · 지금 💠 모양은 그대로)   // 🔲 패턴 = 모양과 같은 틀 (부품 · 레이어만 달라요 · 12-20)
    const shpOf = s => s && s.sh ? s : null, shpLy = L => !!(L && L.type === 'vec' && (kitNow() === 'pat' ? L.pat : L.shp) && !L.gsh === !isG()), shpCur = () => isShp() && P.cur && P.cur.type === 'vec' && P.cur.shapes.includes(P.sel) ? shpOf(P.sel) : null;
    const shpFL = sh => sh.fl || 'fill';   // ✒️ 면 · 선 · 면 + 선
    const shpDark = h => { const n = parseInt(h.slice(1), 16); return '#' + [n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(v * .65).toString(16).padStart(2, '0')).join(''); };
    const shpIc = (d, tone) => `<i class="pp-ti ${tone}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"></path></svg></i>`;
    const SHP_LV = { 초: '초등', 중: '중학', 고: '고등', 대: '대학' };
    /* 모양 좌표 ↔ 종이 px (전체 크기 s · 돌리기 r · 자리 ox oy) */
    const shpSX = sh => sh.sx != null ? sh.sx : 1, shpSY = sh => sh.sy != null ? sh.sy : 1;   // 🕹 모양 전체 가로 · 세로 배
    function shpToPx(sh, q) { const u = shpU(), r = (sh.r || 0) * Math.PI / 180, c = Math.cos(r), n = Math.sin(r), X = q[0] * shpSX(sh), Y = q[1] * shpSY(sh); return [P.W / 2 + (sh.ox + X * c - Y * n) * u, P.H / 2 + (sh.oy + X * n + Y * c) * u]; }
    function shpFromPx(sh, p) { const u = shpU(), r = (sh.r || 0) * Math.PI / 180, c = Math.cos(r), n = Math.sin(r), x = (p[0] - P.W / 2) / u - sh.ox, y = (p[1] - P.H / 2) / u - sh.oy; return [(x * c + y * n) / shpSX(sh), (-x * n + y * c) / shpSY(sh)]; }
    function shpBuild(sh, rough) {                                              // 차례 → 곡선 모양 하나 (조각 여러 개 = 묶음 그룹 · 구멍 = 빼기 그룹)
        if (sh.gpu) return Object.assign(V0(), { k: 'gsh', sh, fill: sh.c, stroke: null });   // ⚡ 모양 = 곡선 없이 레시피 그대로 (그림은 vecPaint 가 셰이더로)
        const K = window.ShapeKit, u = shpU(), sx = shpSX(sh), sy = shpSY(sh); if (K) Object.assign(K.CTX, { x0: (-P.W / 2 / u - sh.ox) / sx, y0: (-P.H / 2 / u - sh.oy) / sy, x1: (P.W / 2 / u - sh.ox) / sx, y1: (P.H / 2 / u - sh.oy) / sy });   // 🔲 종이 칸 (종이 가득 · 테두리 · 이음새 없이)
        if (K) K.CTX.src = shpSrcJ;   // 💠 모양 가져오기 (패턴 조각)
        const F0 = K && K.compile(sh.steps, { one: sh.one }), r = (sh.r || 0) * Math.PI / 180, c = Math.cos(r), n = Math.sin(r);
        const F = F0 && (sx !== 1 || sy !== 1 || r) ? (x, y) => F0((x * c + y * n) / sx, (-x * n + y * c) / sy) * Math.min(sx, sy) : F0, cx = P.W / 2 + sh.ox * u, cy = P.H / 2 + sh.oy * u;
        let items = [];
        const cols = sh.cols && sh.cols.length > 1 && F0 && F0.col ? sh.cols : null, pd = Ls => 'M' + Ls.map(l => l.map(q => (cx + q[0] * u).toFixed(1) + ' ' + (cy + q[1] * u).toFixed(1)).join('L') + 'Z').join('M');
        const PCS = K && F0 && K.pcs(sh.steps), PCOL = !PCS && !sh.cols && K && F0 && K.pcols(sh.steps);
        if (PCS) { const CL = sh.cols || [sh.c];   // 🎨 조각 색 = 색마다 따로 그려 차례로 겹쳐요 (딸기 몸통 → 잎 → 씨 · 12-20)
            PCS.forEach(pc => { const G0 = K.compile(sh.steps, { one: sh.one, pc }); if (!G0) return; const G = sx !== 1 || sy !== 1 || r ? (x, y) => G0((x * c + y * n) / sx, (-x * n + y * c) / sy) * Math.min(sx, sy) : G0;
                const Ls = K.loops(G, -cx / u - 2, -cy / u - 2, (P.W - cx) / u + 2, (P.H - cy) / u + 2, rough ? 3.2 : 1.6); if (Ls.length) items = items.concat(trFaces(`<svg><path fill="${CL[Math.min(pc, CL.length - 1)]}" d="${pd(Ls)}"/></svg>`, 1, 0, 0)); }); }
        else if (PCOL) PCOL.forEach(cl => { const G0 = K.compile(sh.steps, { one: sh.one, pcol: cl }); if (!G0) return; const G = sx !== 1 || sy !== 1 || r ? (x, y) => G0((x * c + y * n) / sx, (-x * n + y * c) / sy) * Math.min(sx, sy) : G0;   // 🎨 부품 색 = 색마다 따로 그려 차례로 (💠 모양 · 12-21)
            const Ls = K.loops(G, -cx / u - 2, -cy / u - 2, (P.W - cx) / u + 2, (P.H - cy) / u + 2, rough ? 3.2 : 1.6); if (Ls.length) items = items.concat(trFaces(`<svg><path fill="${cl || sh.c}" d="${pd(Ls)}"/></svg>`, 1, 0, 0)); });
        else if (F && cols) { const Fc = F === F0 ? F0 : Object.assign(F, { col: (x, y, n) => F0.col((x * c + y * n0) / sx, (-x * n0 + y * c) / sy, n) }), n0 = n;   // 🎨 여러 색 = 색 번호마다 따로 (도련 12-20 패턴)
            K.loopsMulti(Fc, cols.length, -cx / u - 2, -cy / u - 2, (P.W - cx) / u + 2, (P.H - cy) / u + 2, rough ? 3.2 : 1.6).forEach((Ls, k) => { if (Ls.length) items = items.concat(trFaces(`<svg><path fill="${cols[k]}" d="${pd(Ls)}"/></svg>`, 1, 0, 0)); }); }
        else if (F) { const Ls = K.loops(F, -cx / u - 2, -cy / u - 2, (P.W - cx) / u + 2, (P.H - cy) / u + 2, rough ? 3.2 : 1.6);
            if (Ls.length) items = trFaces(`<svg><path fill="${sh.c}" d="${pd(Ls)}"/></svg>`, 1, 0, 0); }
        const fl = shpFL(sh), ln = fl === 'fill' ? { stroke: null, sw: 0 } : { stroke: sh.lc || shpDark(sh.c), sw: Math.max(.5, (sh.lw || 2) * u) }, gr0 = sh.gr && !cols && !PCS && !PCOL ? grAbs(sh, items) : null, gr = (sh.pg || sh.ps) && !cols && !PCS && !PCOL ? { k: 'pearl', base: gr0, g: sh.pg || 0, s: sh.ps || 0, c2: gr0 && gr0.c2, mid: gr0 && gr0.mid, box: grBox(items) } : gr0, deco = s => { if (s.fx) return; if (s.k === 'path') { Object.assign(s, ln, { cap: 'round' }); if (sh.op != null && sh.op < 1) s.op = sh.op; if (fl === 'line') s.fill = null; else if (gr) s.grad = gr; } else if (s.items && s.bop === 'none') s.items.forEach(deco); };   // ✒️ 면 · 선 · 면 + 선 (선 = 모양 둘레 · 색 · 두께 · 도련 12-20)
        items.forEach(deco);
        if (F && (sh.sd || sh.gl)) { const X0 = -cx / u - 2, Y0 = -cy / u - 2, X1 = (P.W - cx) / u + 2, Y1 = (P.H - cy) / u + 2, S0 = rough ? 3.2 : 1.6, fx = it => { it.fx = 1; it.stroke = null; it.sw = 0; return it; };   // 🌑 그림자 · ✨ 광택 (도련 12-21 '스티커 느낌 한 번에')
            if (sh.gl) { const g = sh.gl, Ls = K.loops((x, y) => Math.max(F(x, y), -F(x, y - g)) + g * .12, X0, Y0, X1, Y1, S0); if (Ls.length) trFaces(`<svg><path fill="#ffffff" d="${pd(Ls)}"/></svg>`, 1, 0, 0).forEach(it => { fx(it).op = .55; items.push(it); }); }
            if (sh.sd) { const a = (sh.sa == null ? 45 : sh.sa) * Math.PI / 180, ddx = Math.cos(a) * sh.sd, ddy = Math.sin(a) * sh.sd, Ls = K.loops((x, y) => F(x - ddx, y - ddy), X0, Y0, X1, Y1, S0); if (Ls.length) items = trFaces(`<svg><path fill="${shpDark(sh.c)}" d="${pd(Ls)}"/></svg>`, 1, 0, 0).map(it => { fx(it).op = .45; return it; }).concat(items); } }
        if (!rough && kitNow() !== 'pat') { const bl = shpBlendFrom(sh); if (bl.length) items = bl.concat(items); }   // 🔀 블렌드 = 앞 모양 → 이 모양 사이 장들 (맨 아래)
        const h = items.length === 1 ? items[0] : Object.assign(V0(), { k: 'group', bop: 'none', items, fill: sh.c, grad: null, stroke: null, op: 1 });
        h.sh = sh; return h;
    }
    let shpFT = 0; const SHP_RF = [], SHP_MS = new WeakMap();   // 곱게 그린 시간 (모양 차례마다)   // 성기게 그린 것 (잠깐 뒤 곱게)

    /* 🌈 그라데이션 (모양 단위 sh.gr → 종이 px s.grad) · lin = 시작 a · 끝 b · 반반 mid / rad = 가운데 c · 크기 r · 빛 f · 빛 크기 fr / free = 색 점 여럿 (도련 12-20 '그라데이션 손잡이') */
    const grHex = h => { const n = parseInt(String(h || '#ffffff').slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }, grMix = (a, b, t) => { const A = grHex(a), B = grHex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
    function grFoc(g) { const fr = Math.min(g.fr || 0, g.r * .9), d = [g.f[0] - g.c[0], g.f[1] - g.c[1]], l = Math.hypot(...d), mx = Math.max(0, g.r * .98 - fr); return { fr, f: l > mx && l > 0 ? [g.c[0] + d[0] * mx / l, g.c[1] + d[1] * mx / l] : g.f }; }   // 🌈 반반 (초점) 은 늘 원 안에 (원 밖이면 원뿔이 되어 모양 일부가 비어 보여요 · 도련 12-21)
    function grAbs(sh, items) { const g = sh.gr, X = q => shpToPx(sh, q), k = shpU() * (shpSX(sh) + shpSY(sh)) / 2;
        if (g.k === 'lin') { const A = X(g.a), B = X(g.b); return { k: 'lin', x0: A[0], y0: A[1], x1: B[0], y1: B[1], mid: g.mid, c2: g.c2 }; }
        if (g.k === 'rad') { const f = grFoc(g), C = X(g.c), F = X(f.f); return { k: 'rad', cx: C[0], cy: C[1], r: g.r * k, fx: F[0], fy: F[1], fr: f.fr * k, mid: g.mid, c2: g.c2 }; }
        let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; (function walk(q) { (q.pts || []).forEach(p => { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); }); (q.items || []).forEach(walk); })({ items });
        return { k: 'free', pts: g.pts.map(o => { const P0 = X(o.p); return [P0[0], P0[1], o.c]; }), box: x0 < x1 ? [x0 - 2, y0 - 2, x1 + 2, y1 + 2] : [0, 0, P.W, P.H] }; }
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
    /* 🔀 블렌드 = 모양마다 sh.bln (앞 모양 → 이 모양 사이 장 수 · 0 끄기 · 30 = 부드럽게) · 모양 · 색 섞은 장으로 (거리장 섞기 · 도련 12-20 '목록의 모양 사이 · 막대로') */
    const BL_MAX = 30, blLab = n => !n ? '' : n >= BL_MAX ? '부드럽게' : n + '장', shpHasBlend = L => !!(L && L.shp && L.shapes.some(q => q.sh && q.sh.bln));
    function shpBlendFrom(sh) { const K = window.ShapeKit, N = sh.bln || 0, L = N && P.layers.find(l => l.type === 'vec' && l.shp && l.shapes.some(q => q.sh === sh)); if (!K || !L) return [];
        const A0 = L.shapes.filter(q => q.sh && shpHasPrim(q)), i = A0.findIndex(q => q.sh === sh); if (i < 1) return []; const A = A0[i - 1], B = A0[i];
        const fld = s2 => { const F0 = K.compile(s2.sh.steps, { one: s2.sh.one }), m = Math.min(shpSX(s2.sh), shpSY(s2.sh)) * shpU(); return F0 ? (X, Y) => { const q = shpFromPx(s2.sh, [X, Y]); return F0(q[0], q[1]) * m; } : null; }, FA = fld(A), FB = fld(B); if (!FA || !FB) return [];
        let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; [A, B].forEach(s2 => (function walk(q) { if (q.bl) return; (q.pts || []).forEach(p => { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); }); (q.items || []).forEach(walk); })(s2)); if (x0 > x1) return [];
        const S0 = Math.max(1.5, Math.max(x1 - x0, y1 - y0) / 160); x0 -= S0 * 3; y0 -= S0 * 3; x1 += S0 * 3; y1 += S0 * 3; const NX = Math.ceil((x1 - x0) / S0) + 1, NY = Math.ceil((y1 - y0) / S0) + 1, GA = new Float32Array(NX * NY), GB = new Float32Array(NX * NY);
        for (let j = 0; j < NY; j++) for (let k = 0; k < NX; k++) { const X = x0 + k * S0, Y = y0 + j * S0; GA[j * NX + k] = FA(X, Y); GB[j * NX + k] = FB(X, Y); }
        const out = [], ca = A.sh.c, cb = B.sh.c; for (let n = 1; n <= N; n++) { const t = n / (N + 1), F = (X, Y) => { const k = Math.min(NX - 1, Math.max(0, Math.round((X - x0) / S0))), j = Math.min(NY - 1, Math.max(0, Math.round((Y - y0) / S0))), o = j * NX + k; return GA[o] * (1 - t) + GB[o] * t; };
            const Ls = K.loops(F, x0, y0, x0 + (NX - 1) * S0, y0 + (NY - 1) * S0, S0); if (!Ls.length) continue; trFaces(`<svg><path fill="${grMix(ca, cb, t)}" d="${'M' + Ls.map(l => l.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L') + 'Z').join('M')}"/></svg>`, 1, 0, 0).forEach(it => { it.bl = 1; it.stroke = null; it.sw = 0; out.push(it); }); }
        return out; }
    function shpBlendSync(L) { if (!L || !L.shp) return; L.shapes.forEach((s2, j) => { if (s2.sh && shpHasPrim(s2)) { const m = shpBuild(s2.sh, false); L.shapes[j] = m; if (P.sel === s2) P.sel = m; } }); L.dirtyV = true; P.dirty = true; }
    function shpRegen(rough) {                                                  // 고른 모양을 차례대로 다시 그려요 (끄는 동안 성기게 → 잠깐 뒤 곱게)
        const s = shpCur(), L = P.cur; if (!s) return; if (rough && (SHP_MS.get(s.sh) || 999) < 45) rough = false;   // 곱게 그려도 빠른 모양은 끄는 동안에도 곱게 (성김 ↔ 고움이 번갈아 보이지 않게 · 12-20)
        const i = L.shapes.indexOf(s), t0 = performance.now(), n = shpBuild(s.sh, rough); if (!rough) SHP_MS.set(n.sh, performance.now() - t0);
        L.shapes[i] = n; P.sel = n; L.dirtyV = true; P.dirty = true; if (!rough && shpHasBlend(L)) shpBlendSync(L); if (!rough && L.shp && n.sh.id) patSync(n.sh.id); renderAll(); drawOv();
        if (rough) { clearTimeout(shpFT); SHP_RF.push([L, n]); shpFT = setTimeout(() => { const A = SHP_RF.splice(0); A.forEach(([L2, n2]) => { const j = L2.shapes.indexOf(n2); if (j < 0) return; const t1 = performance.now(), m = shpBuild(n2.sh, false); SHP_MS.set(m.sh, performance.now() - t1); L2.shapes[j] = m; if (P.sel === n2) P.sel = m; L2.dirtyV = true; }); [...new Set(A.map(q => q[0]))].forEach(L2 => { if (shpHasBlend(L2)) shpBlendSync(L2); }); A.forEach(([L2, n2]) => { if (L2.shp && n2.sh.id) patSync(n2.sh.id); }); P.dirty = true; renderAll(); drawOv(); }, 220); }   // 🐞 다른 모양으로 옮겨 가도 성긴 모양이 남지 않게 모두 곱게 (가는 꼬불 줄이 끊겨 보였어요 · 12-20)
    }
    function shpLayer() {                                                       // 💠 = 💠 모양 레이어에 (없으면 그때 생겨요)
        if (!shpLy(P.cur)) { const L = [...P.layers].reverse().find(shpLy); if (L) P.cur = L; else { histSt(); P.cur = addLayer('vec', lyName(isG() ? (kitNow() === 'pat' ? 'gpat' : 'gshp') : kitNow()), isG() ? { [kitNow()]: 1, gsh: 1 } : { [kitNow()]: 1 }); paintLayers(); } }
        const L = P.cur; if (L.lock) { say('🔒 잠긴 레이어예요'); return null; } if (!L.vis) { say('👁 숨긴 레이어예요'); return null; } return L;
    }
    function shpAdd(t, v) {                                                     // 🧰 부품 = 고른 모양 차례 맨 끝에 (놓기인데 고른 모양이 없으면 = 새 모양)
        const K = window.ShapeKit, p = K && K.P[t]; if (!p) return; const L = shpLayer(); if (!L) return; let s = shpCur();
        if ((!s || !shpHasPrim(s)) && !p.prim) { say(kitNow() === 'pat' ? '🔲 먼저 💠 모양 · 종이 가득 · 무늬 원리를 하나 놓아요' : '💠 먼저 놓기 부품을 하나 놓아요 (바꿀 모양이 있어야 해요)', 2200); return; }
        histVec(L);
        if (!s) { s = shpNew(); if (!s) return; }
        const st = K.newStep(t, s.sh.steps.some(q => K.P[q.t] && K.P[q.t].prim)); if (t === 'use') { const A = shpSrcs(); if (A.length) st.v.ref = A[A.length - 1].sh.id; }   /* 💠 모양 = 막 만든 모양부터 */ if (v) Object.assign(st.v, v); s.sh.steps.push(st); K.fixModes(s.sh.steps); P.shpSt = s.sh.steps.length - 1; P.shpHd = P.shpSt; P.xsel = false;   // 왼쪽 부품을 고르면 = 그 GUI 바로 (도련 12-20)
        shpRegen(false); paintProps(); paintTools(); say(p.n, 1600);   // 수식 글 뺐어요 (도련 12-20 '메뉴에 수식 다 지워줘' · 부품 m 은 코드 설명으로만)
    }
    function shpThumb(s) {                                                      // 🗂 모양 목록 작은 그림 (모양 점 그대로)
        if (s.k === 'gsh') { const u = window.GlShape && GlShape.thumb(s.sh, 64, gsBox(s.sh)); return u ? `<img src="${u}" alt="">` : ''; }   // ⚡ 모양 = 셰이더 작은 그림
        const L = []; (function walk(q) { if (q.pts) L.push(q.pts); (q.items || []).forEach(walk); })(s); const all = L.flat(); if (!all.length) return '';
        let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; all.forEach(p => { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); }); const w = Math.max(x1 - x0, y1 - y0, 1), m = w * .08;
        return `<svg viewBox="${(x0 - m).toFixed(0)} ${(y0 - m).toFixed(0)} ${(w + m * 2).toFixed(0)} ${(w + m * 2).toFixed(0)}"><path fill-rule="evenodd" fill="${s.sh.c}" stroke="${s.sh.c === '#ffffff' ? '#d9c4cc' : 'none'}" stroke-width="${w / 40}" d="${L.map(pp => 'M' + pp.map(p => p.x.toFixed(0) + ' ' + p.y.toFixed(0)).join('L') + 'Z').join('')}"/></svg>`;
    }
    function shpTools() {                                                       // ⬅ 왼쪽 = 부품 서랍 (서랍 다섯 · 누르면 쌓여요) + 이 레이어 모양
        const K = window.ShapeKit; if (!K) { $('ppToolT').innerHTML = '💠 모양'; $('ppTools').innerHTML = ''; $('ppOpt').innerHTML = '<p class="pp-hint">💠 모양 엔진을 불러오지 못했어요</p>'; return; }
        const kit = kitNow(), PT = kit === 'pat';
        $('ppToolT').innerHTML = PT && isG() ? '⚡ 패턴 부품<em>조각 → (다르게) → 칸 → 색 차례로 · 셰이더가 그려요</em>' : PT ? '🔲 패턴 부품<em>조각 → (다르게) → 칸 → 색 차례로 쌓아요</em>' : isG() ? '⚡ 모양 부품<em>셰이더가 그려요 · 누르면 차례 맨 끝에</em>' : '💠 모양 부품<em>누르면 차례 맨 끝에 쌓여요</em>';   // 🗂 서랍 = 다 펼쳐서 테두리로 묶기 (도련 12-20 '다 보였으면 · 그림 도구처럼') · 🔲 패턴 = 서랍 여섯
        $('ppTools').innerHTML = K.KITS[kit].map(([c, n, , tip]) => { const ps = Object.entries(K.P).filter(([, p]) => K.kitOf(p, kit) && K.catOf(p, kit) === c), tone = K.CTONE[c];
            return `<div class="pp-shgrp ${tone}" title="${esc(tip)}"><b class="pp-shgt">${n}<em>${ps.length}</em></b><div class="pp-tools pp-shgi">${ps.map(([k, p]) => `<button type="button" data-shp="${k}" title="${esc(p.n + ' · ' + SHP_LV[p.lv])}">${shpIc(p.ic, tone)}<small>${esc(p.n)}</small></button>`).join('')}</div></div>`; }).join('');
        const L = shpLy(P.cur) ? P.cur : null, list = L ? L.shapes.filter(shpOf) : [], sel = shpCur(), nm = PT ? '무늬' : '모양';   // 🗂 이 레이어의 모양 = 왼쪽 아래 그대로 (도련 12-20 '원래 위치에 복원')
        const pl = list.filter(shpHasPrim), link = s => { if (PT || !L) return ''; const k = pl.indexOf(s); if (k < 0 || k >= pl.length - 1) return ''; const B = pl[k + 1], n = B.sh.bln || 0, j = L.shapes.indexOf(B), op = P.blOpen === B.sh;   // 🔀 모양 사이 = 섞기 단추 + 막대 (도련 12-20)
            return `<div class="pp-shlink${n ? ' on' : ''}"><button type="button" class="ch" data-shlk="${j}">🔀 ${n ? '섞기 ' + blLab(n) : '섞기'}${n ? `<span class="sw" style="background:linear-gradient(90deg,${s.sh.c},${B.sh.c})"></span>` : ''}</button>${op ? `<label class="sl"><span>끄기</span><input type="range" min="0" max="${BL_MAX}" step="1" value="${n}" data-shbn="${j}"><b>${n ? blLab(n) : '끄기'}</b></label>` : ''}</div>`; };
        $('ppOpt').innerHTML = `<h4>🗂 이 레이어의 ${PT ? '패턴' : '모양'}<em>${L ? esc(L.name) : PT ? '＋ 패턴 레이어에 생겨요' : '＋ 모양 레이어에 생겨요'}</em></h4><div class="pp-shlist">${list.map((s, i) => { const em = !shpHasPrim(s); const j = L.shapes.indexOf(s); return `<div class="pp-shrow"><button type="button" data-shsel="${j}" class="${s === sel ? 'on' : ''}${em ? ' em' : ''}"><span class="th">${em ? '<i class="pp-shempty"></i>' : shpThumb(s)}</span><b>${nm} ${i + 1}</b><small>${em ? '빈칸' : s.sh.steps.length + '단계'}</small></button><span class="pp-shra"><button type="button" data-shdup="${j}" title="⧉ 복제">⧉</button><button type="button" data-shdel="${j}" title="🗑 빼기">🗑</button></span></div>${link(s)}`; }).join('') || (PT ? '<p class="pp-hint">아직 없어요 · ＋ 새 패턴을 누르거나 조각부터</p>' : '<p class="pp-hint">아직 없어요 · ＋ 새 모양을 누르거나 놓기 부품부터</p>')}</div>
            <div class="pp-shnew one"><button type="button" data-shnew>＋ 새 ${PT ? '패턴' : '모양'}</button></div>
            <p class="pp-hint pp-shkey"><span><i class="y"></i>자리</span><span><i class="g"></i>크기</span><span><i class="b"></i>각도</span><span><i class="p"></i>그 밖</span><em>종이에서 색 점을 끌어요</em></p>`;   // 🎲 깜짝은 뺐어요 (도련 12-20 '툴에 우연은 안 돼')
    }
    const kidN = L => L.pat ? '무늬' : '모양';
    /* ⚡ 모양 = 셰이더 모양 (js/glshape.js) · 그림 = 레이어째 셰이더 한 번 · 고르기 · 상자 = 같은 레시피를 js/shapekit.js 로 (점 하나 · 성긴 칸만) */
    const GS_F = new WeakMap();
    function gsCtx(sh) { const K = window.ShapeKit, u = shpU(), sx = shpSX(sh), sy = shpSY(sh); if (K) { Object.assign(K.CTX, { x0: (-P.W / 2 / u - sh.ox) / sx, y0: (-P.H / 2 / u - sh.oy) / sy, x1: (P.W / 2 / u - sh.ox) / sx, y1: (P.H / 2 / u - sh.oy) / sy }); K.CTX.src = shpSrcG; } return K; }   // ⚡ 패턴 = 종이 칸 · ⚡ 모양 조각
    const gsPat = sh => { const K = window.ShapeKit; return !!(K && sh.steps.some(q => K.P[q.t] && K.P[q.t].kit === 'pat')); };
    function gsF(sh) { const key = JSON.stringify(sh.steps); let c = GS_F.get(sh); if (!c || c.key !== key) { const K = gsCtx(sh); c = { key, F: K && K.compile(JSON.parse(key)), box: null }; GS_F.set(sh, c); } return c; }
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
        GlShape.src = shpSrcG; const list = L.shapes.filter(q => q.sh).map(q => q.sh), t0 = performance.now(); if (R) GlShape.paint(x, R.w, R.h, list, shpU(), { x: R.x, y: R.y, s: R.s }, P.W, P.H); else GlShape.paint(x, P.W, P.H, list, shpU()); LAG.pn++; LAG.pt += performance.now() - t0; }
    const shpHasPrim = s => { const K = window.ShapeKit; return !!(K && s && s.sh && s.sh.steps.some(q => K.P[q.t] && K.P[q.t].prim)); };
    /* 💠 → 🔲 모양 가져오기 = 💠 모양 레이어의 모양 (sh.id) 을 패턴 조각으로 · 모양을 고치면 그 모양을 쓰는 패턴도 다시 그려요 (도련 12-21 '패턴은 패턴만') */
    let shpIdN = 0; const shpId = () => 'm' + Date.now().toString(36) + (shpIdN++).toString(36);
    const shpSrcs = (g = isG()) => P.layers.filter(l => l.type === 'vec' && l.shp && !l.gsh === !g).flatMap(l => l.shapes.filter(q => q.sh && shpHasPrim(q))).map(q => { if (!q.sh.id) q.sh.id = shpId(); return q; });
    const shpSrc = (id, g) => { const q = id && shpSrcs(g).find(q => q.sh.id === id); return q ? q.sh : null; }, shpSrcJ = id => shpSrc(id, false), shpSrcG = id => shpSrc(id, true);   // 💠 조각 모양 찾기 (🔲 패턴 = 💠 모양 · ⚡ 패턴 = ⚡ 모양)
    function shpRefUI(st, i) { const A = shpSrcs(), n = A.length; if (!n) return `<div class="pp-shsub">💠 어떤 모양<small>💠 모양에서 모양을 먼저 만들어요 · 지금은 ● 동그라미</small></div>`;
        return `<div class="pp-shsub">💠 어떤 모양</div><div class="pp-shref">${A.map((q, k) => `<button type="button" data-shref="${q.sh.id}" data-shrefr="${n - 1 - k}" data-i="${i}" class="${st.v.ref === q.sh.id ? 'on' : ''}" title="모양 ${k + 1}">${shpThumb(q)}</button>`).join('')}</div>`; }
    function patSync(id) { let any = 0; P.layers.forEach(L => { if (L.type !== 'vec' || !L.pat) return; L.shapes.forEach((q, j) => { if (!q.sh || !q.sh.steps.some(t => t.t === 'use' && (id == null || t.v.ref === id))) return; const m = shpBuild(q.sh, false); L.shapes[j] = m; if (P.sel === q) P.sel = m; L.dirtyV = true; any = 1; }); }); if (any) P.dirty = true; return any; }
    function shpNew() {   // ＋ 새 모양 · 새 패턴 = 누르면 바로 빈칸 (도련 12-20 '누르면 바로 빈칸이 생기게')
        const L = shpLayer(); if (!L) return null; const cur = shpCur(); if (cur && !shpHasPrim(cur)) { say(kitNow() === 'pat' ? '🔲 빈칸이 이미 있어요 · 💠 모양부터 놓아요' : '💠 빈칸이 이미 있어요 · 놓기 부품부터', 1800); return cur; }
        histVec(L); const c = SHP_COLS.includes(P.shpCol) ? P.shpCol : SHP_COLS[L.shapes.filter(shpOf).length % SHP_COLS.length];
        const s = shpBuild(Object.assign({ steps: [], ox: 0, oy: 0, sx: 1, sy: 1, r: 0, c }, isG() ? { gpu: 1 } : {}, kitNow() === 'pat' ? { cols: [c, c === '#ffd23f' ? '#a8d8ff' : '#ffd23f'] } : { id: shpId() })); L.shapes.push(s); P.sel = s; P.shpSt = -1; L.dirtyV = true; P.dirty = true; return s; }
    let blT = 0;
    function shpOpt(e) {
        { const b = e.type === 'click' && e.target.closest && e.target.closest('[data-shdup], [data-shdel]'); if (b) { const s = P.cur && P.cur.shapes[+(b.dataset.shdup != null ? b.dataset.shdup : b.dataset.shdel)]; if (!s) return; P.sel = s; if (b.dataset.shdup != null) shpDup(); else shpDel(); return; } }   // 🗂 목록 줄마다 ⧉ 복제 · 🗑 빼기 (도련 12-21 · 오른쪽 단추는 뺐어요)
        const r = e.target.closest && e.target.closest('[data-shbn]');
        if (r && e.type === 'input') { const L = P.cur, B = L.shapes[+r.dataset.shbn], n = +r.value; if (!B || !B.sh) return; if (!r._h) { histVec(L); r._h = 1; } if (n) B.sh.bln = n; else delete B.sh.bln;   // 🔀 막대 = 장 수 (잠깐 멈추면 다시 그려요)
            r.nextElementSibling.textContent = n ? blLab(n) : '끄기'; const lk = r.closest('.pp-shlink'), ch = lk.querySelector('.ch'), A = L.shapes.filter(q => q.sh && shpHasPrim(q)), a = A[A.indexOf(B) - 1]; lk.classList.toggle('on', !!n); ch.innerHTML = `🔀 ${n ? '섞기 ' + blLab(n) : '섞기'}${n && a ? `<span class="sw" style="background:linear-gradient(90deg,${a.sh.c},${B.sh.c})"></span>` : ''}`;
            clearTimeout(blT); blT = setTimeout(() => { shpBlendSync(L); renderAll(); drawOv(); }, 140); return; }
        if (e.type !== 'click') return; const b = e.target.closest('[data-shsel], [data-shnew], [data-shlk]'); if (!b) return;
        if (b.dataset.shlk != null) { const B = P.cur.shapes[+b.dataset.shlk]; if (!B) return; const op = P.blOpen === B.sh; P.blOpen = op ? null : B.sh; if (!op && !B.sh.bln) { histVec(P.cur); B.sh.bln = 10; shpBlendSync(P.cur); renderAll(); drawOv(); } paintTools(); return; }   // 🔀 사이 단추 = 막대 펼치기 (처음 = 10장)
        if (b.dataset.shsel != null) { P.sel = P.cur.shapes[+b.dataset.shsel]; P.shpSt = -1; }
        else { if (!shpNew()) return; say(kitNow() === 'pat' ? '🔲 빈칸이 생겼어요 · 💠 모양이나 종이 가득부터' : '💠 빈칸이 생겼어요 · 놓기 부품부터', 1800); }
        renderAll(); paintTools(); paintProps(); drawOv();
    }
    /* 🌈 그라데이션 칸 (모양 색 위) · 한 색 · ↕ 선형 · ◎ 원형 · ✦ 자유 점 · 종이 위 손잡이 (P.grEd) */
    function shpGrUI(sh) { const g = sh.gr, sw = (k, n) => `<button type="button" data-shgk="${k}" class="${(g ? g.k : 'none') === k ? 'on' : ''}">${n}</button>`;
        let h = `<div class="pp-chips pick pp-shsel">${sw('none', '한 색')}${sw('lin', '↕ 선형')}${sw('rad', '◎ 원형')}${sw('free', '✦ 자유 점')}</div>`; if (!g) return h;
        h += `<div class="pp-chips"><button type="button" data-shgh class="${P.grEd ? 'on' : ''}">🌈 종이 위 손잡이 ${P.grEd ? '켜짐' : '보기'}</button></div>`;
        if (g.k === 'free') { const k = Math.min(P.grPt || 0, g.pts.length - 1); h += `<div class="pp-shsub">색 점<small> 눌러 고르고 아래 색 · 종이 위에서 끌어 옮겨요</small></div><div class="pp-chips pp-grpts">${g.pts.map((o, n) => `<button type="button" data-shgp="${n}" class="${n === k ? 'on' : ''}"><i style="background:${o.c}"></i>${n + 1}</button>`).join('')}${g.pts.length < 8 ? '<button type="button" data-shgadd>＋</button>' : ''}${g.pts.length > 2 ? '<button type="button" data-shgdel>－</button>' : ''}</div>${colRow('shg2', g.pts[k].c)}`; }
        else h += `<div class="pp-shsub">끝 색<small> 시작 색 = 아래 모양 색</small></div>${colRow('shg2', g.c2)}`;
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
    function shpProps() {                                                       // ➡ 오른쪽 = 쌓은 차례 (위에서 아래로 계산 · 누르면 펼쳐져 막대 · 손잡이)
        const K = window.ShapeKit, s = shpCur(), box = $('ppProp'), T = $('ppPropT');
        if (K && !K.onFont) K.onFont = () => { if (P.on && shpCur()) shpRegen(false); renderAll(); };   // 🔤 글꼴을 다 받으면 다시 그려요
        if (!s || !K) { T.innerHTML = '💠 모양'; box.innerHTML = ''; return; }   // 설명서 글은 지웠어요 (도련 12-21)
        const sh = s.sh, num = v => Math.round(v * 100) / 100;
        T.innerHTML = '📚 쌓은 차례<em>위에서부터 차례대로 계산해요</em>';
        box.innerHTML = `<div class="pp-shst">${sh.steps.map((st, i) => { const p = K.P[st.t]; if (!p) return ''; const open = i === P.shpSt, tone = K.CTONE[p.cat];
            return `<div class="pp-shcard${open ? ' on' : ''}${open && stHd() ? ' gui' : ''}${st.on ? '' : ' off'}"><div class="pp-shhd" data-sti="${i}">${shpIc(p.ic, tone)}<span class="nm"><b>${i + 1}. ${esc(p.n)}</b><small><em class="lv ${p.lv}">${SHP_LV[p.lv]}</em>${p.prim && st.v.mode ? esc(st.v.mode) + (st.v.sk ? ' 🫧' : '') : esc(p.cat)}</small></span>`
                + `<span class="bt"><button type="button" data-sta="on" data-i="${i}" title="${st.on ? '잠깐 끄기 (이 단계 없이 보기)' : '켜기'}">${st.on ? '👁' : '🙈'}</button><button type="button" data-sta="up" data-i="${i}" title="위로">▲</button><button type="button" data-sta="dn" data-i="${i}" title="아래로">▼</button><button type="button" data-sta="del" data-i="${i}" title="빼기">✕</button></span></div>`
                + (open ? `<div class="pp-shbd">${p.prim && kitNow() === 'pat' && (sh.cols || []).length > 1 ? `<div class="pp-shsub">🎨 조각 색 <small>이 부품을 패턴 색 몇 번으로 (몸통 · 잎 · 씨처럼)</small></div><div class="pp-chips pick pp-shsel pp-shpc">${sh.cols.map((c, k) => `<button type="button" data-shpc="${k}" data-i="${i}" class="${(st.v.pc || 0) === k ? 'on' : ''}"><i style="background:${c}"></i>${k + 1}</button>`).join('')}</div>` : ''}${p.prim && st.v.mode ? `<div class="pp-shseg">${Object.keys(K.COMB).map(m => `<button type="button" data-shm="${m}" data-i="${i}" class="${m === st.v.mode ? 'on' : ''}">${m}</button>`).join('')}</div>${shpSl(i, ['sk', '🫧 말랑', 0, 40, .5], st.v)}` : ''}`
                    + (st.t === 'use' ? shpRefUI(st, i) : '') + (p.txt ? `<div class="pp-shsub">🔤 글자 <small>Enter = 줄 바꿈</small></div><textarea class="pp-shtxt" data-shtxt="${i}" rows="${Math.min(5, String(st.v.txt || '').split('\n').length + 1)}" maxlength="80">${esc(st.v.txt || '')}</textarea>` : '')
                    + (p.prim && kitNow() !== 'pat' ? `<div class="pp-shsub">🎨 부품 색</div>${colRow('shpart', st.v.col || '', `<i data-shpart="" class="auto${st.v.col ? '' : ' on'}" title="모양 색과 같게" style="background:${sh.c}">모</i>`)}` : '')
                    + (p.sel || []).map(([k, n, o]) => `<div class="pp-shsub">${esc(n)}</div><div class="pp-chips pick pp-shsel">${o.map(v => `<button type="button" data-shs="${k}" data-v="${v}" data-i="${i}" class="${st.v[k] === v ? 'on' : ''}">${v}</button>`).join('')}</div>`).join('')
                    + (p.fv ? p.fv(st.v) : p.f).map(f => shpSl(i, shpPosF(f, sh), st.v)).join('') + `</div>` : '') + '</div>'; }).join('')}</div>
            <h4>🌐 ${kitNow() === 'pat' ? '패턴' : '모양'} 전체<button type="button" data-xsel class="pp-xselh${P.xsel ? ' on' : ''}" title="종이 위 틀 : 모서리 = 돌리기 · 변 = 늘이기 · 안 = 옮기기">🕹 틀</button></h4>${shpSl('g', ['sx', '가로 크기', .1, 4, .01], { sx: shpSX(sh) })}${shpSl('g', ['sy', '세로 크기', .1, 4, .01], { sy: shpSY(sh) })}${shpSl('g', ['r', '돌리기', -180, 180, 1, '°'], { r: sh.r || 0 })}
            ${kitNow() === 'pat' ? `<h4>🎨 패턴 색<em>색 부품이 칸마다 차례대로 · 칸을 고르고 아래 색을 눌러요</em></h4><div class="pp-pcols">${(sh.cols || [sh.c]).map((c, i) => `<button type="button" data-pslot="${i}" class="${i === Math.min(P.patSlot || 0, (sh.cols || [sh.c]).length - 1) ? 'on' : ''}" style="background:${c}" title="색 ${i + 1}">${i + 1}</button>`).join('')}${(sh.cols || [sh.c]).length < 6 ? '<button type="button" class="add" data-pcadd="1" title="색 하나 더">＋</button>' : ''}${(sh.cols || [sh.c]).length > 1 ? '<button type="button" class="add" data-pcdel="1" title="마지막 색 빼기">－</button>' : ''}</div>${(sh.cols || []).length > 1 && !sh.steps.some(q => K.P[q.t] && (K.P[q.t].col || K.P[q.t].cf) && q.on) ? '<p class="pp-hint">🎨 색 서랍 부품 (번갈아 색 · 무작위 색 …) 을 쌓아야 여러 색이 돼요</p>' : ''}<div class="pp-chips"><button type="button" data-shact="tile" title="이음새 없이 반복되는 한 칸을 그림 파일로 (🧩 CSS 배경 · 굿즈)">🧩 한 칸 저장</button></div>
            <label class="pp-allpt"><input type="checkbox" data-shone${sh.one ? ' checked' : ''}> 🔍 한 칸만 보기 (조각 고치기 · 칸 부품을 잠깐 꺼요)</label>` : ''}
            <h4>✒️ 면 · 선<em>선 = 모양 둘레를 따라 그려요</em></h4><div class="pp-chips pick pp-shsel pp-shfl">${[['fill', '🎨 면'], ['line', '✒️ 선'], ['both', '✒️🎨 면 + 선']].map(([k, n]) => `<button type="button" data-shfl="${k}" class="${shpFL(sh) === k ? 'on' : ''}">${n}</button>`).join('')}</div>
            ${shpFL(sh) !== 'fill' ? `${shpSl('g', ['lw', '선 두께', .5, 20, .5], { lw: sh.lw || 2 })}<div class="pp-shsub">선 색</div>${colRow('shlc', sh.lc || '', `<i data-shlc="" class="auto${sh.lc ? '' : ' on'}" title="면 색을 진하게" style="background:${shpDark(sh.c)}">진</i>`)}` : ''}
            <h4>🎨 ${kitNow() === 'pat' ? '고른 칸 색' : '모양 색'}${shpFL(sh) === 'line' ? '<em>선만일 땐 선 색 진하게의 바탕</em>' : ''}</h4>${kitNow() === 'pat' ? '' : shpGrUI(sh)}${colRow('shcol', kitNow() === 'pat' && sh.cols ? sh.cols[Math.min(P.patSlot || 0, sh.cols.length - 1)] : sh.c)}
            ${kitNow() === 'pat' ? '' : `<h4>✨ 꾸미기</h4>${shpSl('g', ['pg', '알갱이', 0, 1, .05], { pg: sh.pg || 0 })}${shpSl('g', ['ps', '반짝이', 0, 1, .05], { ps: sh.ps || 0 })}${shpSl('g', ['op', '투명도', .1, 1, .05], { op: sh.op == null ? 1 : sh.op })}${shpSl('g', ['gl', '광택', 0, 30, 1], { gl: sh.gl || 0 })}${shpSl('g', ['sd', '그림자', 0, 30, 1], { sd: sh.sd || 0 })}${shpSl('g', ['sa', '그림자 방향', 0, 360, 5, '°'], { sa: sh.sa == null ? 45 : sh.sa })}`}
            <div class="pp-chips"><button type="button" data-shact="morph" title="이 모양이 다음 모양으로 녹듯이 바뀌는 🎬 모션 층을 만들어요">🔀 모핑으로 보내기</button></div>
            `;
    }
    const shpSl = (i, [k, n, mn, mx, sp, suf = ''], v) => `<label class="pp-sl pp-shsl">${esc(n)}<input type="range" data-shk="${k}" data-i="${i}" min="${mn}" max="${mx}" step="${sp}" value="${v[k]}"><b>${Math.round(v[k] * 100) / 100}${suf}</b></label>`;
    function shpPosF(f, sh) {                                                  // 📏 자리 막대 = 종이 크기만큼 (도련 12-21 '종이 가운데인데 더 못 내려가') · 그 밖 막대 = 그대로
        if (!sh || !(PART_K.test(f[0]) || f[0] === 'cx' || f[0] === 'cy')) return f; const X = f[0][0] === 'x' || f[0] === 'cx', half = (X ? P.W : P.H) / 2 / shpU() / (X ? shpSX(sh) : shpSY(sh)) + Math.abs(X ? sh.ox || 0 : sh.oy || 0) + 40, m = Math.max(Math.abs(f[2]), Math.abs(f[3]), Math.ceil(half));
        return [f[0], f[1], -m, m].concat(f.slice(4)); }
    function shpFix(st) { const K = window.ShapeKit, p = K.P[st.t], s0 = shpCur(); p.f.map(f => shpPosF(f, s0 && s0.sh)).forEach(([k, , mn, mx, sp]) => { if (typeof st.v[k] !== 'number' || isNaN(st.v[k])) return; st.v[k] = Math.round(Math.max(mn, Math.min(mx, st.v[k])) / sp) * sp; st.v[k] = Math.round(st.v[k] * 1000) / 1000; }); }
    function shpSyncSl(i) { const s = shpCur(); if (!s) return; const st = s.sh.steps[i], K = window.ShapeKit; document.querySelectorAll(`#ppProp input[data-shk][data-i="${i}"]`).forEach(r => { const v = st.v[r.dataset.shk]; if (typeof v !== 'number') return; r.value = v; const f = K.P[st.t].f.find(q => q[0] === r.dataset.shk), b = r.parentElement.querySelector('b'); if (b) b.textContent = Math.round(v * 100) / 100 + (f && f[5] || ''); }); }
    let shpHist = false;
    function shpProp(e) {
        const K = window.ShapeKit, s = shpCur(); if (!s || !K) return; const sh = s.sh, L = P.cur, t = e.target;
        if (t.dataset && t.dataset.colx) { if (e.type !== 'input') return; if (!shpHist) { histVec(L); shpHist = true; } clearTimeout(shpProp.t); shpProp.t = setTimeout(() => { shpHist = false; }, 600); const f = document.createElement('i'); f.dataset[{ shcol: 'shcol', shg2: 'shg2', shlc: 'shlc', shpart: 'shpart' }[t.dataset.colx]] = t.value; f.dataset.nh = '1'; return shpProp({ type: 'click', target: f }); }   // 🎨 마음대로 = 같은 길 (기록은 한 번)
        if (e.type === 'input' && t.dataset && t.dataset.shtxt != null) { const st = sh.steps[+t.dataset.shtxt]; if (!st) return; if (!shpHist) { histVec(L); shpHist = true; } clearTimeout(shpProp.t); shpProp.t = setTimeout(() => { shpHist = false; }, 600); st.v.txt = t.value; shpRegen(true); return; }   // 🔤 글자
        if (e.type === 'input') { const r = t.closest('[data-shk]'); if (!r) return; if (!shpHist) { histVec(L); shpHist = true; } const b = r.parentElement.querySelector('b');
            if (r.dataset.i === 'g') { sh[r.dataset.shk] = +r.value; if (b) b.textContent = (+r.value) + (r.dataset.shk === 'r' ? '°' : ''); }
            else { const st = sh.steps[+r.dataset.i]; st.v[r.dataset.shk] = +r.value; if (b) { const f = K.P[st.t].f.find(q => q[0] === r.dataset.shk); b.textContent = (Math.round(+r.value * 100) / 100) + (f && f[5] || ''); } }
            clearTimeout(shpProp.t); shpProp.t = setTimeout(() => { shpHist = false; }, 600); shpRegen(true); return; }
        if (t.closest('[data-shone]')) { histVec(L); sh.one = t.checked; shpRegen(false); return; }   // 🔍 한 칸만
        { const b = t.closest('[data-pslot], [data-pcadd], [data-pcdel]'); if (b) { if (!sh.cols) sh.cols = [sh.c];   // 🎨 패턴 색 칸
            if (b.dataset.pslot != null) P.patSlot = +b.dataset.pslot; else { histVec(L); if (b.dataset.pcadd) { sh.cols.push(SHP_COLS.find(c => !sh.cols.includes(c)) || '#ffffff'); P.patSlot = sh.cols.length - 1; } else { sh.cols.pop(); P.patSlot = Math.min(P.patSlot || 0, sh.cols.length - 1); } shpRegen(false); }
            paintProps(); return; } }
        { const z = t.closest('[data-sti], [data-sta]'); if (z) P.grEd = false; }
        { const xs = e.type === 'click' && t.closest('[data-xsel]'); if (xs) { xselTog(); return; } }   // 🌐 전체 틀
        const a = t.closest('[data-sta], [data-sti], [data-shm], [data-shs], [data-shpc], [data-shfl], [data-shlc], [data-shgk], [data-shgh], [data-shgp], [data-shgadd], [data-shgdel], [data-shg2], [data-shcol], [data-shact], [data-shdc], [data-shrs], [data-shref], [data-shpart]'); if (!a) return; const i = +(a.dataset.i != null ? a.dataset.i : a.dataset.sti != null ? a.dataset.sti : a.dataset.shdc != null ? a.dataset.shdc : a.dataset.shrs);
        if (a.dataset.sta) { e.stopPropagation(); histVec(L); const S = sh.steps, k = a.dataset.sta;
            if (k === 'on') S[i].on = !S[i].on; else if (k === 'del') { S.splice(i, 1); P.shpSt = Math.min(P.shpSt, S.length - 1); if (!S.length) { shpDel(); return; } } else if (k === 'up' && i > 0) { [S[i], S[i - 1]] = [S[i - 1], S[i]]; P.shpSt = i - 1; } else if (k === 'dn' && i < S.length - 1) { [S[i], S[i + 1]] = [S[i + 1], S[i]]; P.shpSt = i + 1; }
            K.fixModes(S); shpRegen(false); paintProps(); paintTools(); return; }
        if (a.dataset.sti != null) { if (P.shpSt === i && P.shpHd !== i) P.shpHd = i; else { P.shpSt = P.shpSt === i ? -1 : i; P.shpHd = P.shpSt; } if (P.shpHd >= 0) P.xsel = false; paintTools(); paintProps(); drawOv(); return; }   // 단계 카드 톡 = 그 단계 손잡이만 (고른 카드 = 테두리 · 도련 12-20)
        if (a.dataset.shm) { histVec(L); sh.steps[i].v.mode = a.dataset.shm; shpRegen(false); paintProps(); return; }
        if (a.dataset.shpc != null) { histVec(L); const v = sh.steps[i].v, k = +a.dataset.shpc; if (k) v.pc = k; else delete v.pc; shpRegen(false); paintProps(); return; }   // 🎨 조각 색
        if (a.dataset.shs) { histVec(L); sh.steps[i].v[a.dataset.shs] = a.dataset.v; shpRegen(false); paintProps(); return; }
        if (a.dataset.shref) { histVec(L); sh.steps[i].v.ref = a.dataset.shref; shpRegen(false); paintProps(); return; }   // 💠 어떤 모양을 깔까 (12-21)
        if (a.dataset.shgk) { histVec(L); const k = a.dataset.shgk; if (k === 'none') { delete sh.gr; P.grEd = false; } else { sh.gr = shpGrNew(shpCur(), k); P.grEd = true; P.grPt = 0; } shpRegen(false); paintProps(); return; }   // 🌈 종류 (12-20)
        if (a.dataset.shgh != null) { P.grEd = !P.grEd; paintProps(); drawOv(); return; }
        if (a.dataset.shgp != null) { P.grPt = +a.dataset.shgp; paintProps(); drawOv(); return; }
        if (a.dataset.shgadd != null && sh.gr) { histVec(L); const b = shpBoxD(shpCur()); sh.gr.pts.push({ p: [Math.round(b.cx), Math.round(b.cy)], c: SHP_COLS.find(c => !sh.gr.pts.some(o => o.c === c)) || '#ffffff' }); P.grPt = sh.gr.pts.length - 1; P.grEd = true; shpRegen(false); paintProps(); return; }
        if (a.dataset.shgdel != null && sh.gr) { histVec(L); sh.gr.pts.splice(Math.min(P.grPt || 0, sh.gr.pts.length - 1), 1); P.grPt = 0; shpRegen(false); paintProps(); return; }
        if (a.dataset.shg2 && sh.gr) { if (!a.dataset.nh) histVec(L); if (sh.gr.k === 'free') sh.gr.pts[Math.min(P.grPt || 0, sh.gr.pts.length - 1)].c = a.dataset.shg2; else sh.gr.c2 = a.dataset.shg2; shpRegen(false); paintProps(); return; }
        if (a.dataset.shfl) { histVec(L); sh.fl = a.dataset.shfl; shpRegen(false); paintProps(); return; }   // ✒️ 면 · 선 · 면 + 선
        if (a.dataset.shpart != null) { const st = sh.steps[P.shpSt]; if (!st) return; if (!a.dataset.nh) histVec(L); if (a.dataset.shpart) st.v.col = a.dataset.shpart; else delete st.v.col; shpRegen(false); paintProps(); return; }   // 🎨 부품 색 (빈 값 = 모양 색 · 12-21)
        if (a.dataset.shlc != null) { if (!a.dataset.nh) histVec(L); if (a.dataset.shlc) sh.lc = a.dataset.shlc; else delete sh.lc; shpRegen(false); paintProps(); return; }   // 선 색 (빈 값 = 면 색 진하게)
        if (a.dataset.shcol) { if (!a.dataset.nh) histVec(L); if (kitNow() === 'pat') { if (!sh.cols) sh.cols = [sh.c]; const k = Math.min(P.patSlot || 0, sh.cols.length - 1); sh.cols[k] = a.dataset.shcol; if (!k) sh.c = a.dataset.shcol; } else { sh.c = a.dataset.shcol; P.shpCol = sh.c; } shpRegen(false); paintProps(); paintTools(); return; }
        if (a.dataset.shact === 'tile') { patTileSave(s); return; }
        if (a.dataset.shact === 'morph') { const L2 = P.cur, all = L2.shapes.filter(q => shpOf(q) && shpHasPrim(q)), i = all.indexOf(s), cp = q => ({ n: `${L2.name} · ${kidN(L2)} ${all.indexOf(q) + 1}`, sh: JSON.parse(JSON.stringify(q.sh)), id: L2.id + '_' + L2.shapes.indexOf(q) });   // 🔀 이 모양부터 레이어 모양 모두 차례로 (이름 · id = ppShapeList 와 같아 🔄 다시 가져오기 돼요 · 12-20)
            const nodes = all.slice(i).concat(all.slice(0, i)).slice(0, 6).map(cp); moShow(true); let n = 0; const go = () => { const A = moApi(); if (A && A.morph && P.mo) { A.morph(nodes); if (nodes.length < 2) say('🔀 모양이 하나예요 · 💠 모양에서 ＋ 새 모양으로 하나 더 만들어요', 2600); } else if (n++ < 40) setTimeout(go, 150); }; setTimeout(go, 200); return; }
    }
    function shpDup() { const s = shpCur(), L = P.cur; if (!s) return; const sh = s.sh; histVec(L); const c = shpBuild(Object.assign(JSON.parse(JSON.stringify(sh)), { ox: sh.ox + 12, oy: sh.oy + 12 }, sh.id ? { id: shpId() } : {})); L.shapes.splice(L.shapes.indexOf(s) + 1, 0, c); P.sel = c; P.shpSt = -1; L.dirtyV = true; P.dirty = true; renderAll(); paintProps(); paintTools(); drawOv(); }   // ⧉ 바로 아래에 복제
    function shpDel() { const s = shpCur(); if (!s) return; histVec(P.cur); P.cur.shapes.splice(P.cur.shapes.indexOf(s), 1); P.sel = null; P.cur.dirtyV = true; P.dirty = true; if (s.sh.id) patSync(s.sh.id); renderAll(); paintProps(); paintTools(); drawOv(); }
    /* 🕹 손잡이 (모션 알갱이처럼 종이에서 끌어요) : 펼친 단계 점 + 모양 전체 (↘ 크기 · ⟳ 돌리기) · 자리 = 종이 px */
    const SHP_HC = { y: '#ffd23f', g: '#5fcfa8', b: '#6fb8f2', p: '#ff8fb8' };
    function shpHandles() {
        const K = window.ShapeKit, s = shpCur(); if (!s || !K) return []; const sh = s.sh, out = [], i = P.shpSt, st = sh.steps[i], p = st && K.P[st.t];
        if (P.grEd && sh.gr) return shpGrHandles(sh);   // 🌈 손잡이 보기 = 그라데이션 손잡이만
        if (sh.sd > 0 && !P.xsel && !sh.cols && kitNow() !== 'pat') { const d = shpSdGeo(s); out.push({ k: 'sd', id: 'sd', p: [d.C[0] + Math.cos(d.a) * (d.R0 + d.L), d.C[1] + Math.sin(d.a) * (d.R0 + d.L)], o: d.C, c: shpDark(sh.c), lab: '그림자' }); }   // 🌑 그림자 점 = 끌면 방향 · 거리 (그림자를 켜면 · 틀을 켜면 숨겨요 · 도련 12-21 시안)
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
    /* 🔀 섞기 실 = 🔀 섞기 단추를 고르면 두 모양 사이에 실 · 구슬을 밀면 장 수 (알갱이처럼 · 도련 12-20) */
    function blThr() { const L = P.cur; if (!P.blOpen || !shpLy(L) || (P.mode !== 'shp' && P.mode !== 'gshp')) return null; const A = L.shapes.filter(q => q.sh && shpHasPrim(q)), j = A.findIndex(q => q.sh === P.blOpen); if (j < 1) return null;   // 🔀 섞기 고리 = 두 모양 둘레를 도는 눈금 고리 (도련 12-20 '가운데라 세밀하게 어렵다')
        const a = shpFrame(A[j - 1]), b = shpFrame(A[j]); if (!a || !b) return null; const n = P.blOpen.bln || 0, c = [(a.cx + b.cx) / 2, (a.cy + b.cy) / 2], R = Math.max(Math.hypot(a.cx - c[0], a.cy - c[1]) + Math.max(a.w, a.h) / 2, Math.hypot(b.cx - c[0], b.cy - c[1]) + Math.max(b.w, b.h) / 2) + 40 * ovK();
        const at = m => { const t = m / BL_MAX * 300 * Math.PI / 180; return [c[0] + R * Math.sin(t), c[1] - R * Math.cos(t)]; }; return { L, B: A[j], p: [a.cx, a.cy], q: [b.cx, b.cy], n, c, R, at, bead: at(n) }; }
    function blDraw(x, k) { const T = blThr(); if (!T) return; const { p, q, n, c, R, at, bead } = T; x.save(); x.strokeStyle = 'rgba(238,134,172,.6)'; x.lineWidth = 2 * k; x.setLineDash([3 * k, 5 * k]); x.beginPath(); x.arc(c[0], c[1], R, -Math.PI / 2, -Math.PI / 2 + 300 * Math.PI / 180); x.stroke(); x.setLineDash([]);
        for (let m = 0; m <= BL_MAX; m++) { const t = m / BL_MAX * 300 * Math.PI / 180, L = (m % 5 ? 4 : 8) * k, s = Math.sin(t), co = -Math.cos(t); x.strokeStyle = m <= n ? 'rgba(238,134,172,.95)' : 'rgba(238,134,172,.45)'; x.lineWidth = (m % 5 ? 1.4 : 2.2) * k; x.beginPath(); x.moveTo(c[0] + (R - L) * s, c[1] + (R - L) * co); x.lineTo(c[0] + (R + L) * s, c[1] + (R + L) * co); x.stroke(); }
        x.font = `800 ${10 * k}px Jua, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#c25d88'; [[0, '끄기'], [10, '10'], [20, '20'], [BL_MAX, '부드럽게']].forEach(([m, t]) => { const P2 = at(m), d = [P2[0] - c[0], P2[1] - c[1]], l = Math.hypot(...d) || 1; x.fillText(t, P2[0] + d[0] / l * 20 * k, P2[1] + d[1] / l * 20 * k); }); x.textAlign = 'start';
        x.strokeStyle = 'rgba(238,134,172,.5)'; x.lineWidth = 1.5 * k; x.setLineDash([2 * k, 4 * k]); x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(q[0], q[1]); x.stroke(); x.setLineDash([]);
        const dr = P.drag && P.drag.bl, r = (dr ? 11 : 9) * k; x.fillStyle = '#ff8fb8'; x.strokeStyle = '#fff'; x.lineWidth = 2.6 * k; x.beginPath(); x.arc(bead[0], bead[1], r, 0, 7); x.fill(); x.stroke();
        x.font = `700 ${12 * k}px 'Pretendard', 'Apple SD Gothic Neo', 'Malgun Gothic', 'Noto Sans KR', sans-serif`; const t = '섞기 ' + (n ? blLab(n) : '끄기'), tx = bead[0] + r + 4 * k, w = x.measureText(t).width; lbDraw(x, t, tx, bead[1], w, k); x.restore(); }
    function lbDraw(x, t, tx, ty, w, k) { x.save(); x.shadowColor = 'rgba(120,60,90,.22)'; x.shadowBlur = 4 * k; x.shadowOffsetY = 1 * k; x.fillStyle = '#fff'; const h = 18 * k, r = 6 * k, X = tx - 5 * k, Y = ty - h / 2, W = w + 10 * k;   // 🏷 이름표 = 흰 알약 + 진한 글씨 (또렷하게 · 12-21)
        x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + W, Y, X + W, Y + h, r); x.arcTo(X + W, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + W, Y, r); x.closePath(); x.fill(); x.restore(); x.fillStyle = '#3d1f30'; x.textBaseline = 'middle'; x.fillText(t, tx, ty); }
    function blSet(p) { const T = blThr(); if (!T) return; let a = Math.atan2(p.x - T.c[0], -(p.y - T.c[1])) * 180 / Math.PI; a = (a % 360 + 360) % 360; if (a > 300) a = a > 330 ? 0 : 300; const n = Math.round(a / 300 * BL_MAX);   // 고리를 돌리면 = 장 수 (한 칸 = 10°)
        if (n === (P.blOpen.bln || 0)) return; if (n) P.blOpen.bln = n; else delete P.blOpen.bln; clearTimeout(blT); blT = setTimeout(() => { shpBlendSync(T.L); renderAll(); drawOv(); }, 90); drawOv(); }
    function shpDown(p) {                                                       // ✋ 종이 = 손잡이 끌기 · 모양 고르기 · 끌어 옮기기
        { const T = blThr(); if (T && !T.L.lock && Math.hypot(T.bead[0] - p.x, T.bead[1] - p.y) < 16 * ovK()) { histVec(T.L); P.drag = { shp: 1, bl: 1, moved: false }; drawOv(); return; } }   // 🔀 섞기 구슬
        const H = shpCur() && !P.cur.lock ? shpHit(p) : null;
        if (H) { histVec(P.cur); P.drag = { shp: 1, h: H, p0: p, last: p, moved: false, bz: H.k === 'st' ? { sh: shpCur().sh, i: H.i, B: shpB(shpCur(), H.i) } : null }; if (H.k === 'gr' && H.id[0] === 'p') { P.grPt = +H.id.slice(1); paintProps(); } drawOv(); return; }
        if (shpCur() && !P.cur.lock && xfDown(p)) return;   // 🕹 모양 전체 틀 (모서리 = 돌리기 · 변 = 크기 · 🔗)
        const L = P.cur && P.cur.type === 'vec' ? P.cur : null, s = L && L.vis ? [...L.shapes].reverse().find(q => q.sh && hitShape(q, p)) : null;
        if (s && s === P.sel && P.xsel && !L.lock) { histVec(L); P.drag = { shp: 1, whole: 1, p0: p, last: p, moved: false, ox0: s.sh.ox, oy0: s.sh.oy, ex: 0, ey: 0 }; drawOv(); return; }   // 🕹 틀을 켠 채 모양 안 = 모양 전체 옮기기
        const pi = s ? shpPartAt(s, p) : -1;   // 🧩 누른 자리의 놓기 부품 = 그 단계 GUI · 끌면 그 부품만 (도련 12-21 '같은 모양 안에서 메뉴처럼 각자')
        if (s && pi >= 0) { if (s !== P.sel) { P.sel = s; paintTools(); } P.xsel = false; P.shpSt = pi; P.shpHd = pi; paintProps();
            if (!L.lock) { const K = window.ShapeKit; histVec(L); P.drag = { shp: 1, part: pi, q0: K.back(s.sh.steps, pi, shpFromPx(s.sh, [p.x, p.y])), v0: JSON.parse(JSON.stringify(s.sh.steps[pi].v)), p0: p, last: p, moved: false }; }
            drawOv(); return; }
        if (s !== P.sel) { P.sel = s || null; P.shpSt = s ? s.sh.steps.length - 1 : -1; P.shpHd = P.shpSt; P.xsel = false; paintProps(); paintTools(); }   // 👆 모양을 누르면 = 그 모양 GUI 바로 (도련 12-21 '모양을 터치하면 그 UI')
        else if (s && P.shpHd !== P.shpSt) { if (P.shpSt < 0) P.shpSt = s.sh.steps.length - 1; P.shpHd = P.shpSt; paintProps(); }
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
        if (sh.steps.some(t => t.on && K.P[t.t] && (K.P[t.t].cat === '다르게' || ['crnd', 'cgrad', 'cring'].includes(t.t) || (K.P[t.t].kit === 'pat' && K.P[t.t].prim && t.t !== 'use' && t.t !== 'fill')))) { say('🧩 칸마다 달라지는 부품 (다르게 · 무작위 색 · 무늬 원리) 이 있으면 이음새가 생겨요', 2600); return; }
        if (sh.r) { say('🧩 돌린 패턴은 한 칸으로 못 잘라요 (돌리기 0°)', 2200); return; }
        const u = shpU(), v = T.v, R3 = Math.sqrt(3); let pw, ph;
        if (T.t === 'tsq') { const sk = v.sk || 0, nY = !sk ? 1 : Math.abs(1 / sk - Math.round(1 / sk)) < .01 ? Math.round(1 / sk) : 0; if (!nY) { say('🧩 줄마다 밀기는 0 · 0.5 · 0.25 … 일 때만 한 칸이 돼요', 2400); return; }
            const fit = (g, span) => v.fit === '종이에 딱 맞게' ? span / Math.max(1, Math.round(span / g)) : g; pw = fit(v.dx, P.W / u / shpSX(sh)); ph = fit(v.dy, P.H / u / shpSY(sh)) * nY; }
        else if (T.t === 'thex' || T.t === 'ttri') { pw = v.a; ph = v.a * R3; }
        else if (T.t === 'tdia') { pw = v.w; ph = v.h; }
        else { if (/^p(3|6)/.test(v.g)) { pw = v.a; ph = v.a * R3; } else { pw = ph = v.a; } pw *= 2; ph *= 2; }
        const rep = (v.alt && v.alt !== '그대로' ? 2 : 1) * (sh.steps.some(t => t.on && t.t === 'calt') ? (sh.cols || [1]).length : 1), w = pw * u * shpSX(sh) * rep, h = ph * u * shpSY(sh) * rep;
        if (w > P.W || h > P.H || w < 2 || h < 2) { say('🧩 한 칸이 종이보다 커요 · 칸을 줄여 보세요', 2000); return; }
        const x0 = (P.W - w) / 2, y0 = (P.H - h) / 2, img = layerImg(L), c = mkCv(Math.round(w), Math.round(h)); c.getContext('2d').drawImage(img, x0, y0, w, h, 0, 0, c.width, c.height);   // 되풀이 한 벌 크기면 어디를 잘라도 이음새 없이 이어져요
        c.toBlob(b => { if (!b) return; const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = (L.name || '패턴') + ' 한 칸.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); say(`🧩 한 칸 저장 (${c.width} × ${c.height})`, 1800); }, 'image/png'); }
    function shpSnap(s, i) {                                                   // 🧲 자석 = 부품 가운데가 종이 가운데 · 다른 부품 가운데에 가까우면 톡 (도련 12-21 시안)
        P.snapG = null; const K = window.ShapeKit, sh = s.sh, st = sh.steps[i]; if (typeof st.v.x !== 'number' || typeof st.v.y !== 'number') return;
        const C = j => { const v = sh.steps[j].v; return shpToPx(sh, K.fwd(sh.steps, j, [v.x, v.y])); }, c = C(i), tol = 7 / Math.max(.05, scale()), TX = [P.W / 2], TY = [P.H / 2];
        sh.steps.forEach((t, j) => { if (j !== i && t.on && K.P[t.t] && K.P[t.t].prim && typeof t.v.x === 'number' && typeof t.v.y === 'number') { const q = C(j); TX.push(q[0]); TY.push(q[1]); } });
        const bx = TX.reduce((b, t) => Math.abs(t - c[0]) < Math.abs(b - c[0]) ? t : b, 1e9), by = TY.reduce((b, t) => Math.abs(t - c[1]) < Math.abs(b - c[1]) ? t : b, 1e9), G = {};
        const mv = (px, py) => { const a = K.back(sh.steps, i, shpFromPx(sh, c)), b = K.back(sh.steps, i, shpFromPx(sh, [px, py])); return [b[0] - a[0], b[1] - a[1]]; };
        if (Math.abs(bx - c[0]) < tol) { const [ux, uy] = mv(bx, c[1]); Object.keys(st.v).forEach(k => { if (PART_K.test(k) && typeof st.v[k] === 'number') st.v[k] = Math.round((st.v[k] + (k[0] === 'x' ? ux : uy)) * 10) / 10; }); G.x = bx; }
        if (Math.abs(by - c[1]) < tol) { const c2 = C(i), [ux, uy] = mv(c2[0], by); Object.keys(st.v).forEach(k => { if (PART_K.test(k) && typeof st.v[k] === 'number') st.v[k] = Math.round((st.v[k] + (k[0] === 'x' ? ux : uy)) * 10) / 10; }); G.y = by; }
        if (G.x != null || G.y != null) P.snapG = G; }   // 🧩 부품 자리 키 (x · y · 베지어 x0 ~ y3)
    function shpMove(p) { const d = P.drag, s = shpCur(); if (d.bl) { d.moved = true; blSet(p); return; } if (!s) return; d.moved = true;
        if (d.part != null) { const K = window.ShapeKit, st = s.sh.steps[d.part], q = K.back(s.sh.steps, d.part, shpFromPx(s.sh, [p.x, p.y])), dx = q[0] - d.q0[0], dy = q[1] - d.q0[1];
            Object.keys(d.v0).forEach(k => { if (PART_K.test(k) && typeof d.v0[k] === 'number') st.v[k] = Math.round((d.v0[k] + (k[0] === 'x' ? dx : dy)) * 10) / 10; }); shpSnap(s, d.part); shpFix(st); shpSyncSl(d.part); d.last = p; shpRegen(true); return; }
        if (d.h) { const K = window.ShapeKit, sh = s.sh, H = d.h;
            if (H.k === 'st') { const st = sh.steps[H.i], q = K.back(sh.steps, H.i, shpFromPx(sh, [p.x, p.y])); H.h.set(st.v, q); shpFix(st); shpSyncSl(H.i); }
            if (H.k === 'gr' && sh.gr) { shpGrSet(sh, H.id, shpFromPx(sh, [p.x, p.y])); }
            if (H.k === 'sd') { const g = d.sdg || (d.sdg = shpSdGeo(s)), vx = p.x - g.C[0], vy = p.y - g.C[1]; sh.sa = (Math.round(Math.atan2(vy, vx) * 180 / Math.PI / 5) * 5 + 360) % 360; sh.sd = Math.max(0, Math.min(30, Math.round((Math.hypot(vx, vy) - g.R0) / (g.u * 2.5)))); }
            d.last = p; shpRegen(true); return; }
        let ex = p.x - d.p0.x, ey = p.y - d.p0.y; { P.snapG = null; const box = q => { const b = grBox((q.items || [q]).filter(z => !z.fx)); return [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]; }; if (!d.c0) d.c0 = box(s); const c = [d.c0[0] + ex, d.c0[1] + ey], tol = 7 / Math.max(.05, scale()), TX = [P.W / 2], TY = [P.H / 2];   // 🧲 모양 전체 = 종이 가운데 · 다른 모양 가운데에 톡
            P.cur.shapes.forEach(q => { if (q !== s && q.sh) { const m = box(q); TX.push(m[0]); TY.push(m[1]); } }); const bx = TX.reduce((b, t) => Math.abs(t - c[0]) < Math.abs(b - c[0]) ? t : b, 1e9), by = TY.reduce((b, t) => Math.abs(t - c[1]) < Math.abs(b - c[1]) ? t : b, 1e9), G = {};
            if (Math.abs(bx - c[0]) < tol) { ex += bx - c[0]; G.x = bx; } if (Math.abs(by - c[1]) < tol) { ey += by - c[1]; G.y = by; } if (G.x != null || G.y != null) P.snapG = G; }
        moveShape(s, ex - (d.ex || 0), ey - (d.ey || 0)); d.ex = ex; d.ey = ey; d.last = p; const u = shpU(); s.sh.ox = d.ox0 + ex / u; s.sh.oy = d.oy0 + ey / u; P.cur.dirtyV = true; renderAll(); drawOv(); }   // 🔗 모양 · GUI = 같은 자리 (끄는 동안에도 손잡이가 같이 · 도련 12-21)
    function shpUp() { const d = P.drag, s = shpCur(); P.drag = null; if (d.bl) { clearTimeout(blT); const T = blThr(); if (T) shpBlendSync(T.L); renderAll(); paintTools(); drawOv(); return; } P.snapG = null; if (!s || !d.moved) return; if (d.h || d.part != null) { shpRegen(false); paintProps(); return; } s.sh.ox = Math.round(s.sh.ox * 10) / 10; s.sh.oy = Math.round(s.sh.oy * 10) / 10; shpRegen(false); paintProps(); }
    function shpOv(x, k) {                                                      // 🕹 손잡이 · 안내선 그리기
        blDraw(x, k);   // 🔀 섞기 실
        const K = window.ShapeKit, s = shpCur(); if (!s || !K) return; if (s.items && !s.items.length && !s.pts) return; const sh = s.sh;
        if (P.snapG && P.drag && (P.drag.part != null || P.drag.whole)) { x.save(); x.strokeStyle = '#ff6fa5'; x.lineWidth = 1.5 * k; x.setLineDash([5 * k, 4 * k]); if (P.snapG.x != null) { x.beginPath(); x.moveTo(P.snapG.x, 0); x.lineTo(P.snapG.x, P.H); x.stroke(); } if (P.snapG.y != null) { x.beginPath(); x.moveTo(0, P.snapG.y); x.lineTo(P.W, P.snapG.y); x.stroke(); } x.restore(); }   // 🧲 자석 선
        if (window.XForm && !P.cur.lock && selOn()) { const F = shpFrame(s); if (F) XForm.draw(x, F, k); }   // 🕹 모양 전체 틀
        x.save();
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
    /* 🎓 예시 보기가 쓰는 손잡이 자리 (js/padtour.js · 종이 비율 0 ~ 1) : id = 펼친 단계 손잡이 · vals = 이 값이면 어디 (끌 곳) */
    function shpFrame(s) {                                                      // 🕹 모양 전체 틀 = 모양 제 돌기 축으로 잰 상자
        const sh = s.sh, O = shpToPx(sh, [0, 0]), a = -(sh.r || 0) * Math.PI / 180, c = Math.cos(a), n = Math.sin(a); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
        (function walk(q) { if (q.bl) return; (q.pts || []).forEach(p => { const dx = p.x - O[0], dy = p.y - O[1], X = dx * c - dy * n, Y = dx * n + dy * c; if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y; }); (q.items || []).forEach(walk); })(s);
        if (x0 > x1) return null; const lc = [(x0 + x1) / 2, (y0 + y1) / 2], r = (sh.r || 0) * Math.PI / 180, wc = [O[0] + lc[0] * Math.cos(r) - lc[1] * Math.sin(r), O[1] + lc[0] * Math.sin(r) + lc[1] * Math.cos(r)];
        return { cx: wc[0], cy: wc[1], w: x1 - x0, h: y1 - y0, r: sh.r || 0, _o: O, _c: lc };
    }
    window.ppShpTour = { at(q) { const s = shpCur(); if (!s) return [.5, .5]; const w = shpToPx(s.sh, q); return [w[0] / P.W, w[1] / P.H]; }, gh(id) { const s = shpCur(); if (!s) return [.5, .5]; const h = shpGrHandles(s.sh).find(q => q.id === id); return h ? [h.p[0] / P.W, h.p[1] / P.H] : [.5, .5]; }, h(id, vals) { const K = window.ShapeKit, s = shpCur(); if (!s || !K) return [.5, .5]; const sh = s.sh, i = P.shpSt, st = sh.steps[i]; if (!st) return [.5, .5]; const v = Object.assign(JSON.parse(JSON.stringify(st.v)), vals || {}), h = (K.P[st.t].hd ? K.P[st.t].hd(v, shpBz(s, i)) : []).find(q => q.id === id); if (!h) return [.5, .5]; const w = shpToPx(sh, K.fwd(sh.steps, i, h.p)); return [w[0] / P.W, w[1] / P.H]; },
        get st() { const s = shpCur(); return s ? { i: P.shpSt, steps: s.sh.steps } : null; } };
    const ptsOf = L => L.shapes.reduce((n, q) => n + (q.pts ? q.pts.length : q.items ? q.items.reduce((m, it) => m + (it.pts ? it.pts.length : 0), 0) : 0), 0);   // 점 수 (안내)
    const TR_D = d => (d <= 1 ? '단순' : d <= 3 ? '조금 단순' : d <= 6 ? '보통' : d <= 8 ? '조금 디테일' : '디테일');
    function trApply(L, res) {                                                  // 트레이싱 결과 → 레이어 모양 (🎚 다시 맞출 때도 같이) · 페인트 칸은 처음 그대로
        const T = L._tr, pl = T.pl;
        if (T.plain) { L.shapes = trFaces(res.svg, pl.k, pl.ox, pl.oy); return; }
        const doc = res.doc, ink = doc.shapes.length ? trFaces(`<svg>${doc.shapes.map(q => `<path fill="${q.c}" d="${q.d}"/>`).join('')}</svg>`, pl.k, pl.ox, pl.oy) : [];   // ✒️ 선 = 꽉 찬 잉크 덩어리 (눈동자 · 까만 머리) = 선 색 면 (선 밑)
        L.shapes = ink.concat(trShapes(doc, pl.k, pl.ox, pl.oy)); T.ink = ink.length;
    }
    async function trImport(img, place, name, keep, imgA, into) {                    // into = 다시 바꿀 레이어 (방법 · 선 굵기 한계를 바꾸면 그 자리에서 · 상품공방과 같아요 · 도련 12-01)                          // 🌀 그림 (ImageData) → 새 트레이싱 레이어 · place(vbW, vbH) → { k, ox, oy } · keep(x, y) = 그 페인트 칸을 남길지
        while (P.busyTr) await waitMs(120); P.busyTr = true;   // 다시 바꾸는 중이면 끝날 때까지 기다려요 (그냥 버리지 않아요)
        const M = TR_M[P.trM] ? P.trM : 'line';   // 처음 = ✒️ 선 (도련 12-01)
        const g = gaugeWait(M === 'plain' ? '🎨 그림을 면으로 바꾸고 있어요' : '🌀 그림을 곡선으로 바꾸고 있어요', '처음엔 엔진을 불러와요');   // ⏳ 가운데 게이지 (js/util.js · 도련 11-30)
        try {
            await trNeed();
            const pre = '', det = P.trD == null ? 5 : P.trD, plain = M === 'plain';
            const r = plain ? await Trace1.run(imgA || img, { detail: det }, (v, m) => g.set(v * 100, `🖼 ${m || ''}`))
                : await TraceLine.run(img, Object.assign({ detail: det }, M === 'line' ? { only: 'line' } : {}, P.trK ? { thick: P.trK } : {}), (v, m) => g.set(v * 100, `🌀 ${m}`));
            const vb = plain ? (r.svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/) || []).slice(1).map(Number) : r.doc.vb, pl = place(vb[0], vb[1]);
            commitFloat(); penEnd(); const re = into && P.layers.includes(into);
            if (re) histVec(into); else histSt();
            const L = re ? into : addLayer('vec', name || ((plain ? '면 ' : M === 'line' ? '선 ' : '트레이싱 ') + (P.layers.length + 1)));
            if (re) { L.paints = plain ? undefined : []; L.loose = []; }
            L._tr = { r, pl, plain, src: [img, place, name, keep, imgA] };                                                    // 🎚 단순 ↔ 디테일 다시 맞추기용 (이 화면에서만 · 저장 안 해요)
            trApply(L, r); L._tr.sig = JSON.stringify(L.shapes);
            if (!plain) { const doc = r.doc; L.paints = doc.paints.filter(q => !keep || keep(q.x * img.width / doc.vb[0], q.y * img.height / doc.vb[1])).map(q => ({ x: pl.ox + q.x * pl.k, y: pl.oy + q.y * pl.k, c: q.c })); L.loose = []; }
            L.dirtyV = true; P.cur = L; P.mode = 'vec'; P.tool = 'direct'; P.sel = null; P.pt = null; P.many = []; P.mpts = []; P.dirty = true;
            modeBtns(); paintTools(); renderAll(); paintLayers(); paintProps(); paintFloats();
            if (plain) say(`${pre}🎨 다 됐어요 · 색 ${r.colors} · 면 ${L.shapes.length} · 점 ${ptsOf(L)} · ◦ 점 고치기로 점을 움직여요`, 3600);
            else say(`${pre}🌀 다 됐어요 · 선 ${r.doc.lines.filter(l => !l.h).length}${M === 'line' ? ` · 🎨 페인트 칸 ${r.paints}${L._tr.ink ? ` · 색 조각 면 ${L._tr.ink}` : ''}` : ` · 🎨 페인트 칸 ${r.paints}`} · 점 ${ptsOf(L)} · 선 굵기 ≈ ${r.lineW}px${P.trK ? ` (한계 ${P.trK}px)` : ''} · ◦ 점 고치기로 점을 움직여요`, 4000);
        } catch (e) { console.warn('🌀 트레이싱', e); say('⚠ 선으로 바꾸지 못했어요 · 인터넷 연결을 확인해 주세요', 3200); }
        finally { P.busyTr = false; g.close(); }
    }
    let trDT = 0, trRT = 0;
    function trRedo() {                                                         // 📏 선 굵기 한계 · 방법을 바꾸면 = 방금 바꾼 레이어 (아직 안 고쳤으면) 를 그 자리에서 다시 바꿔요 (상품공방과 같아요 · 도련 12-01)
        const L = P.cur; if (!L || !L._tr || !L._tr.src) return;
        if (JSON.stringify(L.shapes) !== L._tr.sig) { say('✋ 점을 고친 레이어라 다음 바꾸기부터 써요', 2200); return; }
        const [img, place, name, keep, imgA] = L._tr.src; trImport(img, place, name, keep, imgA, L);
    }
    function trRefit() {                                                        // 🎚 슬라이더 = 방금 바꾼 레이어 (아직 안 고쳤으면) 곡선만 다시 맞춰요 (빨라요 · 도련 12-01) · 고친 레이어 = 다음 바꾸기부터
        const L = P.cur; if (!L || !L._tr || !L._tr.r.refit) return;
        if (JSON.stringify(L.shapes) !== L._tr.sig) { say('✋ 점을 고친 레이어라 단순 ↔ 디테일은 다음 바꾸기부터 써요', 2200); return; }
        histVec(L); const res = L._tr.r.refit(P.trD); trApply(L, res); L._tr.sig = JSON.stringify(L.shapes);
        L.sel = null; P.sel = null; P.pt = null; P.many = []; P.mpts = []; L.dirtyV = true; P.dirty = true; renderAll(); paintFloats(); paintProps();
        say(`🎚 ${TR_D(P.trD)} · 점 ${ptsOf(L)}개`, 1400);
    }
    function trFromFile(f) {                                                    // 📥 하드의 그림 → 종이 가운데 (80% 안에 맞게)
        const u = URL.createObjectURL(f), im = new Image();
        im.onload = () => { const k = Math.min(1, 1600 / Math.max(im.width, im.height)), c = mkCv(Math.max(1, Math.round(im.width * k)), Math.max(1, Math.round(im.height * k))), x = c.getContext('2d'); x.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
            trImport(x.getImageData(0, 0, c.width, c.height), (vw, vh) => { const kk = Math.min(P.W * .8 / vw, P.H * .8 / vh); return { k: kk, ox: (P.W - vw * kk) / 2, oy: (P.H - vh * kk) / 2 }; }, f.name.replace(/\.[^.]+$/, '').slice(0, 16)); };
        im.onerror = () => { URL.revokeObjectURL(u); say('⚠ 그림을 열지 못했어요'); }; im.src = u;
    }
    function trFromPx() {                                                       // 🖌️ 그림 레이어 → 같은 자리 · 같은 크기 곡선
        const L = P.cur && P.cur.type === 'px' ? P.cur : [...P.layers].reverse().find(l => l.type === 'px' && l.vis && !isBlank(l.cv));
        if (!L || isBlank(L.cv)) { say('🖌️ 먼저 그림 레이어에 그려 주세요'); return; }
        const cr = cropCv(L.cv); if (!cr) { say('🖌️ 먼저 그림 레이어에 그려 주세요'); return; }
        const pad = 4, c = mkCv(cr.c.width + pad * 2, cr.c.height + pad * 2), x = c.getContext('2d'); x.drawImage(cr.c, pad, pad);
        const ia = x.getImageData(0, 0, c.width, c.height), al = ia.data; x.globalCompositeOperation = 'destination-over'; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);   // 빈 곳 = 흰 종이로 보고 선을 찾고
        trImport(x.getImageData(0, 0, c.width, c.height), vw => { const kk = c.width / vw; return { k: kk, ox: cr.x - pad, oy: cr.y - pad }; }, L.name + ' 곡선',
            (px, py) => { for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) { const X = Math.min(c.width - 1, Math.max(0, Math.round(px) + dx)), Y = Math.min(c.height - 1, Math.max(0, Math.round(py) + dy)); if (al[(Y * c.width + X) * 4 + 3] < 128) return false; } return true; }, ia);   // 원래 비어 있던 곳 (· 붓 가장자리) 엔 페인트를 안 넣어요
    }
    function simpHit(p) {                                                       // 🖌 단순화 브러시에 닿은 점
        const L = P.cur, d = P.drag, r = d.r; L.shapes.forEach(s => { if (s.k !== 'path') return; s.pts.forEach((a, i) => { if (Math.hypot(a.x - p.x, a.y - p.y) <= r) { if (!d.hit.has(s)) d.hit.set(s, new Set()); d.hit.get(s).add(i); } }); });
    }
    async function simpApply(d) {                                               // 🖌 문지른 곳의 이어진 점 3개 이상 = 더 적은 점으로 다시 맞춰요 (js/trace1.js fit) · 끝 점은 그대로
        if (!d.hit.size) { renderAll(); return; }
        try { await trNeed(); } catch (e) { say('⚠ 단순화 엔진을 불러오지 못했어요'); return; }
        const L = P.cur, err = (P.simpE || 3) / 1, U = v => { const n = Math.hypot(v[0], v[1]) || 1; return [v[0] / n, v[1] / n]; }; let n0 = 0, n1c = 0;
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
        L.dirtyV = true; P.dirty = true; renderAll(); say(n0 > n1c ? `🖌 점 ${n0} → ${n1c}개로 줄였어요` : '🖌 더 줄일 점이 없어요', 1600);
    }
    /* 🔗 묶기 (도련 12-22 '여러 레이어를 한 덩어리로 같이 옮기고 돌리기') : L.grp = 묶음 번호 · L.gm = 그 레이어 배치 [a, b, c, d, e, f] (캔버스 변환 · 원래 그림은 그대로)
       - 보일 때 · 저장 · 썸네일 = layerImg 가 배치를 입혀요 · 고칠 때 = 손 자리를 거꾸로 (toDoc) · 점 · 손잡이도 같이 (drawOv)
       - 묶을 수 있는 것 = 그림 · 곡선 · 모양 · 패턴 (모션 · 종이는 빼요) · 풀어도 배치는 그대로 */
    const GM_OK = L => L && (L.type === 'px' || L.type === 'vec');
    const gmOn = L => !!(L && L.gm && (L.gm[0] !== 1 || L.gm[1] || L.gm[2] || L.gm[3] !== 1 || L.gm[4] || L.gm[5]));
    const gmMul = (A, B) => [A[0] * B[0] + A[2] * B[1], A[1] * B[0] + A[3] * B[1], A[0] * B[2] + A[2] * B[3], A[1] * B[2] + A[3] * B[3], A[0] * B[4] + A[2] * B[5] + A[4], A[1] * B[4] + A[3] * B[5] + A[5]];
    const gmInv = (m, p) => { const d = m[0] * m[3] - m[1] * m[2] || 1, x = p.x - m[4], y = p.y - m[5]; return Object.assign({}, p, { x: (m[3] * x - m[2] * y) / d, y: (-m[1] * x + m[0] * y) / d }); };
    function gmImg(L, src) { if (!gmOn(L) || !src) return src; const c = L._gc && L._gc.width === P.W && L._gc.height === P.H ? L._gc : (L._gc = mkCv(P.W, P.H)), x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, P.W, P.H); x.setTransform(...L.gm); x.drawImage(src, 0, 0, P.W, P.H); x.setTransform(1, 0, 0, 1, 0, 0); return c; }
    const layerImg = L => gmImg(L, layerImg0(L));
    const fxSrcOk = L => !!L && (L.type === 'px' || (L.type === 'vec' && !L.pat)), fxSrc = L => P.layers.find(l => l.id === L.src && fxSrcOk(l)) || null;   // 🧱 필터 레이어의 소스 = 그림 · 곡선 · 모양 레이어 하나 (고치면 따라 바뀌어요 · 패턴 · 모션 · 필터는 소스가 못 돼요)
    const layerImg0 = L => { if (L.type === 'fx') { const S = fxSrc(L); return S ? layerImg(S) : (L._fe || (L._fe = mkCv(P.W, P.H))); } if (L.type === 'vec') { if (L.dirtyV) vecPaint(L); return L.cache; } if (L.type === 'css') { if (L.dirtyV) { CB.paint(L.cache, P.W, P.H, L); L.dirtyV = false; } return L.cache; } if (L.type === 'svg') { if (L.dirtyV) { SB.paint(L.cache, P.W, P.H, L); L.dirtyV = false; } return L.cache; } return L.cv; };
    if (window.CB) { CB.onImg = () => { if (!P.on) return; P.layers.forEach(l => { if (l.type === 'css') l.dirtyV = true; }); renderAll(); };   // 🧩 브라우저가 css 를 다 그리면 (js/cssblocks.js)
        CB.onErr = () => { if (P.on) say('⚠ 이 기기에서는 CSS 그림을 만들 수 없어요', 3000); };
        CB.filterOf = ref => {                                                 // 🌀 css → svg : 'svg 레이어 id:모양 id' → 그 모양의 <filter> (js/cssblocks.js 'svg-filter')
            const eid = String(ref).split(':').pop(), l = P.layers.find(q => q.type === 'svg' && (q.els || []).some(e => e.id === eid)); if (!l || !window.SB) return null;   // 모양 id 로 (레이어 id 는 불러올 때 바뀌어요)
            const m = SB.build(l, P.W, P.H, '').match(new RegExp(`<filter id="${eid}f"[\\s\\S]*?</filter>`)); return m ? { id: eid + 'f', svg: m[0] } : null; }; }
    if (window.SB) SB.onImg = () => { if (!P.on) return; P.layers.forEach(l => { if (l.type === 'svg' || l.type === 'css') l.dirtyV = true; }); renderAll(); };   // css 상자가 svg 필터를 쓰면 같이 (11-19)   // 🌀 브라우저가 svg 를 다 그리면

    /* ================= 화면 (작업대 세 칸) ================= */
    function buildUI() {
        const o = P.o;
        document.querySelectorAll('#ppBarX, #ppSpecPop, #ppSizePop').forEach(e => e.remove());   // 예전 막대 · 창은 지우고
        const bar = o.bar, x = document.createElement('div'); x.id = 'ppBarX'; x.className = 'pp-barx';
        x.innerHTML = `<div class="pp-mode"><button type="button" data-m="px">🖌️ 그림<small>손으로 쓱쓱 · 펜 있으면 좋아요</small></button><button type="button" data-m="vec">✒️ 곡선<small>점을 찍어 그려요 · 마우스로도</small></button><button type="button" data-m="shp">💠 모양<small>원리 부품을 쌓아 모양을 만들어요</small></button><button type="button" data-m="pat">🔲 패턴<small>조각을 칸에 깔고 색을 입혀요</small></button><button type="button" data-m="flt">🧱 필터<small>부품을 쌓아 나만의 필터를</small></button><button type="button" data-m="mo">🎬 모션<small>움직이는 효과를 부품으로 만들어요</small></button><button type="button" data-m="gshp" class="pp-gm">⚡ 모양<small>셰이더로 그리는 모양</small></button><button type="button" data-m="gpat" class="pp-gm">⚡ 패턴<small>셰이더로 까는 패턴</small></button><button type="button" class="pp-gm soon" disabled title="준비 중">⚡ 모션<small>준비 중</small></button><button type="button" data-m="css">🧩 CSS<small>상자를 CSS 기능으로 꾸며요</small></button><button type="button" data-m="svg">🌀 SVG<small>모양에 SVG 기능을 붙여요</small></button><button type="button" class="pp-mfold" data-mfold="1" title="CSS · SVG 접기 · 펼치기"></button></div><button type="button" class="pp-tourb" data-tour="1" title="예시를 고르면 마우스가 움직이며 만드는 과정을 보여 줘요">🎓 예시 보기<small>모양 · 패턴 · 모션</small></button>
${P.kind === 'leaf' ? '<button type="button" class="pp-specb" data-q="seal" title="속지 규격 (다이어리 규격 중에서)"></button><button type="button" class="pp-specb" data-q="spec" title="만든 속지를 다이어리에 끼워 보고 · 그 다이어리 크기로 맞춰요"></button><button type="button" class="pp-specb pp-two" data-q="two" title="📄 한 페이지 디자인 (양쪽에 같이도) · 📖 양쪽 디자인 (왼쪽 · 오른쪽 따로)"></button>' : ''}${P.kind === 'paper' ? '<button type="button" class="pp-specb" data-q="seal" title="모조지 크기 (mm)"></button><button type="button" class="pp-specb" data-q="spec" title="만든 모조지를 다이어리 옆에 실제 크기 비율로 놓아 봐요"></button>' : ''}${P.kind === 'seal' ? '<button type="button" class="pp-specb" data-q="seal" title="씰 시트 크기 (mm)"></button><button type="button" class="pp-specb" data-q="spec" title="만든 씰 스티커를 다이어리에 실제 크기 비율로 붙여 봐요"></button>' : ''}${P.kind === 'piece' ? '<button type="button" class="pp-specb" data-q="seal" title="조각 판 크기 (mm)"></button><button type="button" class="pp-specb" data-q="spec" title="만든 조각을 다이어리에 실제 크기 비율로 붙여 봐요"></button>' : ''}${P.kind === 'tk' || P.kind === 'tape' ? `<button type="button" class="pp-specb" data-q="size" title="${P.kind === 'tape' ? '테이프' : '떡메모지'} 실제 크기 (mm)"></button><button type="button" class="pp-specb" data-q="spec" title="만든 ${P.kind === 'tape' ? '테이프' : '떡메'}를 다이어리에 실제 크기로 붙여 봐요"></button>` : ''}<div class="pp-qa"><button type="button" data-q="undo" title="되돌리기 (Ctrl+Z)">↶</button><button type="button" data-q="redo" title="다시 (Ctrl+Y)">↷</button></div>`;
        bar.appendChild(x);
        modeFold(); x.addEventListener('click', e => { if (e.target.closest('[data-mfold]')) { ppModeFold(!P.mfold); return; } const MA = P.mo && moApi(); if (e.target.closest('[data-tour]')) { if (window.padTour) padTour.open(); else if (MA) MA.ex(); return; } const m = e.target.closest('[data-m]'), qq = e.target.closest('[data-q]'); if (m) { if (m.dataset.m === 'mo') { moShow(true); return; } moShow(false); setMode(m.dataset.m); } if (qq && qq.dataset.q === 'seal') { paperPop(); return; } if (qq && qq.dataset.q === 'two') { twoFlip(); return; } if (qq && MA && (qq.dataset.q === 'undo' || qq.dataset.q === 'redo')) { MA[qq.dataset.q](); return; } if (qq) qq.dataset.q === 'spec' ? (P.kind === 'tk' || P.kind === 'tape' ? tkPastePop() : P.kind === 'seal' || P.kind === 'piece' || P.kind === 'paper' ? sealPastePop() : specPop()) : qq.dataset.q === 'size' ? sizePop() : (qq.dataset.q === 'undo' ? undo : redo)(); });   // 📔 모션 칸에서도 다이어리에 붙여 보기 = CSS · SVG 와 같은 창 (멈춘 한 장면 · 도련 12-16 · 예전 = 준비 중 안내)
        o.L.innerHTML = `<section class="pp-card pp-c-src"><h4 id="ppSrcT">📥 가져오기</h4><div class="pp-src"><button type="button" data-a="photo">📎 사진</button><button type="button" data-a="trf" title="사진 파일을 선 + 칸 곡선으로 (점을 움직여 고쳐요)">🌀 사진 → 곡선</button><button type="button" data-a="trpx" title="그림 레이어에 그린 그림을 같은 자리에 곡선으로">🖌️ 그림 → 곡선</button></div><select class="pp-trm" id="ppTrM" title="사진 → 곡선 · 그림 → 곡선 방법 (도련 12-01 세 가지) · 어느 방법이든 그림은 그대로 (점 두는 곳만 달라요) · ✒️ 선 = 점은 선에만 · 선 안 색은 선 점에 붙어요 (선이 안 둘러싼 색 조각만 작은 면) · ✒️🎨 선 + 면 = 선 그리고 색칠한 그림 · 🎨 면 = 선 없이 색으로만 그린 그림">${Object.entries(TR_M).map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select><div class="pp-trk" id="ppTrK" title="이보다 굵은 칠은 선이 아니라 면 (✒️ 선 · ✒️🎨 선 + 면 · 0 = 자동 · 그림 px)"><span>선 굵기 한계</span><input type="range" min="0" max="80" step="1"><b></b></div><div class="pp-trk pp-trd" id="ppTrD" title="원본의 작은 울퉁불퉁함을 어디까지 따라갈지 (도련 12-01) · 단순 = 점 적고 매끈 · 디테일 = 점 많고 원본 그대로 · 방금 바꾼 레이어는 끄는 대로 다시 맞춰요"><span>단순</span><input type="range" min="0" max="10" step="1"><span>디테일</span><b></b></div>
</section>
            <section class="pp-card pp-c-tool"><h4 id="ppToolT"></h4><div class="pp-tools" id="ppTools"></div></section><section class="pp-card pp-c-opt"><div id="ppOpt"></div></section>
            <section class="pp-card pp-c-col"><h4 id="ppColT">🎨 색</h4><div class="pp-col"><canvas id="ppSv" width="172" height="172"></canvas><div><canvas id="ppHue" width="300" height="24"></canvas><div class="pp-sw" id="ppSw"></div><label class="pp-colin" title="색 직접 고르기"><input type="color" id="ppColIn" value="#ff6f91"> 🎨 색 직접</label></div></div>
            <div class="pp-cur"><span id="ppNow"></span>지금 색 · 최근 <span id="ppRec"></span></div></section>
            <input type="file" accept="image/*" id="ppFile" hidden><input type="file" accept="image/*" id="ppTrFile" hidden>`;
        o.C.innerHTML = `<div class="pp-stage" id="ppStage"><div class="pp-doc${P.kind === 'tk' ? ' pp-tkdoc' : ''}${P.kind === 'tape' ? ' pp-tpdoc' : ''}" id="ppDoc">${P.kind === 'tk' ? '<i class="pp-gluebar" id="ppGlueBar"></i>' : ''}${P.kind === 'tape' ? `<canvas class="pp-ghost l" id="ppGhL" width="${P.W}" height="${P.H}"></canvas><canvas class="pp-ghost r" id="ppGhR" width="${P.W}" height="${P.H}"></canvas>` : ''}<canvas id="ppCv" width="${P.W}" height="${P.H}"></canvas><canvas id="ppHi" width="1" height="1" hidden></canvas><canvas id="ppOv" width="${P.W}" height="${P.H}"></canvas></div>
                <i class="pp-brush" id="ppBr"></i><div class="pp-fl" id="ppFlS" hidden></div><div class="pp-say" id="ppSay"></div></div>
            <div class="pp-view">${PaperView.viewBar('ppZ')}${P.kind === 'tape' ? '<button type="button" data-v="wrap" class="on" title="왼쪽 끝 · 오른쪽 끝이 이어져요">🔁 이어그리기</button>' : ''}</div>`;
        o.R.innerHTML = (P.kind === 'piece' ? `<h4>🧩 담은 조각<em id="ppPcN">0 / 4</em></h4><div class="ipd-pcs" id="ppPcs"></div><button type="button" class="pp-pcadd" id="ppPcAdd">➕ 이 조각 담기<small>담고 나면 새 조각을 그려요</small></button>` : '') + (P.kind === 'tape' ? `<h4>🎀 테이프 미리보기<em>한 칸이 쭉 이어져요</em></h4><div class="pp-tapepv" id="ppTapePv"></div>` : '') + (P.kind === 'tk' ? `<h4>💗 풀칠 띠 색<em>떡메 윗부분 · 묶음에 붙은 자리</em></h4><div class="pp-glue" id="ppGlue">${GLUES.map(([v, n]) => `<button type="button" data-g="${v}"><i style="background:${v || 'var(--dy-accent, #ff8fb1)'}"></i>${n}</button>`).join('')}</div>` : '') + `<div class="pp-rtab" id="ppRTab" role="tablist"><button type="button" data-rt="ly" role="tab">레이어</button><button type="button" data-rt="pr" role="tab">고른 레이어</button><button type="button" data-rt="cut" role="tab">칼선 · 완성</button><button type="button" data-rt="bk" role="tab">🧩 기능</button></div><div class="pp-rbox"><div class="pp-lysec pp-rcard"><h4>🗂️ 레이어<em>위가 앞이에요 · 끌어서 순서</em></h4><div class="pp-layers" id="ppLy"></div>
            <div class="pp-lyb"><button type="button" class="add" data-l="px">＋ 그림</button><button type="button" class="add" data-l="vec">＋ 곡선</button><button type="button" class="add sh" data-l="shp">＋ 모양</button><button type="button" class="add pt" data-l="pat">＋ 패턴</button><button type="button" class="add fx" data-l="fx">＋ 필터</button><button type="button" class="add" data-l="mo">＋ 모션</button><button type="button" class="add" data-l="css">＋ CSS</button><button type="button" class="add" data-l="svg">＋ SVG</button><button type="button" class="add gp" data-l="grp" title="여러 레이어를 한 덩어리로 같이 옮기고 돌려요">🔗 묶기</button></div></div>
            <div class="pp-rcard" id="ppPropC"><h4 id="ppPropT"></h4><div id="ppProp" class="pp-prop"></div></div><div class="pp-rcard" id="ppProp2C" hidden><h4 id="ppPropT2"></h4><div id="ppProp2" class="pp-prop"></div></div><div class="pp-rcard" id="ppCutC"><div id="ppCut" class="pp-prop pp-cutsec"></div></div></div>
            <div class="pp-end pp-end1"><button type="button" class="shm-go pp-go" id="ppGo">✅ 도안완성</button></div>
            <p class="pp-tmpt" id="ppTmpT">📱 이 기기에 임시보관 (자동으로도 저장돼요)</p>
            <p class="pp-hint pp-endt">📐 완성된 도안은 🖨 프린터에서 스티커로 뽑아요</p>`;   // 💾 임시보관 버튼 · 설명 줄 없앴어요 (도련 12-18 · 닫을 때 이 기기에 저장해요)   // 도련 11-15 : 버튼 밑 두 줄
        o.L.onclick = e => { const a = e.target.closest('[data-a]'); if (a) { if (a.dataset.a === 'photo') $('ppFile').click(); if (a.dataset.a === 'trf') $('ppTrFile').click(); if (a.dataset.a === 'trpx') trFromPx(); } };
        const trUi = () => { const k = $('ppTrK'); $('ppTrM').value = TR_M[P.trM] ? P.trM : 'line'; k.hidden = P.trM === 'plain'; k.querySelector('input').value = P.trK || 0; k.querySelector('b').textContent = P.trK ? P.trK + 'px' : '자동'; const dd = $('ppTrD'), dv = P.trD == null ? 5 : P.trD; dd.querySelector('input').value = dv; dd.querySelector('b').textContent = TR_D(dv); };   // 🎚 단순 ↔ 디테일 (세 가지 모두)   // 🎨 면 = 선을 안 찾아서 굵기 한계 없음
        $('ppTrM').onchange = e => { P.trM = e.target.value; trUi(); trRedo(); }; $('ppTrK').querySelector('input').oninput = e => { P.trK = +e.target.value; trUi(); clearTimeout(trRT); trRT = setTimeout(trRedo, 400); };
        $('ppTrD').querySelector('input').oninput = e => { P.trD = +e.target.value; trUi(); clearTimeout(trDT); trDT = setTimeout(trRefit, 180); }; trUi();
        $('ppTrFile').onchange = e => { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (f) trFromFile(f); };
        if (P.kind === 'piece') { $('ppPcAdd').onclick = pcAdd; $('ppPcs').onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; P.pcs.splice(+b.dataset.i, 1); P.dirty = true; pcPaint(); }; pcPaint(); }
        $('ppFile').onchange = e => { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (f) addPhoto(f); };
        $('ppTools').onclick = e => { if (P.mode === 'flt' && stkTool(e)) return; const sp = e.target.closest('[data-shp]'); if (sp) { shpAdd(sp.dataset.shp); return; } const se = e.target.closest('[data-sbel]'); if (se) { sbAddEl(se.dataset.sbel); return; } const sb = e.target.closest('[data-sbb]'); if (sb) { sbAddB(sb.dataset.sbb); return; } const c = e.target.closest('[data-cb]'); if (c) { cbAdd(c.dataset.cb); return; } const b = e.target.closest('[data-t]'); if (b) setTool(b.dataset.t); };
        $('ppToolT').onclick = e => { if (P.mode === 'flt') stkTool(e); };   // 🧱 필터 모드 탭 (부품 · 내 필터)
        $('ppOpt').oninput = $('ppOpt').onclick = e => P.mode === 'flt' ? stkTool(e) : isShp() ? shpOpt(e) : onOpt(e);
        o.C.querySelector('.pp-view').onclick = e => { const b = e.target.closest('[data-v]'); if (b) onView(b.dataset.v); };
        o.R.querySelector('.pp-lyb').parentElement.addEventListener('click', e => { const b = e.target.closest('[data-l]'); if (b) layerAct(b.dataset.l); });
        $('ppRTab').onclick = e => { const b = e.target.closest('[data-rt]'); if (!b) return; P.rTab = b.dataset.rt; paintProps(); };   // 🧩 블록 모드 = 오른쪽 탭 (도련 11-18 · 레이어 | 블록)
        rszWire();
        const moFlush = () => { if (P.mo && P.moL && window.moApp && moApp.get) { const v = moApp.get(); if (P.moL.pending) { if (moApp.onSave) moApp.onSave(v); } else if (v !== P.moL.mo) { P.moL.mo = v; P.dirty = true; } } };   // 🎬 모션 칸에서도 이 단추 그대로 · 고치던 모션을 레이어에 담고 (1823)
        $('ppGo').onclick = () => { moFlush(); save(); }; 
        $('ppProp').oninput = $('ppProp').onclick = $('ppProp').onchange = e => P.mode === 'flt' && !P.mo ? stkProp(e) : e.type === 'change' ? 0 : P.shpPanel ? shpProp(e) : onProp(e); $('ppProp2').oninput = $('ppProp2').onclick = $('ppCut').oninput = $('ppCut').onclick = onProp;
        colorWire(); paintTools(); modeBtns(); specBtn(); glueShow();
        if ($('ppGlue')) $('ppGlue').onclick = e => { const b = e.target.closest('[data-g]'); if (!b) return; P.glue = b.dataset.g; P.dirty = true; glueShow(); };
        const st = $('ppStage');
        st.addEventListener('pointerdown', down); st.addEventListener('pointermove', move); st.addEventListener('pointerup', up); st.addEventListener('pointercancel', up);
        st.addEventListener('pointerleave', () => { $('ppBr').hidden = true; });
        PaperView.attach(st, { V: () => P, apply: view, skip: '.pp-fl, .pp-tin', hand: () => P.hand, space: () => P.space, cancel: dragCancel });   // 🖱 휠 · 가운데 단추 · ✋ · 👆👆 = js/paperview.js (모션과 한 벌 · 도련 12-14)
        if (P.ro) P.ro.disconnect(); P.ro = PaperView.watch(st, { V: () => P, apply: view, first: () => { fit(); requestAnimationFrame(() => realSize(true)); } });   // 칸 · 창 크기가 바뀌어도 종이 크기 그대로 · 가운데 기준
        st.addEventListener('dblclick', e => { if (P.cur && P.cur.type === 'mo' && !P.mo) { moShow(true); return; } if (P.tool === 'pen' && P.pen) penEnd(); });
        if (!window._ppPopDrag) { window._ppPopDrag = 1; document.addEventListener('pointerdown', e => {   // ✋ 그림판 창 (📐 크기 · 📔 끼워 보기 …) = 머리줄을 끌면 옮겨요 (도련 11-20)
            const h = e.target.closest && e.target.closest('.pp-pop .pp-pop-h'); if (!h || e.target.closest('button, input, select')) return;
            const w = h.closest('.pp-pop'), r = w.getBoundingClientRect(), x0 = e.clientX, y0 = e.clientY; e.preventDefault();
            Object.assign(w.style, { left: r.left + 'px', top: r.top + 'px', transform: 'none', margin: '0' }); w.classList.add('moving');
            const mv = ev => { w.style.left = Math.max(-r.width + 60, Math.min(innerWidth - 60, r.left + ev.clientX - x0)) + 'px'; w.style.top = Math.max(0, Math.min(innerHeight - 40, r.top + ev.clientY - y0)) + 'px'; };
            const up = () => { document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up); w.classList.remove('moving'); };
            document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
        }, true); }
        $('ppFlS').onclick = e => { const f = e.target.closest('[data-fx]'); if (f) { flAct(f.dataset.fx); return; } const b = e.target.closest('[data-s]'); if (b) shapeAct(b.dataset.s); };
    }
    /* 🗂 위 막대 접기 (도련 12-20 '카테고리가 많아져 길어졌어 · 기본 = CSS · SVG 접힘') : 접힘 = CSS · SVG 숨김 (지금 그 모드면 그것만 보여요) · 이 기기에 기억 · 예시 보기가 쓰면 펼쳐요 */
    function modeFold() { if (P.mfold == null) { let v = '1'; try { v = localStorage.getItem('mallang-pp-mfold') || '1'; } catch (e) { /* 기본 = 접힘 */ } P.mfold = v !== '0'; }
        const m = document.querySelector('#ppBarX .pp-mode'), b = m && m.querySelector('[data-mfold]'); if (!m) return; m.classList.toggle('fold', P.mfold);
        if (b) { b.textContent = P.mfold ? '🧩🌀 ›' : '‹'; b.title = P.mfold ? 'CSS · SVG 펼치기' : 'CSS · SVG 접기'; } if (P.rszPlace) P.rszPlace(); }
    window.ppModeFold = v => { P.mfold = !!v; try { localStorage.setItem('mallang-pp-mfold', P.mfold ? '1' : '0'); } catch (e) { /* 그대로 */ } modeFold(); };
    function modeBtns() { document.querySelectorAll('#ppBarX [data-m]').forEach(b => b.classList.toggle('on', b.dataset.m === (P.mo ? 'mo' : P.mode))); }
    /* 🎬 모션 레이어 (도련 12-15 '모션도 임시보관 · 도안저장 · 씰 시트처럼 여러 개') : 레이어 하나 = 움직이는 스티커 한 장
       - L.mo = 모션 전부 (js/motion.js 모션 · 그 안 층 · 시간 · 글자 줄) · L.mb = 종이 위 정사각 상자 { x, y = 종이 비율 · s = 한 변 / 종이 폭 }
       - L.cv = 종이 위에 보일 한 장면 (moStill · 가운데 시각) · 🎬 모션 칸 = 고른 모션 레이어를 고쳐요 (아래 시간 막대 = 그 안 층)
       - 저장 : 임시보관 = o.mo · o.mb · 도안완료 = moBake (장면 띠 · 2단계) */
    const moSide = L => Math.max(8, Math.round(L.mb.s * P.W));
    const moWs = L => Math.min(512, moSide(L) * 512 / Math.max(P.W, P.H));   // 🎬 상자 = 모션 세상 (512) 의 몇 칸? : 모션 크기 = 종이 크기 기준 그대로 (종이 긴 쪽 = 512 · 1821 까지와 같게 · 도련 12-15 '모션 글씨 72 가 너무 작아') · 상자를 키우면 = 더 넓게 보여요 (늘어나지 않아요)
    const moXY = L => [Math.round(L.mb.x * P.W), Math.round(L.mb.y * P.H)];
    function moBoxDef() { const s = Math.max(P.W, P.H) / P.W; return { x: (1 - s) / 2, y: (P.H - s * P.W) / 2 / P.H, s }; }   // 🎬 상자 = 종이 전체 (긴 쪽 정사각 · 도련 12-16 '그림 · 곡선처럼 종이 전체에 그릴 수 있어야')
    function moFit(L) {                                                         // 📐 종이 크기가 바뀌면 상자도 종이 전체로 (그림은 종이 위 그 자리 그대로 : 모션 안 층 자리를 상자 가운데 차이만큼 옮겨요)
        if (!L || L.type !== 'mo' || !L.mb || L.pending) return; const F = moBoxDef(), m = L.mb;
        if (Math.abs(m.s - F.s) < 1e-6 && Math.abs(m.x - F.x) < 1e-6 && Math.abs(m.y - F.y) < 1e-6) return;
        const k = 512 / Math.max(P.W, P.H), so = moSide(L), dx = (m.x * P.W + so / 2 - P.W / 2) * k, dy = (m.y * P.H + so / 2 - P.H / 2) * k;
        if (moN(L)) { try { const J = JSON.parse(L.mo); (J.layers || []).forEach(l => { l.x = (+l.x || 0) + dx; l.y = (+l.y || 0) + dy; ['x', 'y'].forEach(q => ((l.keys && l.keys[q]) || []).forEach(kk => { kk.v = (+kk.v || 0) + (q === 'x' ? dx : dy); })); }); L.mo = JSON.stringify(J); } catch (e) { } }
        L.mb = F; L._bk = null;
    }
    function moEngine() {                                                       // 모션 그리기 엔진 (js/motion.js) · 안 보여도 장면 그림은 만들어요 (폰 · 임시보관 열 때)
        if (window.moApp && window.moApp.render) return Promise.resolve(window.moApp);
        return jsNeed('motion').then(() => { const host = (P.o && P.o.L.closest('#tbWs') && P.o.L.parentElement) || document.body, had = document.getElementById('moRoot'); let r; try { r = window.moBoot(host); } finally { const R = document.getElementById('moRoot'); if (R && !had && !P.mo) R.hidden = true; } moHook(); return window.moApp; });
    }
    function moHook() { const A = window.moApp; if (A && !A._pp) { A._pp = 1; A.onSave = s => { let L = P.moL; if (L && P.mo && L.pending) { if (!moN({ mo: s })) return; histSt(); const N = addLayer('mo', L.name, { mb: L.mb, mo: s }); P.moL = P.cur = L = N; paintLayers(); paintProps(); }   // 🎬 처음 층을 만들면 = 모션 레이어가 생겨요
            if (L && P.mo) { L.mo = s; P.dirty = true; clearTimeout(P.moT); P.moT = setTimeout(() => moStill(L), 600); } }; } }   // 모션에서 바뀔 때마다 = 그 레이어에 (임시보관 · 도안완료에 같이)
    function moQuick(L) { const g = L.cv.getContext('2d'), s2 = moSide(L), [x, y] = moXY(L); g.clearRect(0, 0, P.W, P.H); if (L._mf) g.drawImage(L._mf, x, y, s2, s2); renderAll(); }   // 끄는 동안 = 마지막 장면을 늘려서
    function moStill(L) {
        if (!L || L.type !== 'mo' || !L.mb || L.pending) return; moFit(L); const v = L._sv = (L._sv || 0) + 1;
        moEngine().then(A => { if (!A || v !== L._sv || !P.on) return; const s2 = moSide(L), c = A.render(L.mo, null, Math.min(1024, s2), moWs(L)); L._mf = c; moQuick(L); thumbsSoon(); if (P.cur === L) drawOv(); }).catch(() => { });
    }
    function moShow(on) {                                                       // 🎬 모션 칸 = 고른 모션 레이어 고치기 (없으면 하나 만들어요) · js/motion.js 가 세 칸 자리에 #moRoot 를 덮어요 (같은 페이지)
        on = !!on; if (!P.o || (!on && !P.mo)) return; const body = P.o.L.parentElement, ws = body.closest('#tbWs');
        if (on) {
            let L = P.cur && P.cur.type === 'mo' ? P.cur : [...P.layers].reverse().find(l => l.type === 'mo');
            if (!L) { const f = ''; if (moN({ mo: f })) { histSt(); L = addLayer('mo', lyName('mo'), { mb: moBoxDef(), mo: f }); P.dirty = true; } else L = { pending: true, type: 'mo', id: -1, name: lyName('mo'), mb: moBoxDef(), mo: '' }; }   // 없으면 = 아직 안 만든 모션 (층을 하나 만들면 그때 레이어가 생겨요 · 도련 12-15)
            moFit(L); if (!L.pending) P.cur = L; P.moL = L;
        } else if (P.moL && !P.moL.pending) { moStill(P.moL); }
        P.mo = on; body.classList.toggle('pp-mo-on', on); if (ws) ws.classList.toggle('pp-mo-on', on); modeBtns(); paintLayers(); paintProps(); drawOv();
        if (!on) { moLyCard(false); const r = $('moRoot'); if (r) r.hidden = true; P.moL = null; const st = $('ppStage'); if (st && PaperView.take(P, P.W, P.W / 2, P.H / 2, st.clientWidth, st.clientHeight)) view(); viewFlags(false); drawOv(); return; }   // 🤝 모션에서 옮기고 키운 그대로
        commitFloat(); penEnd();
        moMake().then(r => { if (!r || !P.mo || !P.moL) return; moHook(); window.moApp.load(P.moL.mo); moList(); moLyCard(true); if (window.moApp.take) window.moApp.take();
            if (r.hidden) { r.style.opacity = '0'; r.hidden = false; requestAnimationFrame(() => requestAnimationFrame(() => { r.style.opacity = ''; })); } moSync(); })   // 보일 때 자리 잡는 한 틀은 가려요
            .catch(() => { P.mo = false; P.moL = null; body.classList.remove('pp-mo-on'); if (ws) ws.classList.remove('pp-mo-on'); modeBtns(); say('🎬 모션을 불러오지 못했어요 · 다시 눌러 보세요'); });
    }
    function moLyCard(on) {                                                     // 🗂️ 모션 칸에서도 같은 레이어 카드 (도련 12-15 '모션에도 그림 · 곡선 · css · svg · 모션 레이어가 같이') : 카드 그대로 모션 왼쪽 위로 옮겨요 · 나오면 제자리
        const ly = $('ppLy'), c = ly && ly.closest('.pp-rbox'); if (!c) return;   // 🗂️ 레이어 카테고리 통째로 (레이어 · 고른 레이어 · 칼선 · 1826)
        if (on) { const host = document.querySelector('#moRoot #moLyHost'); if (!host || c.parentElement === host) return; const ph = document.createElement('div'); ph.className = 'pp-rbox-ph'; ph.style.cssText = 'flex:1 1 auto;min-height:0'; c.before(ph); P.lyHome = [c.parentElement, ph]; host.appendChild(c); if (window.moApp && moApp.lyTab) moApp.lyTab(moApp.lyTab()); }   // 빈 자리 = 끝 단추가 아래에 그대로
        else if (P.lyHome) { const [p, n] = P.lyHome; P.lyHome = null; if (p.isConnected) p.insertBefore(c, n && n.parentNode === p ? n : null); else c.remove(); if (n) n.remove(); }
    }
    function moFix() { if (!P.mo || (P.moL && P.moL.pending && !(P.cur && P.cur.type === 'mo'))) return; const L = P.cur && P.cur.type === 'mo' ? P.cur : [...P.layers].reverse().find(l => l.type === 'mo'); if (!L) { moShow(false); return; } if (L !== P.moL) moPick(L); else moSync(); }   // 🎬 모션 칸에서 레이어를 지우거나 복제한 뒤
    function moPick(L) { if (!L || !P.mo) return; moFit(L); if (P.moL && P.moL !== L) moStill(P.moL); P.cur = L; P.moL = L; P.moPk = ''; window.moApp.load(L.mo); moList(); moSync(); paintLayers(); }
    function moList() { const A = window.moApp; if (!A || !A.list) return; A.list([...P.layers].reverse().filter(l => l.type === 'mo').map(l => ({ id: l.id, name: l.name, on: l === P.moL })),
        id => moPick(P.layers.find(l => l.id === id)), () => { histSt(); const N = addLayer('mo', lyName('mo'), { mb: moBoxDef(), mo: '' }); P.dirty = true; moStill(N); moPick(N); }); }
    // 🎬 모션 미리 불러 두기 (도련 12-14 '모션 누르면 새로 불러오듯 깜박') : 그림판을 열고 잠시 뒤 js/motion.js 를 읽고 숨긴 채 만들어 둬요 → 모션을 누르면 칸만 바뀌어요
    function moPre() { setTimeout(() => { if (P.on && P.o && P.o.L.closest('#tbWs')) moMake().catch(e => console.error('🎬 모션 미리 불러오기 실패', e)); }, 900); }   // 📱 폰 그림판은 모션 칸이 없어요
    function moMake() {
        const body = P.o && P.o.L.parentElement; if (!body) return Promise.resolve(null);
        return (window.moBoot ? Promise.resolve() : jsNeed('motion')).then(() => { const had = $('moRoot'); let r; try { r = window.moBoot(body); } finally { const R = document.getElementById('moRoot'); if (R && !had && !P.mo) R.hidden = true; } moHook(); return r; });   // 🛟 모션이 켜지다 멈춰도 늘 숨겨요 (안 그러면 세 칸을 덮어요 · 12-20)
    }
    function moApi() { return $('moRoot') && window.moApp || null; }          // 🎬 모션 칸 안 (js/motion.js window.moApp)
    function moSync() {                                                         // 모션 칸에 = 그 레이어 상자 (정사각) · 실제 크기 · 칸 너비 · 바탕 = 그 레이어 아래 그림 (상자만큼)
        const A = P.mo && moApi(), L = P.moL; if (!A || !P.o || !L) return; const s2 = moSide(L), [bx, by] = moXY(L), i = L.pending ? P.layers.length : P.layers.indexOf(L);
        const pk = [L.id, s2, bx, by, i, P.hist.length, P.W, P.H].join();
        if (pk !== P.moPk) { P.moPk = pk; const c = mkCv(P.W, P.H), g = c.getContext('2d'); for (const l of P.layers.slice(0, i)) { if (!l.vis) continue; g.globalAlpha = l.op; g.globalCompositeOperation = l.blend || 'source-over'; g.drawImage(envFull(l), 0, 0); } P.moPaper = c.toDataURL('image/png'); P.moPop = 1; }   // 종이 = 다른 칸과 같은 종이 한 장 통째 (도련 12-15 '같은 종이인데 모션만 달라' · 1827) · 상자 = 그 위 점선
        const E = P.o.R.querySelector('.pp-end'), endh = E ? Math.max(0, P.o.R.getBoundingClientRect().bottom - E.getBoundingClientRect().top) : 0;   // 끝 단추 자리 = 모션 오른쪽 칸이 비워 둬요
        A.sync({ W: s2, H: s2, ws: moWs(L), sw: mmW() ? MM_PX * mmW() * s2 / P.W : 0, lw: P.o.L.offsetWidth, rw: P.o.R.offsetWidth, paper: P.moPaper, pop: P.moPop, endh, fr: [bx / s2, by / s2, P.W / s2, P.H / s2] }); }
    function setMode(m) {
        if (P.mode === m) return; commitFloat(); penEnd(); P.mode = m; P.sel = null; P.pt = null; P.many = []; P.mpts = []; P.addSel = false; paintFloats();
        const want = shpM(m) ? 'vec' : m;   // 💠 모양 · 🔲 패턴 = 그 레이어 (곡선 + shp · pat)
        if (shpM(m)) { if (!shpLy(P.cur)) { const L = [...P.layers].reverse().find(shpLy); if (L) P.cur = L; else say(m === 'pat' || m === 'gpat' ? '🔲 왼쪽 부품을 누르면 패턴 레이어가 생겨요 (오른쪽 ＋ 패턴 으로 먼저 만들어도 돼요)' : '💠 왼쪽 부품을 누르면 모양 레이어가 생겨요 (오른쪽 ＋ 모양 으로 먼저 만들어도 돼요)'); } }
        else if (m === 'flt') { const F = P.cur && P.layers.find(l => l.type === 'fx' && l.src === P.cur.id); if (F) P.cur = F; if (fltL()) P.cur = fltL(); else say(stkNo(), 2600); }   // 그림 레이어를 골라 둔 채 오면 = 그 그림으로 만든 필터 레이어로
        else if (!P.cur || P.cur.type !== want) {                                       // 그 모드의 레이어로 (없으면 새로)
            const L = [...P.layers].reverse().find(l => l.type === want);
            if (L) P.cur = L; else say(m === 'shp' ? '💠 왼쪽 ● 놓기 부품을 누르면 곡선 레이어에 모양이 생겨요' : want === 'vec' ? '✒️ 그리면 곡선 레이어가 생겨요' : want === 'css' ? '🧩 왼쪽 기능을 누르면 CSS 레이어가 생겨요' : want === 'svg' ? '🌀 왼쪽에서 모양을 넣으면 SVG 레이어가 생겨요' : '🖌️ 그리면 그림 레이어가 생겨요');   // 미리 만들지 않아요 (도련 12-15)
        }
        P.tool = m === 'flt' ? 'flt' : m === 'px' ? 'brush' : m === 'css' ? 'cbmove' : m === 'svg' ? 'sbmove' : shpM(m) ? 'shp' : 'pen'; P.shpSt = -1; P.shpHd = -1; P.xsel = false; if (m === 'css' || m === 'svg') P.rTab = 'bk';
        modeBtns(); paintTools(); renderAll(); paintLayers(); paintProps(); fltKnobs();
    }
    const lyName = t => t === 'gshp' ? '⚡모양 ' + (P.layers.filter(l => l.gsh && l.shp).length + 1) : t === 'gpat' ? '⚡패턴 ' + (P.layers.filter(l => l.gsh && l.pat).length + 1) : t === 'fx' ? '필터 ' + (P.layers.filter(l => l.type === 'fx').length + 1) : t === 'pat' ? '패턴 ' + (P.layers.filter(l => l.pat && !l.gsh).length + 1) : t === 'shp' ? '모양 ' + (P.layers.filter(l => l.shp && !l.gsh).length + 1) : t === 'mo' ? '모션 ' + (P.layers.filter(l => l.type === 'mo').length + 1) : t === 'svg' ? 'SVG ' + (P.layers.filter(l => l.type === 'svg').length + 1) : t === 'px' ? '그림 ' + (P.layers.filter(l => l.type === 'px').length + 1) : t === 'css' ? 'CSS ' + (P.layers.filter(l => l.type === 'css').length + 1) : '곡선 ' + (P.layers.filter(l => l.type === 'vec' && !l.shp && !l.pat).length + 1);
    function setTool(t) {
        if (t === P.tool) return; P.flStamp = t === 'stamp' && P.fl ? P.fl.cv : null; commitFloat(); penEnd(); P.tool = t; if (t === 'move' && P.mode === 'px') liftAll();   // ✋ 선택 = 레이어 그림 전체를 틀로 (12-20)   // 🖼 떼어 낸 그림을 들고 ⭐ 스탬프로 오면 = 그 그림으로 스탬프를 만들 수 있어요
        P.joinA = null; P.mpts = []; if (t === 'direct') { P.pm = 'move'; P.addHover = null; $('ppStage').dataset.pm = 'move'; } if (!['select', 'direct'].includes(t)) { P.pt = null; } if (!['select', 'direct', 'paint'].includes(t)) P.sel = null;   // ◦ 점 고치기 = 처음엔 ✋ 옮기기 · 주석 뒤에 숨어 있던 줄을 앞으로 (12-21)
        paintTools(); drawOv(); paintFloats(); paintProps();
        $('ppStage').dataset.tool = t;
    }
    const sl = (k, n, v, min, max, step, unit) => `<label class="pp-sl">${n}<input type="range" data-k="${k}" min="${min}" max="${max}" step="${step || 1}" value="${v}"><b>${unit === '%' ? Math.round(v * 100) + '%' : v + (unit || '')}</b></label>`;
    function paintTools() {
        P.o.L.classList.toggle('pp-cssm', P.mode === 'css' || P.mode === 'svg' || P.mode === 'flt' || isShp()); P.o.L.classList.toggle('pp-sfm', P.mode === 'flt');
        P.o.L.classList.toggle('pp-pxm', P.mode === 'px'); P.o.L.classList.toggle('pp-shpm', isShp());                                         // 🖌️ 그림 모드 = 📎 사진만 (🌀 그림 → 곡선 · 🖌️ 그림 → 곡선 = 곡선 모드에 · 도련 11-29)                  // 🧩 블록 모드 = 📥 사진 · 🎨 색 칸 없이 (그림 · 곡선에 있어요 · 도련 11-18)
        if (P.mode === 'flt') { stkTools(); return; }
        if (P.mode === 'css') { cbTools(); return; }
        if (P.mode === 'svg') { sbTools(); return; }
        if (isShp()) { shpTools(); return; }
        const V = P.mode === 'vec', T = V ? T_VC : T_PX;
        $('ppToolT').innerHTML = V ? '✒️ 곡선 도구<em>클릭 = 꺾인 점 · 끌면 곡선</em>' : '🖌️ 그림 도구<em>펜 압력 · 떨림 보정</em>';
        $('ppTools').innerHTML = T.map(([k, i, n]) => `<button type="button" data-t="${k}" data-e="${i}" class="${k === P.tool ? 'on' : ''}">${icTile(k, i)}<small>${n}</small></button>`).join('');
        let h = '';
        if (V) h = (P.tool === 'direct' ? `<h4>점 고치기 방법</h4><div class="pp-chips pick pp-pm">${PM.map(([k, n]) => `<button type="button" data-pm="${k}" class="${k === (P.pm || 'move') ? 'on' : ''}">${n}</button>`).join('')}</div><label class="pp-allpt" title="고르지 않아도 이 레이어 모든 모양의 점이 보여요 · 보이는 점은 바로 눌러 고쳐요 (도련 12-01)"><input type="checkbox" data-allpt${P.allPts ? ' checked' : ''}> 점 모두 보기</label><label class="pp-allpt" title="손잡이 (파란 선) 기울기를 왼쪽 · 오른쪽 따로 (끈 점은 꺾인 점이 돼요 · 도련 12-01)"><input type="checkbox" data-hsep${P.hSep ? ' checked' : ''}> 손잡이 따로 (기울기)</label>`   // ◦ 고르고 → 점 · 선 누르기 (도련 11-29 · 왼쪽 메뉴 · 예전 떠 있는 점 막대)
            : '')   // 점 찍기 방법 안내는 없앴어요 (도련 11-29 '찍어 보면 금방 알아요')
            + sl('vsw', '선 굵기', P.vsw, 0, 40, 1, 'px') + sl('vround', '둥글기', P.vround, 0, 80, 1, '') + sl('op', '투명도', P.op, .05, 1, .05, '%')
            + sl('polyN', '다각형 변', P.polyN || 6, 3, 12, 1, '') + sl('radN', '빙글 복사', P.radN || 6, 2, 24, 1, '개')
            + (simpOn() ? sl('simpE', '🖌 단순화 세기', P.simpE || 3, 1, 10, 1, '') + sl('simpR', '🖌 브러시 크기', P.simpR || 20, 6, 60, 1, 'px') + `<p class="pp-hint">🖌 문지르면 점이 줄어요</p>` : '')
            + (pickOn() ? sl('pickR', '🎯 범위', P.pickR || 14, 6, 40, 1, 'px') + ((P.pm || 'move') === 'move' ? `<p class="pp-hint">빈 곳을 끌면 🎯 여러 점 · Ctrl = 하나씩 더 · Shift = 사이 점 모두</p>` : '') : '');   // 설명 글은 감으로 알 수 없는 것만 (도련 12-21)
        else {
            if (P.tool === 'brush') h += `<h4>붓 모양</h4><div class="pp-brushes">${BRUSH.map(([k, n]) => `<button type="button" data-b="${k}" class="${k === P.brush ? 'on' : ''}"><canvas width="160" height="52" data-pv="${k}"></canvas><span>${n}</span></button>`).join('')}</div>`;
            if (P.tool === 'stamp') h += `<h4>스탬프 모양</h4><div class="pp-chips pick">${STAMPS.map(([k, n]) => `<button type="button" data-stk="${k}" class="${k === (P.stampK || 'heart') ? 'on' : ''}">${n}</button>`).join('')}<button type="button" data-stj="1" class="${P.stampJ !== false ? 'on' : ''}">🎲 흩뿌리기</button></div>` + myStampUI();
            if (P.tool === 'grad') h += `<h4>그라데이션</h4><div class="pp-chips pick"><button type="button" data-gs="linear" class="${(P.gradS || 'linear') === 'linear' ? 'on' : ''}">➖ 직선</button><button type="button" data-gs="radial" class="${P.gradS === 'radial' ? 'on' : ''}">⭕ 원형</button><button type="button" data-gk="clear" class="${(P.gradK || 'clear') === 'clear' ? 'on' : ''}">지금 색 → 투명</button><button type="button" data-gk="two" class="${P.gradK === 'two' ? 'on' : ''}">지금 색 → <i style="background:${P.recent[0] || '#fff'}"></i> 최근 색</button></div><p class="pp-hint">🫧 그린 곳만 켜면 그림 안에만</p>`;
            if (['brush', 'pencil', 'marker'].includes(P.tool)) h += `<div class="pp-chips pick"><button type="button" data-qs="1" class="${P.qshape !== false ? 'on' : ''}">✨ 선 정리 (그리다 멈추면 반듯하게)</button></div>`;
            if (P.tool === 'shape') h += `<h4>모양</h4><div class="pp-chips pick">${[['rect', '네모'], ['ellipse', '동그라미'], ['line', '선']].map(([k, n]) => `<button type="button" data-sk="${k}" class="${k === P.shapeK ? 'on' : ''}">${n}</button>`).join('')}<button type="button" data-sf="1" class="${P.shapeFill ? 'on' : ''}">🎨 채우기</button></div>`;
            h += sl('size', '크기', P.size, 1, 120, 1, 'px') + sl('op', '투명도', P.op, .05, 1, .05, '%');
            if (!['fill', 'drop', 'lasso', 'move', 'zoom', 'text', 'grad', 'smudge'].includes(P.tool)) { const B = brushOf(), softOK = !B.hard && !B.pix && !B.tex && !B.stamp && B.soft == null;   // 쓰는 붓에 먹는 것만 보여요 (도련 11-29 · 연필 · 그림 · 크레용 · 수채 · 스탬프 = 가장자리가 정해진 붓)
                h += (softOK ? sl('soft', '번짐', P.soft, 0, 1, .05, '%') : '') + (P.tool === 'air' ? sl('flow', '뿌리는 양', P.flow == null ? .12 : P.flow, .02, .5, .02, '%') : '') + sl('stab', '떨림 보정', P.stab, 0, .95, .05, '%');
                if (P.qshape !== false && ['brush', 'pencil', 'marker'].includes(P.tool)) h += sl('qsK', '✨ 정리 세기', P.qsK || 5, 1, 10, 1, ''); }
            if (P.tool === 'smudge') h += sl('smk', '문지르는 힘', P.smk == null ? .6 : P.smk, .1, 1, .05, '%');
        }
        $('ppOpt').innerHTML = h;
        $('ppOpt').querySelectorAll('canvas[data-pv]').forEach(c => brushPreview(c, c.dataset.pv));
    }
    function onOpt(e) {
        const r = e.target.closest('input[type=range]');
        if (r && e.type === 'input') {
            const k = r.dataset.k, v = +r.value; P[k] = v; r.nextElementSibling.textContent = k === 'op' || k === 'soft' || k === 'stab' || k === 'smk' || k === 'flow' ? Math.round(v * 100) + '%' : v + (k === 'size' || k === 'vsw' || k === 'simpR' ? 'px' : k === 'radN' ? '개' : '');
            if (P.mode === 'vec' && P.sel) { histVec(P.cur); if (k === 'vsw') P.sel.sw = v; if (k === 'op') P.sel.op = v; if (k === 'vround' && P.sel.k === 'rect') P.sel.r = v; P.cur.dirtyV = true; renderAll(); }
            return;
        }
        if (e.type !== 'click') return;
        const b = e.target.closest('[data-b]'); if (b) { P.brush = b.dataset.b; paintTools(); }
        const sk = e.target.closest('[data-sk]'); if (sk) { P.shapeK = sk.dataset.sk; paintTools(); }
        const sf = e.target.closest('[data-sf]'); if (sf) { P.shapeFill = !P.shapeFill; paintTools(); }
        const stk = e.target.closest('[data-stk]'); if (stk) { P.stampK = stk.dataset.stk; paintTools(); }
        if (e.target.closest('[data-stj]')) { P.stampJ = P.stampJ === false; paintTools(); }
        const sdel = e.target.closest('[data-stdel]'); if (sdel) { myStampDel(+sdel.dataset.stdel); return; }
        if (e.target.closest('[data-stmk]')) { myStampMake(); return; }
        if (e.target.closest('[data-sttint]')) { P.stampTint = !P.stampTint; paintTools(); }
        const gs = e.target.closest('[data-gs]'); if (gs) { P.gradS = gs.dataset.gs; paintTools(); }
        const gk = e.target.closest('[data-gk]'); if (gk) { P.gradK = gk.dataset.gk; paintTools(); }
        if (e.target.closest('[data-qs]')) { P.qshape = P.qshape === false; paintTools(); }
        const pmb = e.target.closest('[data-pm]'); if (pmb) pmSet(pmb.dataset.pm);
        if (e.target.matches && e.target.matches('[data-allpt]')) { P.allPts = e.target.checked; paintTools(); drawOv(); }   // 👁 점 모두 보기
        if (e.target.matches && e.target.matches('[data-hsep]')) { P.hSep = e.target.checked; paintTools(); }   // ✂️ 손잡이 따로 (기울기)
    }

    /* ---------- 🎨 색 ---------- */
    function rgbHsv(r, g, b) { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let h = 0; if (d) { h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; if (h < 0) h += 360; } return [h, mx ? d / mx : 0, mx]; }
    function colorWire() {
        const sv = $('ppSv'), hue = $('ppHue');
        const hx = hue.getContext('2d'), g = hx.createLinearGradient(0, 0, 300, 0); [0, 60, 120, 180, 240, 300, 360].forEach((d, i) => g.addColorStop(i / 6, `hsl(${d},100%,50%)`)); hx.fillStyle = g; hx.fillRect(0, 0, 300, 24);
        const drag = (el, f) => el.addEventListener('pointerdown', e => { try { el.setPointerCapture(e.pointerId); } catch (er) {} const mv = ev => { const r = el.getBoundingClientRect(); f(Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)), Math.max(0, Math.min(1, (ev.clientY - r.top) / r.height))); }; mv(e); el.onpointermove = mv; el.onpointerup = () => { el.onpointermove = null; pushRecent(); }; });
        drag(sv, (x, y) => { P.hsv[1] = x; P.hsv[2] = 1 - y; setColor(rgbHex(...hsvRgb(...P.hsv)), true); });
        drag(hue, x => { P.hsv[0] = x * 359.9; setColor(rgbHex(...hsvRgb(...P.hsv)), true); });
        $('ppSw').innerHTML = SW.map(c => `<i style="background:${c}" data-c="${c}"></i>`).join('');
        $('ppSw').onclick = e => { const i = e.target.closest('[data-c]'); if (i) { setColor(i.dataset.c); pushRecent(); } };
        $('ppRec').onclick = e => { const i = e.target.closest('[data-c]'); if (i) setColor(i.dataset.c); };
        $('ppColIn').oninput = e => setColor(e.target.value); $('ppColIn').onchange = () => pushRecent();   // 🎨 색 직접 (도련 12-17)
        setColor(P.color);
    }
    function setColor(c, keepHsv) {
        P.color = c; if (!keepHsv) P.hsv = rgbHsv(...hexRgb(c));
        const sv = $('ppSv'); if (!sv) return; const x = sv.getContext('2d'), W = sv.width;
        x.fillStyle = `hsl(${P.hsv[0]},100%,50%)`; x.fillRect(0, 0, W, W);
        let g = x.createLinearGradient(0, 0, W, 0); g.addColorStop(0, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, W, W);
        g = x.createLinearGradient(0, 0, 0, W); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, W, W);
        x.beginPath(); x.arc(P.hsv[1] * W, (1 - P.hsv[2]) * W, 8, 0, 7); x.lineWidth = 3; x.strokeStyle = '#fff'; x.stroke(); x.lineWidth = 1.5; x.strokeStyle = '#5b3f4a'; x.stroke();
        const hue = $('ppHue'), hx = hue.getContext('2d'); colorHue(hx);
        $('ppNow').style.background = c; const ci = $('ppColIn'); if (ci && /^#[0-9a-f]{6}$/i.test(c) && document.activeElement !== ci) ci.value = c;
        $('ppSw').querySelectorAll('i').forEach(i => i.classList.toggle('on', i.dataset.c.toLowerCase() === c.toLowerCase()));
        $('ppRec').innerHTML = P.recent.map(r => `<i style="background:${r}" data-c="${r}"></i>`).join('');
        if (P.mode === 'vec' && P.sel && P.tool === 'select' && P.selFill) { /* 칠 · 선 은 버튼으로 */ }
    }
    function colorHue(hx) { const g = hx.createLinearGradient(0, 0, 300, 0); [0, 60, 120, 180, 240, 300, 360].forEach((d, i) => g.addColorStop(i / 6, `hsl(${d},100%,50%)`)); hx.fillStyle = g; hx.fillRect(0, 0, 300, 24); const x = P.hsv[0] / 360 * 300; hx.lineWidth = 3; hx.strokeStyle = '#fff'; hx.strokeRect(x - 3, 1, 6, 22); hx.lineWidth = 1; hx.strokeStyle = '#5b3f4a'; hx.strokeRect(x - 4, 0, 8, 24); }
    function pushRecent() { P.recent = [P.color].concat(P.recent.filter(c => c !== P.color)).slice(0, 5); $('ppRec').innerHTML = P.recent.map(r => `<i style="background:${r}" data-c="${r}"></i>`).join(''); }

    /* ================= 보기 (확대 · 손바닥 · 맞춤) ================= */
    function fit() {
        const st = $('ppStage'); if (!st || !st.clientWidth) return;
        PaperView.fit(P, st.clientWidth, st.clientHeight); view(); moSync();   // 🧻 js/paperview.js (모션과 한 벌)
    }
    function view() {
        const d = $('ppDoc'); if (!d) return; const k = P.base * P.z;
        Object.assign(d.style, { width: P.W + 'px', height: P.H + 'px', transform: PaperView.css(P) });   // 옮기기 · 확대 · 돌리기 = js/paperview.js
        const mw = mmW(), kr = mw ? MM_PX * mw / P.W : 0;                 // 📏 100% = 실제 크기 (도련 11-14 · 실제 mm 를 모르는 종이만 맞춤 기준)
        $('ppZ').textContent = Math.round((kr ? k / kr : P.z) * 100) + '%'; $('ppZ').title = kr ? '100% = 실제 크기' : '100% = 맞춤'; paintFloats(); hiSoon();
        if (!P.mo) { const st = $('ppStage'); if (st) PaperView.share(P, P.W, P.W / 2, P.H / 2, st.clientWidth, st.clientHeight); }   // 🤝 모션과 같은 보기 하나
    }
    function zoomAt(f, cx, cy) {
        const E = $('ppStage'), st = E.getBoundingClientRect(); PaperView.zoomAt(P, f, cx == null ? null : cx - st.left - E.clientLeft, cy == null ? null : cy - st.top - E.clientTop, E.clientWidth, E.clientHeight); view();
    }
    function onView(v) {
        if (v === 'in') zoomAt(1.25); if (v === 'out') zoomAt(1 / 1.25); if (v === 'fit') fit(); if (v === 'real') realSize();
        if (v === 'hand') { P.hand = !P.hand; }
        if (v === 'wrap') { P.wrap = !P.wrap; say(P.wrap ? '🔁 이어그리기 : 오른쪽 끝을 넘으면 왼쪽에서 이어져요' : '이어그리기 끔'); }
        if (v === 'grid') P.grid = !P.grid; if (v === 'sym') { const S = [[false, 0], [true, 0], [false, 4], [false, 6], [false, 8]], i = S.findIndex(q => q[0] === !!P.sym && q[1] === (P.symN || 0)), n = S[(i + 1) % S.length]; P.sym = n[0]; P.symN = n[1];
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
        if (L.paints && L.paints.length) {                                     // 🎨 페인트 칸 = 곡선 면 (저장 svg 와 같은 PaintRender.fillPaths · 끄는 동안 = 예전 그림)
            const fp = hiFills(L); if (fp) fp.forEach(q => { x.fillStyle = q.c; x.fill(q.p); }); else { const f = trFills(L); if (f) x.drawImage(f, 0, 0, P.W, P.H); }
        }
        L.shapes.forEach(s => drawShape(x, s)); L._hc = c; L._hk = key; return c;
    }
    function hiFills(L) {                                                      // 🎨 페인트 칸 → [{ c 색, p Path2D }] (바뀔 때만 · 끄는 동안 · 엔진 없으면 null)
        if (!L.paints || !L.paints.length || !window.PaintRender || !window.Trace1 || typeof Path2D === 'undefined') return null;
        if (P.drag && (P.drag.anchor || P.drag.smove || P.drag.vmoveAll || P.drag.handle || P.drag.manyMove)) return null;
        const doc = trDoc(L), key = JSON.stringify([doc.lines, L.paints, P.W, P.H]); if (L._hfk === key) return L._hf;
        clearTimeout(L._hfT); L._hfT = setTimeout(() => {                    // 칠 면 계산 (0.2초쯤) = 손을 뗀 뒤 잠깐 있다가 · 그동안은 예전 칠 그림
            if (!P.on || P.layers.indexOf(L) < 0) return; const d2 = trDoc(L), k2 = JSON.stringify([d2.lines, L.paints, P.W, P.H]), out = [];
            String(PaintRender.fillPaths(d2, Math.round(P.W), Math.round(P.H), 1)).replace(/<path fill="([^"]+)" d="([^"]+)"\/>/g, (m, c, d) => { out.push({ c, p: new Path2D(d) }); return ''; });
            L._hfk = k2; L._hf = out; L._hk = null; renderAll();
        }, 250);
        return null;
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
    function cbLive() {                                                        // 🎬 움직이는 블록 = 그림판에선 진짜 css 로 움직여요 (고른 블록 레이어 · 구운 그림은 첫 장면)
        const L = P.cur, sv = P.on && P.mode === 'svg' && L && L.type === 'svg' && L.vis && window.SB && SB.hasAnim(L), on = !envOn(L) && (sv || (P.on && P.mode === 'css' && L && L.type === 'css' && L.vis && window.CB && CB.hasAnimAll(L))); let el = $('ppLive');
        if (!on) { if (el) el.remove(); P.liveL = null; return; }
        const doc = $('ppDoc'); if (!doc) return; if (!el) { el = document.createElement('div'); el.id = 'ppLive'; el.className = 'pp-live'; doc.insertBefore(el, $('ppOv')); }
        if (sv) {                                                              // 🎬 SVG 움직임도 그림판에서 진짜로 (11-19 · 구운 그림은 첫 장면)
            P.liveL = L; const key = 'sv|' + P.W + 'x' + P.H + JSON.stringify(L.els);
            if (el._k !== key) { el._k = key; el.innerHTML = `<img alt="" style="position:absolute;left:0;top:0;width:${P.W}px;height:${P.H}px" src="${svgData(animFps(SB.build(L, P.W, P.H, '')))}">`; }
            Object.assign(el.style, { left: '0px', top: '0px', opacity: L.op, mixBlendMode: L.blend === 'source-over' ? 'normal' : L.blend }); return;
        }
        if (el._k && el._k.startsWith('sv|')) { el._k = ''; el.innerHTML = ''; }
        P.liveL = L; const bx = L.box, w = Math.max(2, Math.round(bx.w * P.W)), h = Math.max(2, Math.round(bx.h * P.H)), key = w + 'x' + h + '|' + (L.text || '') + JSON.stringify([L.blocks, L.pb, L.pa, L.pfl, L.pfn, L.kids, L.cls]);
        if (el._k !== key) { el._k = key; el.innerHTML = `<style>${animFps(CB.styleText(L, '#ppLive .lv', w, h, 'position:absolute;left:0;top:0;'), true)}</style><div class="lv">${CB.htmlOf(L)}</div>`; }
        Object.assign(el.style, { left: bx.x * P.W + 'px', top: bx.y * P.H + 'px', opacity: L.op, mixBlendMode: L.blend === 'source-over' ? 'normal' : L.blend, transform: bx.r ? `rotate(${bx.r}deg)` : '', transformOrigin: `${w / 2}px ${h / 2}px` });   // 🕹 돌린 상자
    }
    function renderHi() {                                                     // 🔍 선명하게 보기 : 곡선 레이어가 보이고 화면이 종이보다 촘촘할 때만 (그 밖 = ppCv 그대로)
        const h = $('ppHi'), c = $('ppCv'); if (!h || !c) return; clearTimeout(hiT);
        const R = hiBox(), on = !!R && R.s > 1.02 && P.layers.some(l => l.vis && l.type === 'vec' && ((l.shapes && l.shapes.length) || (l.paints && l.paints.length)));
        if (!on) { if (!h.hidden) { h.hidden = true; h.width = h.height = 1; } c.style.visibility = ''; return; }
        hiPlace(h, R); compose(h.getContext('2d'), true, R); h.hidden = false; c.style.visibility = 'hidden';
    }
    let hiT = 0;
    function hiSoon() { const h = $('ppHi'), c = $('ppCv'); if (h && c && !h.hidden) c.style.visibility = ''; clearTimeout(hiT); hiT = setTimeout(renderAll, 90); }   // 옮기거나 키우는 동안 = 밑 그림도 보여요 · 멈추면 다시 선명하게
    function render() {
        const c = $('ppCv'); if (!c) return; if (!P.envTk) { P.envV = (P.envV || 0) + 1; envLoop(); } cbLive(); compose(c.getContext('2d'), true); renderHi();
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
        if (P.gsel) { grpOv(x, k); return; } if (gmOn(P.cur)) x.transform(...P.cur.gm);   // 🔗 묶음 틀만 · 배치된 레이어 = 점 · 손잡이도 그 자리에
        if (P.grid) { x.strokeStyle = 'rgba(107,68,56,.14)'; x.lineWidth = k; for (let i = 50; i < P.W; i += 50) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, P.H); x.stroke(); } for (let j = 50; j < P.H; j += 50) { x.beginPath(); x.moveTo(0, j); x.lineTo(P.W, j); x.stroke(); } }
        if (P.symN) { x.save(); x.strokeStyle = 'rgba(255,111,145,.55)'; x.setLineDash([8 * k, 6 * k]); x.lineWidth = 1.5 * k; const R = Math.hypot(P.W, P.H); for (let i = 0; i < P.symN * 2; i++) { const a = i * Math.PI / P.symN; x.beginPath(); x.moveTo(P.W / 2, P.H / 2); x.lineTo(P.W / 2 + Math.cos(a) * R, P.H / 2 + Math.sin(a) * R); x.stroke(); } x.restore(); }
        if (P.drag && P.drag.gradPv) { x.save(); x.strokeStyle = '#4aa8ff'; x.lineWidth = 2 * k; x.setLineDash([6 * k, 4 * k]); x.beginPath(); x.moveTo(P.drag.a.x, P.drag.a.y); x.lineTo(P.drag.b.x, P.drag.b.y); x.stroke(); x.setLineDash([]); x.fillStyle = P.color; x.beginPath(); x.arc(P.drag.a.x, P.drag.a.y, 7 * k, 0, 7); x.fill(); x.stroke(); x.restore(); }
        if (P.sym) { x.strokeStyle = 'rgba(74,168,255,.6)'; x.setLineDash([8 * k, 6 * k]); x.lineWidth = 1.5 * k; x.beginPath(); x.moveTo(P.W / 2, 0); x.lineTo(P.W / 2, P.H); x.stroke(); x.setLineDash([]); }
        if (P.lasso && P.lasso.length > 1) { x.setLineDash([6 * k, 5 * k]); x.strokeStyle = '#4aa8ff'; x.lineWidth = 1.6 * k; x.beginPath(); P.lasso.forEach((p, i) => i ? x.lineTo(p.x, p.y) : x.moveTo(p.x, p.y)); x.stroke(); x.setLineDash([]); }
        if (P.fl) { if (window.XForm && (P.tool === 'lasso' || P.tool === 'move')) XForm.draw(x, flFrame(), k); else { x.setLineDash([6 * k, 5 * k]); x.strokeStyle = '#4aa8ff'; x.lineWidth = 1.6 * k; const b = P.fl.box; x.strokeRect(b.x + P.fl.dx, b.y + P.fl.dy, b.w, b.h); x.setLineDash([]); } }   // 🕹 조절 틀
        if (P.drag && P.drag.shapePv) shapePx(x, P.drag.a, P.drag.b, true);
        if (P.mode === 'vec') vecOv(x, k);
        if (isShp()) shpOv(x, k);
        if (P.mode === 'css' && P.cur && P.cur.type === 'css' && window.CB) { cbOv(x, k); if (window.XForm && !P.cur.lock && selOn()) XForm.draw(x, cbFrame(P.cur), k); }   // 🕹 상자 조절 틀
        if (P.mode === 'svg' && window.XForm) { const F = xfNow(); if (F) XForm.draw(x, F, k); }   // 🕹 고른 SVG 모양 틀
    }
    function cbOv(x, k) {                                                      // 🧩 본체 = 얇은 점선 · 고른 장식 = 분홍 점선 (종이 위에서 어디를 꾸미는지)
        const L = P.cur, bx = L.box, a = bx.x * P.W, b = bx.y * P.H, w = bx.w * P.W, h = bx.h * P.H, part = P.cbPart || 'blocks';
        x.save(); if (bx.r) { x.translate(a + w / 2, b + h / 2); x.rotate(bx.r * Math.PI / 180); x.translate(-(a + w / 2), -(b + h / 2)); }   // 🕹 돌린 상자 = 장식 칸도 같이
        x.setLineDash([6 * k, 5 * k]); x.lineWidth = 1.4 * k; x.strokeStyle = part === 'blocks' ? '#e0457b' : 'rgba(107,68,56,.35)'; if (!window.XForm || part !== 'blocks') x.strokeRect(a, b, w, h);
        if (part !== 'blocks') {
            const D = Object.fromEntries(CB.decls(L[part] || [])), len = (v, base, d) => { if (v == null) return d; const n = parseFloat(v); return /%$/.test(v) ? base * n / 100 : n; };
            const pw = len(D.width, w, w), ph = len(D.height, h, h), pl = len(D.left, w, 0), pt = len(D.top, h, 0);
            x.strokeStyle = '#e0457b'; x.lineWidth = 2 * k; x.strokeRect(a + pl, b + pt, pw, ph);
            x.setLineDash([]); x.fillStyle = '#e0457b'; x.font = `${Math.round(13 * k)}px sans-serif`; x.fillText(part === 'pb' ? '✨ 장식 1' : '✨ 장식 2', a + pl + 4 * k, b + pt - 5 * k);
        }
        x.restore();
    }

    /* ================= 🖌️ 그림 붓 ================= */
    function brushOf() {                                                       // 지금 도구 → 붓 설정
        const t = P.tool, b = t === 'brush' ? P.brush : t === 'pencil' ? 'pencil' : t === 'marker' ? 'hi' : t === 'air' ? 'air' : t === 'erase' ? 'erase' : t === 'stamp' ? 'stamp' : 'round';
        const R = { pencil: { hard: 1, sp: .15, min: .6, grain: 1 }, round: { sp: .1, taper: 1 }, water: { a: .1, sp: .08, soft: 1 }, crayon: { tex: 1, sp: .2 }, hi: { flat: 1, comp: 'multiply', a: .55, sp: .08, pool: 1 }, glit: { sp: .12, glit: 1 }, air: { air: 1 }, erase: { sp: .1 }, stamp: { stamp: 1, sp: 1.5 }, pixel: { pix: 1, sp: .3 } }[b] || {};
        return Object.assign({ k: b }, R);
    }
    /* 🖼 내 그림 스탬프 (도련 12-16 '자신이 그린걸 스템프로 찍을 수 있었으면') : ➰ 올가미로 떼어 낸 그림 · 없으면 고른 레이어 그림 → 스탬프 · 이 기기에 기억 (앱 안 · 8개까지) */
    const MYST_K = 'malang_pp_mystamps';
    function myStamps() { if (P.myStamps) return P.myStamps; P.myStamps = []; try { (JSON.parse(localStorage.getItem(MYST_K) || '[]')).forEach(q => { const m = { id: q.id, u: q.u, c: null }; const im = new Image(); im.onload = () => { const c = mkCv(im.width, im.height); c.getContext('2d').drawImage(im, 0, 0); m.c = c; if (P.tool === 'stamp') paintTools(); }; im.src = q.u; P.myStamps.push(m); }); } catch (e) { } return P.myStamps; }
    function myStampKeep() { try { localStorage.setItem(MYST_K, JSON.stringify(myStamps().map(m => ({ id: m.id, u: m.u })))); } catch (e) { say('🖼 이 기기에 기억할 자리가 모자라요 · 지금만 쓸 수 있어요'); } }
    function myStampUI() {
        const M = myStamps();
        return `<h4>🖼 내 그림 스탬프<em>${(P.fl || P.flStamp) ? '➰ 떼어 낸 그림으로' : '고른 레이어 그림으로'}</em></h4><div class="pp-chips pick pp-myst">${M.map(m => `<button type="button" data-stk="my${m.id}" class="${P.stampK === 'my' + m.id ? 'on' : ''}" title="내 그림 스탬프">${m.u ? `<img src="${m.u}" alt="">` : '…'}<i data-stdel="${m.id}" title="지우기">✕</i></button>`).join('')}<button type="button" data-stmk="1" class="pp-mystmk">＋ 내 그림으로 만들기</button>${M.length ? `<button type="button" data-sttint="1" class="${P.stampTint ? 'on' : ''}">🎨 고른 색으로 찍기</button>` : ''}</div><p class="pp-hint">${(P.fl || P.flStamp) ? '지금 떼어 낸 그림이 스탬프가 돼요' : '고른 레이어에 그린 그림이 스탬프가 돼요 · 일부만 쓰려면 ➰ 올가미로 먼저 떼어 내요'}</p>`;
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
    function dab(x, px, py, r, B, col) {
        if (B.pix) { const s = Math.max(2, Math.round(P.size / 2) * 2); x.globalAlpha = 1; x.fillStyle = col; x.fillRect(Math.floor(px / s) * s, Math.floor(py / s) * s, s, s); return; }   // 👾 픽셀 아트 = 칸에 딱 · 번짐 없이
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
        P.drag = { stroke: 1, B, cv, last: p, sm: { x: p.x, y: p.y }, erase: B.k === 'erase', alpha: P.op * (B.comp ? (B.a || 1) : 1), comp: L.aLock ? 'source-atop' : (B.comp || 'source-over'), pen: e.pointerType === 'pen', p0: { x: p.x, y: p.y }, pts: P.qshape !== false && ['brush', 'pencil', 'marker'].includes(P.tool) && !B.pix ? [{ x: p.x, y: p.y }] : null };
        stroke(p, e.pressure);
        if (B.air) P.drag.airT = setInterval(() => { if (P.drag && P.drag.stroke) { airDab(P.drag.sm); renderAll(); } }, 40);
        return true;
    }
    function symPts(px, py) {                                                 // ⇋ 좌우 · 🌸 만화경 (돌리고 뒤집기) = 같이 그릴 자리
        const o = []; if (P.sym) o.push([P.W - px, py]);
        if (P.symN) { const cx = P.W / 2, cy = P.H / 2, n = P.symN; for (let i = 0; i < n; i++) { const a = i * 2 * Math.PI / n, co = Math.cos(a), si = Math.sin(a); [[px, py], [2 * cx - px, py]].forEach(([u, v], m) => { if (!i && !m) return; const dx = u - cx, dy = v - cy; o.push([cx + dx * co - dy * si, cy + dx * si + dy * co]); }); } }
        return o;
    }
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
        pxAuto(); const L = P.cur; if (!canPaint(L)) return; histPx(L); const x = L.cv.getContext('2d'), [R, G, B] = hexRgb(P.color), c2 = (P.gradK || 'clear') === 'clear' ? `rgba(${R},${G},${B},0)` : (P.recent[0] || '#ffffff');
        const g = (P.gradS || 'linear') === 'radial' ? x.createRadialGradient(a.x, a.y, 0, a.x, a.y, Math.max(2, Math.hypot(b.x - a.x, b.y - a.y))) : x.createLinearGradient(a.x, a.y, b.x, b.y); g.addColorStop(0, P.color); g.addColorStop(1, c2);
        x.save(); x.globalAlpha = P.op; if (L.aLock) x.globalCompositeOperation = 'source-atop'; x.fillStyle = g; x.fillRect(0, 0, P.W, P.H); x.restore(); P.dirty = true; renderAll();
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
        if (P.cur.type === 'paper' || !P.layers.some(l => l.type === 'px')) { histSt(); P.cur = addLayer('px', lyName('px')); P.dirty = true; paintLayers(); paintProps(); }
    }
    function canPaint(L) {
        if (!L) return false;
        if (!L.vis) { say('👁 숨긴 레이어예요 · 눈을 켜 주세요'); return false; }
        if (L.lock) { say('🔒 잠긴 레이어예요'); return false; }
        if (L.type === 'mo') { say('🎬 모션 레이어예요 · 상자를 끌어 옮기고 · 두 번 눌러 고쳐요'); return false; }
        if (L.type !== 'px') { say(L.type === 'vec' ? '✒️ 곡선 레이어예요 · 그림 레이어를 골라요' : L.type === 'css' ? '🧩 CSS 레이어예요 · 그림 레이어를 골라요' : L.type === 'photo' ? '📎 사진 레이어예요 · 그림 레이어를 골라요' : '🧵 종이예요 · 그림 레이어를 골라요'); return false; }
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
    function pick(p) { const c = mkCv(P.W, P.H), x = c.getContext('2d'); compose(x, false); const d = x.getImageData(Math.floor(p.x), Math.floor(p.y), 1, 1).data; if (d[3] < 10) return; setColor(rgbHex(d[0], d[1], d[2])); pushRecent(); say('💧 이 색을 골랐어요', 900); }
    /* ⬛ 모양 (그림) */
    function shapePx(x, a, b, pv) {
        x.save(); x.strokeStyle = x.fillStyle = P.color; x.lineWidth = Math.max(1, P.size / 2); x.lineCap = x.lineJoin = 'round'; if (pv) x.globalAlpha = P.op;
        x.beginPath();
        if (P.shapeK === 'line') { x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.stroke(); }
        else { if (P.shapeK === 'rect') x.rect(Math.min(a.x, b.x), Math.min(a.y, b.y), Math.abs(b.x - a.x), Math.abs(b.y - a.y)); else x.ellipse((a.x + b.x) / 2, (a.y + b.y) / 2, Math.abs(b.x - a.x) / 2, Math.abs(b.y - a.y) / 2, 0, 0, 6.283); if (P.shapeFill) x.fill(); else x.stroke(); }
        x.restore();
    }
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
    /* 🔤 글씨 (그림 · 곡선) */
    function textInput(p, done) {
        const s = toScr(p), st = $('ppStage'), inp = document.createElement('input'); inp.className = 'pp-tin'; inp.placeholder = '글씨를 쓰고 Enter';
        Object.assign(inp.style, { left: s.x + 'px', top: s.y + 'px', fontSize: Math.max(14, P.size * 4 * scale()) + 'px', color: P.color });
        st.appendChild(inp); setTimeout(() => inp.focus(), 0); P.keyOn = false;
        let ok = false; const fin = () => { if (ok) return; ok = true; P.keyOn = true; const t = inp.value.trim(); inp.remove(); if (t) done(t); };
        inp.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') fin(); if (e.key === 'Escape') { inp.value = ''; fin(); } }); inp.addEventListener('blur', fin);
    }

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
        const m = new DOMMatrix().translate(s.x + s.w / 2, s.y + s.h / 2).rotate(s.rot || 0), q = new Path2D(), w = s.w, h = s.h, x0 = -w / 2, y0 = -h / 2;
        if (s.k === 'rect') { const r = Math.min(s.r || 0, Math.abs(w) / 2, Math.abs(h) / 2); q.roundRect ? q.roundRect(Math.min(x0, -x0), Math.min(y0, -y0), Math.abs(w), Math.abs(h), r) : q.rect(x0, y0, w, h); }
        else if (s.k === 'ellipse') q.ellipse(0, 0, Math.abs(w) / 2, Math.abs(h) / 2, 0, 0, 6.283);
        else if (s.k === 'heart') { const W2 = w / 2, H2 = h / 2; q.moveTo(0, H2); q.bezierCurveTo(-W2 * 1.3, -H2 * .05, -W2 * .9, -H2 * 1.15, 0, -H2 * .45); q.bezierCurveTo(W2 * .9, -H2 * 1.15, W2 * 1.3, -H2 * .05, 0, H2); q.closePath(); }
        else if (s.k === 'poly') { const n = Math.max(3, s.n || 6); for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / n; q.lineTo(Math.cos(a) * w / 2, Math.sin(a) * h / 2); } q.closePath(); }
        else if (s.k === 'star') { for (let i = 0; i < 10; i++) { const rr = i % 2 ? .45 : 1, a = -Math.PI / 2 + i * Math.PI / 5; q.lineTo(Math.cos(a) * w / 2 * rr, Math.sin(a) * h / 2 * rr); } q.closePath(); }
        else if (s.k === 'text') { return null; }
        p.addPath(q, m); return p;
    }
    function fillOf(x, s) {                                                     // 🌈 그라데이션 칠 (모양 크기에 맞춰 · 방향 ga)
        if (!s.grad || !s.fill) return s.fill; if (s.grad.k) return grCanvas(x, s); const b = bbox(s), cx = b.x + b.w / 2, cy = b.y + b.h / 2, a = (s.grad.ang == null ? 90 : s.grad.ang) * Math.PI / 180, L = (Math.abs(b.w * Math.cos(a)) + Math.abs(b.h * Math.sin(a))) / 2;
        const g = x.createLinearGradient(cx - Math.cos(a) * L, cy - Math.sin(a) * L, cx + Math.cos(a) * L, cy + Math.sin(a) * L); g.addColorStop(0, s.fill); g.addColorStop(1, s.grad.c2 || '#ffffff'); return g;
    }
    function maskShape(x, s) {                                                 // 모양 실루엣 (검정) · 합치기 · 빼기 · 겹친 곳 계산용
        x.fillStyle = '#000'; x.strokeStyle = '#000';
        if (s.k === 'group') { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(groupMask(s, x), 0, 0); x.restore(); return; }
        if (s.k === 'text') { x.save(); x.translate(s.x, s.y); x.rotate((s.rot || 0) * Math.PI / 180); x.font = `${s.fs}px Jua, 'Gowun Dodum', sans-serif`; x.textBaseline = 'top'; x.fillText(s.text, 0, 0); x.restore(); return; }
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
        if (s.k === 'text') { x.translate(s.x, s.y); x.rotate((s.rot || 0) * Math.PI / 180); x.font = `${s.fs}px Jua, 'Gowun Dodum', sans-serif`; x.textBaseline = 'top'; if (s.fill) { x.fillStyle = s.fill; x.fillText(s.text, 0, 0); } if (s.stroke && s.sw) { x.lineWidth = s.sw / 2; x.strokeStyle = s.stroke; x.strokeText(s.text, 0, 0); } x.restore(); return; }
        const p = shapePath(s); x.lineCap = s.cap; x.lineJoin = s.cap === 'round' ? 'round' : 'miter';
        if (s.fill) { x.fillStyle = fillOf(x, s); x.fill(p); }
        if (s.stroke && s.sw > 0) { x.lineWidth = s.sw; x.strokeStyle = s.stroke; if (s.dash) x.setLineDash([s.sw * 2, s.sw * 1.6]); x.stroke(p); }
        if (s.arrow && s.k === 'path' && s.pts.length > 1 && s.stroke) {      // ➝ 화살표 머리
            const a = s.pts[s.pts.length - 1], b = a.hi || s.pts[s.pts.length - 2], an = Math.atan2(a.y - b.y, a.x - b.x), L = Math.max(12, (s.sw || 4) * 3.2);
            x.setLineDash([]); x.fillStyle = s.stroke; x.beginPath(); x.moveTo(a.x + Math.cos(an) * L * .3, a.y + Math.sin(an) * L * .3); x.lineTo(a.x - Math.cos(an - .45) * L, a.y - Math.sin(an - .45) * L); x.lineTo(a.x - Math.cos(an + .45) * L, a.y - Math.sin(an + .45) * L); x.closePath(); x.fill(); }
        x.restore();
    }
    const hitCtx = mkCv(4, 4).getContext('2d');
    function textBox(s) { hitCtx.font = `${s.fs}px Jua, sans-serif`; return { x: s.x, y: s.y, w: hitCtx.measureText(s.text).width, h: s.fs * 1.1 }; }
    function hitShape(s, p) {
        if (s.k === 'gsh') return gsHit(s.sh, p);
        const k = 1 / Math.max(.05, scale());
        if (s.k === 'group') { const H = s.items.map(it => hitShape(it, p)); return s.bop === 'sub' ? H[0] && !H.slice(1).some(Boolean) : s.bop === 'int' ? H.every(Boolean) : H.some(Boolean); }
        if (s.k === 'text') { const b = textBox(s); return p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h; }
        const path = shapePath(s); hitCtx.lineWidth = Math.max(s.sw || 0, 12 * k);
        return (s.fill || s.closed || s.k !== 'path') && hitCtx.isPointInPath(path, p.x, p.y) || hitCtx.isPointInStroke(path, p.x, p.y);
    }
    function topShape(p) { const L = P.cur; if (!L || L.type !== 'vec') return null; for (let i = L.shapes.length - 1; i >= 0; i--) if (hitShape(L.shapes[i], p)) return L.shapes[i]; return null; }
    function bbox(s) {
        if (s.k === 'text') return textBox(s);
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
    const handles = (b, k) => [{ x: b.x - 4 * k, y: b.y - 4 * k, c: 'nw' }, { x: b.x + b.w + 4 * k, y: b.y - 4 * k, c: 'ne' }, { x: b.x - 4 * k, y: b.y + b.h + 4 * k, c: 'sw' }, { x: b.x + b.w + 4 * k, y: b.y + b.h + 4 * k, c: 'se' }];
    function localP(s, p) { if (s.k === 'path' || !s.rot) return p; const b = bbox(s), cx = b.x + b.w / 2, cy = b.y + b.h / 2, a = -s.rot * Math.PI / 180, dx = p.x - cx, dy = p.y - cy; return { x: cx + dx * Math.cos(a) - dy * Math.sin(a), y: cy + dx * Math.sin(a) + dy * Math.cos(a) }; }
    /* 🕹 지금 모드의 조절 틀 (js/xform.js · 도련 12-20 '6개 툴 다 똑같이') : 그림 ➰ 떼어 낸 그림 · ✒️ 고른 모양 · 💠 고른 모양 · 🧩 CSS 상자 · 🌀 고른 SVG 모양 */
    function xfNow() {
        if (!window.XForm || P.mo || !selOn()) return null;   // ✋ 선택을 고른 때만 (도련 12-20)
        if (P.mode === 'px' && P.fl && (P.tool === 'lasso' || P.tool === 'move')) return flFrame();
        if (P.mode === 'vec' && P.sel && P.tool === 'select' && P.cur && P.cur.shapes && P.cur.shapes.includes(P.sel) && P.many.length < 2) return vecFrame(P.sel);
        if (isShp() && shpCur()) return shpFrame(shpCur());
        if (P.mode === 'css' && P.cur && P.cur.type === 'css' && P.cur.box) return cbFrame(P.cur);
        if (P.mode === 'svg' && P.cur && P.cur.type === 'svg') { const el = (P.cur.els || []).find(q => q.id === P.sbSel); return el ? sbFrame(P.cur, el) : null; }
        return null;
    }
    const xfK = () => 1 / Math.max(.05, scale());
    const cbFrame = L => { const b = L.box; return { cx: (b.x + b.w / 2) * P.W, cy: (b.y + b.h / 2) * P.H, w: b.w * P.W, h: b.h * P.H, r: b.r || 0 }; };   // 🧩 CSS 상자 틀 (돌기 = box.r · 12-20)
    const SB_BB = new WeakMap();   // 🌀 잰 크기 기억 (저장에는 안 들어가요)
    function sbBox(L, el) {                                                     // 🌀 SVG 모양 크기 = 숨은 svg 에 그려 재요 (옮기기 · 틀 바꾸기 빼고 · 같으면 기억)
        const key = JSON.stringify([el.t, el.v, el.b, P.W, P.H]), mem = SB_BB.get(el); if (mem && mem.k === key) return mem.bb;
        let bb = null; try { const e2 = Object.assign({}, el, { mv: { x: 0, y: 0 }, xf: null }), d = document.createElement('div'); d.style.cssText = 'position:fixed;left:-9999px;top:0;width:10px;height:10px;overflow:hidden;visibility:hidden';
            d.innerHTML = SB.build(Object.assign({}, L, { els: (L.els || []).map(q => q.id === el.id ? e2 : q) }), P.W, P.H, ''); document.body.appendChild(d);
            const n = d.querySelector(`[id="${el.id}"]`); if (n) { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); n.parentNode.insertBefore(g, n); g.appendChild(n); const b = g.getBBox(); if (b.width || b.height) bb = { x: b.x, y: b.y, w: b.width, h: b.height }; } d.remove(); } catch (e) { bb = null; }
        SB_BB.set(el, { k: key, bb }); return bb;
    }
    function sbFrame(L, el) {                                                   // 🌀 SVG 모양 틀 = 크기 · 옮기기 (mv) · 틀 (xf = 가운데 cx cy · 돌기 r · 가로 세로 배)
        const bb = sbBox(L, el); if (!bb) return null; const f = el.xf || { r: 0, sx: 1, sy: 1, cx: bb.x + bb.w / 2, cy: bb.y + bb.h / 2 }, c = [bb.x + bb.w / 2 - f.cx, bb.y + bb.h / 2 - f.cy], a = f.r * Math.PI / 180;
        const X = c[0] * f.sx, Y = c[1] * f.sy; return { cx: el.mv.x + f.cx + X * Math.cos(a) - Y * Math.sin(a), cy: el.mv.y + f.cy + X * Math.sin(a) + Y * Math.cos(a), w: bb.w * f.sx, h: bb.h * f.sy, r: f.r };
    }
    function xfDown(p) {                                                        // 🕹 틀을 잡았으면 = 끌기 시작 (모서리 · 변 · 🔗) · 안쪽은 원래대로 옮기기
        const F = xfNow(); if (!F) return false; const H = XForm.hit(F, p, xfK()); if (!H || H.k === 'move') return false;
        if (H.k === 'chain') { xfChain(); return true; }
        xfBegin(F, p, H); return true;
    }
    function xfBegin(F, p, H) {
        const d = { xf: 1, m: P.mode, D: XForm.start(F, p, H) };
        if (P.mode === 'px') d.T0 = Object.assign({}, P.fl.T);
        else if (P.mode === 'css') { histSt(); d.b0 = Object.assign({}, P.cur.box); }
        else if (P.mode === 'svg') { histSt(); const L = P.cur, el = L.els.find(q => q.id === P.sbSel), bb = sbBox(L, el), f = el.xf || { r: 0, sx: 1, sy: 1, cx: bb.x + bb.w / 2, cy: bb.y + bb.h / 2 }, c = [bb.x + bb.w / 2, bb.y + bb.h / 2], a = f.r * Math.PI / 180, X = (c[0] - f.cx) * f.sx, Y = (c[1] - f.cy) * f.sy;
            el.mv = { x: el.mv.x + f.cx - c[0] + X * Math.cos(a) - Y * Math.sin(a), y: el.mv.y + f.cy - c[1] + X * Math.sin(a) + Y * Math.cos(a) }; el.xf = { r: f.r, sx: f.sx, sy: f.sy, cx: c[0], cy: c[1] }; d.el = el; d.f0 = Object.assign({}, el.xf); }   // 가운데를 지금 크기 가운데로 (보이는 자리는 그대로)
        else if (isShp()) { const sh = shpCur().sh; histVec(P.cur); d.sh0 = { sx: shpSX(sh), sy: shpSY(sh), r: sh.r || 0, ox: sh.ox, oy: sh.oy }; d.o = F._o; d.c = F._c; }
        P.drag = d; say(XForm.say(H), 1200); drawOv(); return true;
    }
    function xfDrag(p, e) {
        const d = P.drag, F0 = d.D.F0; d.moved = true; d.last = p;
        const F = XForm.move(d.D, p, { shift: e && e.shiftKey });
        const kx = F0.w ? F.w / F0.w : 1, ky = F0.h ? F.h / F0.h : 1;
        if (d.m === 'px' && P.fl) { const T = P.fl.T; T.r = F.r; T.sx = d.T0.sx * kx; T.sy = d.T0.sy * ky; flApply(); drawOv(); return; }
        if (d.m === 'css') { const b = P.cur.box; b.w = F.w / P.W; b.h = F.h / P.H; b.x = (F.cx - F.w / 2) / P.W; b.y = (F.cy - F.h / 2) / P.H; b.r = Math.round(F.r * 10) / 10; P.cur.dirtyV = true; renderAll(); drawOv(); return; }
        if (d.m === 'svg') { const f = d.el.xf; f.r = Math.round(F.r * 10) / 10; f.sx = Math.round(d.f0.sx * kx * 1000) / 1000; f.sy = Math.round(d.f0.sy * ky * 1000) / 1000; P.cur.dirtyV = true; renderAll(); drawOv(); return; }
        if (shpM(d.m)) { const s = shpCur(); if (!s) return; const sh = s.sh, u = shpU(), s0 = d.sh0, a0 = s0.r * Math.PI / 180;
            if (d.D.H.k === 'rot') { const dl = (F.r - F0.r) * Math.PI / 180, ox = d.o[0] - F0.cx, oy = d.o[1] - F0.cy; sh.r = Math.round((s0.r + F.r - F0.r) * 10) / 10; const nx = F0.cx + ox * Math.cos(dl) - oy * Math.sin(dl), ny = F0.cy + ox * Math.sin(dl) + oy * Math.cos(dl); sh.ox = (nx - P.W / 2) / u; sh.oy = (ny - P.H / 2) / u; }
            else { sh.sx = Math.round(s0.sx * kx * 1000) / 1000; sh.sy = Math.round(s0.sy * ky * 1000) / 1000; const lx = d.c[0] * (1 - kx), ly = d.c[1] * (1 - ky), nx = d.o[0] + lx * Math.cos(a0) - ly * Math.sin(a0), ny = d.o[1] + lx * Math.sin(a0) + ly * Math.cos(a0); sh.ox = (nx - P.W / 2) / u; sh.oy = (ny - P.H / 2) / u; }
            shpRegen(true); }
    }
    function xfUp(d) { if (shpM(d.m)) { shpRegen(false); paintProps(); return; } if (d.m === 'css' || d.m === 'svg') { P.dirty = true; renderAll(); paintProps(); } drawOv(); }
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
        else if (s.k === 'text') { s.x = b1.x; s.y = b1.y; s.fs = Math.max(6, orig.fs * fy); }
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
        if (P.mode === 'vec' && P.cur && P.cur.type !== 'vec' && (P.cur.type === 'paper' || !P.layers.some(l => l.type === 'vec'))) { histSt(); P.cur = addLayer('vec', lyName('vec')); P.dirty = true; paintLayers(); paintProps(); }   // ✒️ 처음 그릴 때 = 곡선 레이어가 그때 생겨요 (도련 12-15)
        const L = P.cur;
        if (!L || L.type !== 'vec') { say('✒️ 곡선 레이어를 골라요 (오른쪽 ＋ 곡선)'); return null; }
        if (L.lock) { say('🔒 잠긴 레이어예요'); return null; } if (!L.vis) { say('👁 숨긴 레이어예요'); return null; }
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
        const pen = P.pen; if (!pen) return; P.pen = null;
        if (pen.s.pts.length < 2) { const L = P.cur; if (L && L.shapes) L.shapes = L.shapes.filter(x => x !== pen.s); P.sel = null; }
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
        const s = Object.assign(V0(), { k: 'path', pts: a, closed, raw: [].concat(...raw.map(q => [q.x, q.y])) }); s.rawSig = rawSig(s); L.shapes.push(s); L.dirtyV = true; P.sel = s; P.dirty = true; renderAll(); paintFloats(); paintProps();   // raw = 그은 점 그대로 (🎬 모션 '선 그대로' 가 써요 · 점을 고치면 안 써요) · 주석 뒤에 숨어 있던 '다시 그리기' 를 앞으로 (도련 12-21 '곡선이 사라져요')
    }
    /* 떠 있는 막대 : 모양 (칠 · 선 · 앞으로 · 복사 · 삭제) · 점 (둥근 · 꺾인 · 더하기 · 빼기) */
    /* ✋ 떠 있는 막대 옮기기 (도련 11-20 : 메뉴가 그리는 곳을 가려요) : ⠿ 손잡이 · 빈 곳을 끌면 옮겨요 · 모양을 따라가되 옮긴 만큼 떨어져서 · ⠿ 두 번 누르면 제자리 */
    const FLGRIP = '<b class="pp-grip" title="끌어서 메뉴를 옮겨요 · 두 번 누르면 제자리">⠿<small>끌어 옮기기</small></b>';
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
    function paintFloats() {
        const fs = $('ppFlS'); if (!fs) return; flWire(fs);
        if (P.mode === 'px' && P.fl) { const b = P.fl.box, q = toScr({ x: b.x + P.fl.dx + b.w / 2, y: b.y + P.fl.dy }); fs.hidden = false;
            fs.innerHTML = FLGRIP + `<button data-fx="small">－ 작게</button><button data-fx="big">＋ 크게</button><button data-fx="rl">⟲</button><button data-fx="rr">⟳</button><button data-fx="fx">↔ 뒤집기</button><button data-fx="fy">↕ 뒤집기</button><button data-fx="kl">◁ 기울이기</button><button data-fx="kr">기울이기 ▷</button><button data-fx="ok">✔ 붙이기</button>`;
            { const qb = toScr({ x: 0, y: b.y + P.fl.dy + b.h }), host = fs.offsetParent, hh = host ? host.clientHeight : innerHeight, fh = fs.offsetHeight || 80, below = qb.y + 22; flPlace(fs, q.x, below + fh <= hh - 4 ? below : Math.max(4, q.y - fh - 52)); } return; }   // ⬇ 그림 아래에 (위는 🕹 조절 틀 모서리 · 쇠사슬 · 12-20)
        const s = P.sel, V = P.mode === 'vec' && s && P.cur && P.cur.shapes && P.cur.shapes.includes(s) && !P.pen;
        fs.hidden = !(V && ['select', 'paint'].includes(P.tool));
        if (!fs.hidden) { const M = P.many.length > 1, b = M ? P.many.map(bbox).reduce((u, v) => ({ x: Math.min(u.x, v.x), y: Math.min(u.y, v.y), w: Math.max(u.x + u.w, v.x + v.w) - Math.min(u.x, v.x), h: 0 })) : bbox(s), q = toScr({ x: b.x + b.w / 2, y: b.y });
            fs.innerHTML = FLGRIP + (M ? `<button data-s="bunion">⊕ 합치기</button><button data-s="bsub">⊖ 빼기 (위에서 아래)</button><button data-s="bint">⊗ 겹친 곳만</button><button data-s="group">📦 그룹</button><br><button data-s="al">⇤</button><button data-s="ac">⇹</button><button data-s="ar">⇥</button><button data-s="at">⤒</button><button data-s="am">⇳</button><button data-s="ab">⤓</button><button data-s="dh">↔ 같은 간격</button><button data-s="dv">↕ 같은 간격</button><button data-s="mdone">✔ 고르기 끝</button>`
                : `<button data-s="fill">🎨 칠</button><button data-s="stroke">✏️ 선</button><button data-s="grad">🌈 그라데이션</button><button data-s="front">⤴ 앞으로</button><button data-s="dup">⧉ 복사</button><button data-s="del">🗑</button><br><button data-s="more" class="${P.addSel ? 'on' : ''}">➕ 더 고르기</button><button data-s="radial">🌀 빙글 복사 ${P.radN || 6}</button><button data-s="center">⊙ 종이 가운데</button>${s.k === 'group' ? '<button data-s="ungroup">📤 풀기</button>' : ''}`);
            { const qb = toScr({ x: b.x + b.w / 2, y: b.y + (M ? P.many.map(bbox).reduce((m, v) => Math.max(m, v.y + v.h), -1e9) - b.y : b.h) }), host = fs.offsetParent, hh = host ? host.clientHeight : innerHeight, fh = fs.offsetHeight || 80, below = qb.y + 22;   // ⬇ 모양 아래에 (도련 11-20 : 위에 두면 🔄 돌리기 손잡이를 가려요) · 아래 칸이 모자라면 위로
              flPlace(fs, q.x, below + fh <= hh - 4 ? below : Math.max(4, q.y - fh - 40)); } }
    }
    function shapeAct(a) {
        const L = P.cur, s = P.sel; if (!s || !L) return;
        if (a === 'more') { P.addSel = !P.addSel; say(P.addSel ? '➕ 같이 고를 모양을 눌러요 (Shift + 누르기도 돼요)' : '더 고르기 끔'); paintFloats(); return; }
        if (a === 'mdone') { P.many = [s]; P.addSel = false; renderAll(); paintFloats(); return; }
        histVec(L);
        const M = P.many.length > 1 ? L.shapes.filter(q => P.many.includes(q)) : null;   // 쌓인 차례 (아래 → 위)
        if (M && ['bunion', 'bsub', 'bint', 'group'].includes(a)) {           // ⊕ ⊖ ⊗ 📦 = 한 모양으로 (풀면 그대로 돌아와요)
            const top = Math.max(...M.map(q => L.shapes.indexOf(q))), base = a === 'bsub' ? M[0] : M[M.length - 1], items = a === 'bsub' ? M : (a === 'bint' ? M : M);
            const g = Object.assign(V0(), { k: 'group', bop: a === 'bunion' ? 'union' : a === 'bsub' ? 'sub' : a === 'bint' ? 'int' : 'none', items: items.map(clone), fill: base.fill || P.color, grad: base.grad || null, stroke: null, op: 1 });
            L.shapes = L.shapes.filter((q, i) => !M.includes(q) || i === top).map(q => q === L.shapes[top] ? g : q); P.sel = g; P.many = [g];
            say(a === 'bsub' ? '⊖ 맨 아래 모양에서 위 모양들을 뺐어요' : a === 'bint' ? '⊗ 모두 겹친 곳만 남겼어요' : a === 'group' ? '📦 그룹으로 묶었어요' : '⊕ 하나로 합쳤어요');
        }
        if (M && /^(a[lcrtmb]|d[hv])$/.test(a)) {                              // 정렬 · 같은 간격
            const B = M.map(bbox), X0 = Math.min(...B.map(b => b.x)), Y0 = Math.min(...B.map(b => b.y)), X1 = Math.max(...B.map(b => b.x + b.w)), Y1 = Math.max(...B.map(b => b.y + b.h));
            M.forEach((q, i) => { const b = B[i]; if (a === 'al') moveShape(q, X0 - b.x, 0); if (a === 'ar') moveShape(q, X1 - b.x - b.w, 0); if (a === 'ac') moveShape(q, (X0 + X1) / 2 - b.x - b.w / 2, 0); if (a === 'at') moveShape(q, 0, Y0 - b.y); if (a === 'ab') moveShape(q, 0, Y1 - b.y - b.h); if (a === 'am') moveShape(q, 0, (Y0 + Y1) / 2 - b.y - b.h / 2); });
            if (a === 'dh' || a === 'dv') { const H = a === 'dh', o = M.map((q, i) => ({ q, b: B[i] })).sort((u, v) => H ? u.b.x - v.b.x : u.b.y - v.b.y), c0 = H ? o[0].b.x + o[0].b.w / 2 : o[0].b.y + o[0].b.h / 2, c1 = H ? o[o.length - 1].b.x + o[o.length - 1].b.w / 2 : o[o.length - 1].b.y + o[o.length - 1].b.h / 2;
                o.forEach((e, i) => { const t = c0 + (c1 - c0) * i / (o.length - 1), c = H ? e.b.x + e.b.w / 2 : e.b.y + e.b.h / 2; moveShape(e.q, H ? t - c : 0, H ? 0 : t - c); }); }
        }
        if (a === 'ungroup' && s.k === 'group') { const i = L.shapes.indexOf(s); L.shapes.splice(i, 1, ...s.items); P.many = s.items.slice(); P.sel = s.items[s.items.length - 1]; say('📤 풀었어요'); }
        if (a === 'center') { const b = bbox(s); moveShape(s, P.W / 2 - b.x - b.w / 2, P.H / 2 - b.y - b.h / 2); }
        if (a === 'radial') { const n = P.radN || 6, c = { x: P.W / 2, y: P.H / 2 }, items = []; for (let i = 0; i < n; i++) { const q = clone(s); if (i) rotShape(q, clone(s), i * 2 * Math.PI / n, c, true); items.push(q); }
            const g = Object.assign(V0(), { k: 'group', bop: 'none', items, fill: s.fill, stroke: null, op: 1 }); L.shapes.splice(L.shapes.indexOf(s), 1, g); P.sel = g; P.many = [g]; say(`🌀 종이 가운데를 돌며 ${n}개 · 📤 풀기로 하나씩`); }
        if (a === 'grad') { if (s.grad) s.grad = null; else { if (!s.fill) s.fill = P.color; s.grad = { c2: P.recent.find(c => c !== s.fill) || '#ffffff', ang: 90 }; say('🌈 오른쪽 칸에서 끝 색 · 방향을 바꿔요'); } }
        if (a === 'fill') s.fill = s.fill === P.color ? null : P.color;
        if (a === 'stroke') { if (s.stroke === P.color && s.k !== 'text') s.stroke = null; else s.stroke = P.color; if (!s.sw) s.sw = P.vsw || 4; }
        if (a === 'front') { const i = L.shapes.indexOf(s); if (i < L.shapes.length - 1) { L.shapes.splice(i, 1); L.shapes.splice(i + 1, 0, s); } }
        if (a === 'dup') { const c = clone(s); c.id = uid++; moveShape(c, 18, 18); L.shapes.push(c); P.sel = c; P.many = [c]; }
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
    function down(e) {
        if (e.target.closest('.pp-fl, .pp-tin')) return;
        if (e.pointerType === 'mouse' && e.button > 0 && e.button !== 1) return;
        if (P.mode === 'flt' && !P.mo) { say('🧱 왼쪽 부품을 쌓아 필터를 만들어요 · 다른 레이어는 오른쪽 레이어 목록에서 골라요', 1800); return; }
        const st = $('ppStage'); try { st.setPointerCapture(e.pointerId); } catch (er) {}
        const p = toDoc(e); P.down = { id: e.pointerId, sx: e.clientX, sy: e.clientY, moved: false };
        if (P.gsel) { grpDown(p); return; }   // 🔗 묶음 틀
        const t = P.tool;
        if (P.cur && P.cur.type === 'mo' && !P.mo && P.cur.mb) {                // 🎬 모션 레이어 = 종이 전체 (상자 끌기 · 크기는 없앴어요 · 12-16) · 두 번 눌러 고쳐요
            say('🎬 모션 레이어예요 · 두 번 눌러 고쳐요', 1600);
            return;
        }
        if (isShp()) { shpDown(p); return; }   // 💠 모양 = 고르기 · 끌어 옮기기
        if (P.mode === 'px') {
            if (t === 'zoom') { zoomAt(e.altKey || e.shiftKey ? 1 / 1.4 : 1.4, e.clientX, e.clientY); return; }
            if (t === 'drop') { pick(p); return; }
            if (t === 'fill') { flood(p); return; }
            if (t === 'grad') { pxAuto(); if (!canPaint(P.cur)) return; P.drag = { gradPv: 1, a: p, b: p }; return; }
            if (t === 'text') { pxAuto(); if (!canPaint(P.cur)) return; textInput(p, txt => { histPx(P.cur); const x = P.cur.cv.getContext('2d'); x.save(); x.globalAlpha = P.op; x.fillStyle = P.color; x.font = `${Math.max(10, P.size * 4)}px Jua, 'Gowun Dodum', sans-serif`; x.textBaseline = 'top'; x.fillText(txt, p.x, p.y); x.restore(); P.dirty = true; renderAll(); }); return; }
            if (t === 'smudge') { strokeStart(e, p); return; }
            if (t === 'lasso') { if (P.fl && xfDown(p)) return; if (P.fl && inFloat(p)) { P.drag = { flMove: 1, p0: p, dx: P.fl.dx, dy: P.fl.dy }; return; } commitFloat(); P.lasso = [p]; P.drag = { lasso: 1 }; return; }
            if (t === 'move') {
                const L = P.cur; if (!L || L.lock) { say('🔒 잠긴 레이어예요'); return; }
                if (L.type === 'photo') { histSt(); P.drag = { photo: 1, p0: p, ox: L.ox, oy: L.oy }; return; }
                if (L.type === 'px') { if (!P.fl) liftAll(); if (P.fl && xfDown(p)) return; if (P.fl) { P.drag = { flMove: 1, p0: p, dx: P.fl.dx, dy: P.fl.dy }; return; } return; }   // ✋ 선택 = 틀 (모서리 돌리기 · 변 늘이기 · 어디든 끌면 옮기기)
                if (L.type === 'vec') { histVec(L); P.drag = { vmoveAll: 1, p0: p }; return; }
                say('🧵 종이는 옮기지 않아요'); return;
            }
            if (t === 'shape') { pxAuto(); if (!canPaint(P.cur)) return; P.drag = { shapePv: 1, a: p, b: p }; return; }
            strokeStart(e, p); renderAll(); return;
        }
        if (P.mode === 'svg') {                                                 // 🌀 svg = 고른 모양을 끌어 옮겨요 (mv = translate)
            const L = P.cur; if (!L || L.type !== 'svg') { say('🌀 SVG 레이어를 골라요'); return; } if (L.lock) { say('🔒 잠긴 레이어예요'); return; }
            const el = L.els.find(x => x.id === P.sbSel); if (!el) { say('⬛ 오른쪽에서 모양을 골라요'); return; }
            if (xfDown(p)) return; histSt(); P.drag = { sbMove: 1, p0: p, x0: el.mv.x, y0: el.mv.y, el }; return;
        }
        if (P.mode === 'css') {                                                 // 🧩 블록 = 상자를 끌어 옮겨요 (크기는 오른쪽 칸)
            const L = P.cur; if (!L || L.type !== 'css') { say('🧩 CSS 레이어를 골라요'); return; } if (L.lock) { say('🔒 잠긴 레이어예요'); return; }
            if (xfDown(p)) return; histSt(); P.drag = { cbMove: 1, p0: p, x0: L.box.x, y0: L.box.y }; return;
        }
        /* ✒️ 곡선 */
        if (t === 'pen') { penDown(p); return; }
        if (t === 'curve') { if (!needVec()) return; P.drag = { curve: [p] }; return; }
        if (['rect', 'ellipse', 'heart', 'star', 'poly'].includes(t)) { const L = needVec(); if (!L) return; P.drag = { newS: Object.assign(V0(), { k: t, x: p.x, y: p.y, w: 0, h: 0, r: t === 'rect' ? P.vround : 0, rot: 0, n: P.polyN || 6, fill: t === 'heart' || t === 'star' || t === 'poly' ? P.color : null }), a: p }; return; }
        if (t === 'line' || t === 'arrow') { const L = needVec(); if (!L) return; P.drag = { newS: Object.assign(V0(), { k: 'path', pts: [{ x: p.x, y: p.y, hi: null, ho: null, sm: false }, { x: p.x, y: p.y, hi: null, ho: null, sm: false }], closed: false, arrow: t === 'arrow', sw: Math.max(2, P.vsw) }), a: p, line: 1 }; return; }
        if (t === 'vtext') { const L = needVec(); if (!L) return; textInput(p, txt => { histVec(L); const s = Object.assign(V0(), { k: 'text', x: p.x, y: p.y, text: txt, fs: Math.max(12, P.vsw * 6), fill: P.color, stroke: null }); L.shapes.push(s); P.sel = s; L.dirtyV = true; P.dirty = true; setTool('select'); renderAll(); }); return; }
        if (t === 'vmove') { const L = needVec(); if (!L) return; histVec(L); P.drag = { vmoveAll: 1, p0: p }; return; }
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
            const s = topShape(p); P.sel = s; P.pt = null; P.mpts = []; if (s && s.k !== 'path') say('◦ 점은 점 찍기 · 곡선으로 그린 모양에 있어요 · 이 모양은 ↖️ 선택으로 크기 · 돌리기'); renderAll(); paintFloats(); paintProps(); return;
        }
        if (t === 'select') {
            if (P.sel) { const h = hitHandle(P.sel, p); if (h === 'chain') { xfChain(); return; } if (h) { histVec(P.cur); const b = bbox(P.sel); P.drag = { handle: h, s: P.sel, b0: b, orig: clone(P.sel), p0: p, c: { x: b.x + b.w / 2, y: b.y + b.h / 2 } }; return; } }
            const s = topShape(p);
            if ((P.addSel || e.shiftKey) && P.sel && s) { const M = P.many.length ? P.many : [P.sel]; P.many = M.includes(s) ? M.filter(q => q !== s) : M.concat(s); if (!P.many.length) P.many = [P.sel]; P.sel = P.many[P.many.length - 1]; P.addSel = false; if (P.many.length > 1) say(`➕ ${P.many.length}개 골랐어요 · 위 막대에서 합치기 · 정렬`); renderAll(); paintFloats(); paintProps(); return; }
            if (P.many.length > 1 && s && P.many.includes(s)) { histVec(P.cur); P.drag = { manyMove: 1, last: p }; return; }
            P.sel = s; P.pt = null; P.many = s ? [s] : []; P.addSel = false;
            if (s) { histVec(P.cur); P.drag = { smove: 1, s, last: p }; }
            renderAll(); paintFloats(); paintProps(); return;
        }
    }
    function move(e) {
        const p = toDoc(e), br = $('ppBr');
        { const st0 = $('ppStage'); if (st0.dataset.mode !== P.mode) st0.dataset.mode = P.mode; }   // 🖱 곡선 · 모양 · 패턴 = 보통 화살표 (도련 12-22)
        if (P.drag && (P.drag.gxf || P.drag.gmv)) { grpDrag(p, e); return; }
        if (!P.drag && window.XForm) xfHover(p);   // 🕹 조절 틀 위 = 마우스 모양 (⟳ · ↔ · ↕)
        if (P.drag && P.drag.xf) { xfDrag(p, e); return; }
        if (P.drag && P.drag.shp) { shpMove(p); return; }
        if (P.drag && P.drag.moBox) { const d = P.drag, L = d.L; d.moved = true; if (d.moBox === 'mv') { L.mb.x = d.mb.x + (p.x - d.p0.x) / P.W; L.mb.y = d.mb.y + (p.y - d.p0.y) / P.H; } else L.mb.s = Math.max(.08, Math.min(1.2, d.mb.s + Math.max(p.x - d.p0.x, p.y - d.p0.y) / P.W)); moQuick(L); drawOv(); return; }
        if (P.mode === 'px' && ['brush', 'pencil', 'marker', 'air', 'erase', 'stamp', 'smudge'].includes(P.tool) && !P.hand) { const s = $('ppStage').getBoundingClientRect(), r = Math.max(4, (P.tool === 'pencil' ? Math.max(1, P.size * .35) : P.size / 2) * scale() * (P.tool === 'air' ? 3 : 1)); br.hidden = false; Object.assign(br.style, { left: (e.clientX - s.left - r) + 'px', top: (e.clientY - s.top - r) + 'px', width: r * 2 + 'px', height: r * 2 + 'px' }); } else br.hidden = true;
        if (P.pen && !P.drag) { P.pen.hover = p; drawOv(); }
        if (P.mode === 'vec' && (simpOn() || pickOn())) { P.hoverS = p; if (!P.drag) drawOv(); }
        if (P.mode === 'vec' && P.tool === 'direct' && P.pm === 'add' && !P.drag) { const h = segHit(P.sel && P.sel.k === 'path' ? P.sel : null, p); const q = h ? h.q : null; if ((q && !P.addHover) || (!q && P.addHover) || (q && P.addHover && dist(q, P.addHover) > .5)) { P.addHover = q; drawOv(); } }   // ➕ 찍힐 자리 미리 보기
        const d = P.drag; if (!d || !P.down || e.pointerId !== P.down.id) return;
        if (Math.hypot(e.clientX - P.down.sx, e.clientY - P.down.sy) > 3) P.down.moved = true;
        if (d.pan) { P.px = d.px + e.clientX - d.x; P.py = d.py + e.clientY - d.y; view(); return; }
        if (d.stroke) { const ev = e.getCoalescedEvents ? e.getCoalescedEvents() : [e]; (ev.length ? ev : [e]).forEach(q => stroke(toDoc(q), q.pressure)); renderAll(); return; }
        if (d.lasso) { P.lasso.push(p); drawOv(); return; }
        if (d.smudge) { const ev = e.getCoalescedEvents ? e.getCoalescedEvents() : [e]; (ev.length ? ev : [e]).forEach(q => smudgeTo(toDoc(q), q.pressure)); return; }
        if (d.gradPv) { d.b = p; drawOv(); return; }
        if (d.flMove) { P.fl.dx = d.dx + p.x - d.p0.x; P.fl.dy = d.dy + p.y - d.p0.y; renderAll(); return; }
        if (d.photo) { const L = P.cur; L.ox = d.ox + p.x - d.p0.x; L.oy = d.oy + p.y - d.p0.y; photoPaint(L); renderAll(); return; }
        if (d.sbMove) { d.el.mv.x = Math.round(d.x0 + p.x - d.p0.x); d.el.mv.y = Math.round(d.y0 + p.y - d.p0.y); P.cur.dirtyV = true; renderAll(); return; }
        if (d.cbMove) { const L = P.cur; L.box.x = d.x0 + (p.x - d.p0.x) / P.W; L.box.y = d.y0 + (p.y - d.p0.y) / P.H; L.dirtyV = true; renderAll(); return; }
        if (d.moveL) { d.dx = p.x - d.p0.x; d.dy = p.y - d.p0.y; renderAll(); return; }
        if (d.vmoveAll) { const dx = p.x - d.p0.x, dy = p.y - d.p0.y; d.p0 = p; P.cur.shapes.forEach(s => moveShape(s, dx, dy)); P.cur.dirtyV = true; renderAll(); paintFloats(); return; }
        if (d.shapePv) { d.b = e.shiftKey ? sq(d.a, p) : p; drawOv(); return; }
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
            else { const b0 = d.b0, q = localP(d.orig, p), cx = b0.x + b0.w / 2, cy = b0.y + b0.h / 2, lk = (XForm.lock !== !!e.shiftKey) || s.k === 'text';   // 🔵 변 = 가운데 기준 양쪽 똑같이 · 🔗 = 같은 비율 (도련 12-20)
                let w = b0.w, h = b0.h; if (d.handle === 'ex') { w = Math.max(4, Math.abs(q.x - cx) * 2); if (lk && b0.w) h = Math.max(4, b0.h * w / b0.w); } else { h = Math.max(4, Math.abs(q.y - cy) * 2); if (lk && b0.h) w = Math.max(4, b0.w * h / b0.h); }
                const x0 = cx - w / 2, y0 = cy - h / 2, x1 = cx + w / 2, y1 = cy + h / 2;
                scaleShape(s, b0, { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }, d.orig); }
            P.cur.dirtyV = true; renderAll(); paintFloats(); return;
        }
    }
    const sq = (a, p) => { const m = Math.max(Math.abs(p.x - a.x), Math.abs(p.y - a.y)); return { x: a.x + Math.sign(p.x - a.x || 1) * m, y: a.y + Math.sign(p.y - a.y || 1) * m }; };
    function up(e) {
        const d = P.drag; if (!P.down || e.pointerId !== P.down.id) return; P.down = null;
        if (!d) return;
        if (d.gxf || d.gmv) { P.drag = null; P.gF = null; P.dirty = true; renderAll(); paintLayers(); drawOv(); return; }
        if (d.stroke) { strokeEnd(); return; }
        if (d.xf) { P.drag = null; xfUp(d); return; }
        if (d.shp) { shpUp(); return; }
        P.drag = null;
        if (d.moBox) { if (d.moved) { push(d.h); P.dirty = true; moStill(d.L); paintProps(); } else drawOv(); return; }
        if (d.smudge) { P.dirty = true; renderAll(); return; }
        if (d.gradPv) { gradApply(d.a, d.b); drawOv(); return; }
        if (d.lasso) { lassoClose(); return; }
        if (d.moveL) { const L = P.cur, c = mkCv(P.W, P.H); c.getContext('2d').drawImage(L.cv, d.dx, d.dy); const x = L.cv.getContext('2d'); x.clearRect(0, 0, P.W, P.H); x.drawImage(c, 0, 0); P.dirty = true; renderAll(); return; }
        if (d.shapePv) { histPx(P.cur); const x = P.cur.cv.getContext('2d'); x.save(); x.globalAlpha = P.op; if (P.cur.aLock) x.globalCompositeOperation = 'source-atop'; shapePx(x, d.a, d.b); x.restore(); P.dirty = true; renderAll(); return; }
        if (d.curve) { P.drag = d; curveEnd(); return; }
        if (d.simp) { simpApply(d); return; }
        if (d.msw) {                                                              // ✋ 지나간 점 모두 (이 레이어 모양 모두)
            if (!d.go) { const s = topShape(d.a); P.sel = s; P.pt = null; P.mpts = []; if (s && s.k !== 'path') say('◦ 점은 점 찍기 · 곡선으로 그린 모양에 있어요 · 이 모양은 ↖️ 선택으로 크기 · 돌리기'); renderAll(); paintFloats(); paintProps(); return; }   // 그냥 누르기 = 그 자리 모양 고르기
            const M = P.mpts || []; P.pt = M.length === 1 ? { s: M[0].s, i: M[0].i } : null; P.sel = M.length ? M[0].s : null; P.ptA = null;
            say(M.length ? `✋ 점 ${M.length}개를 골랐어요 · 고른 점을 끌면 같이 움직여요` : '✋ 지나간 자리에 점이 없어요', 1600); renderAll(); paintFloats(); return;
        }
        if (d.newS && d.line && dist(d.newS.pts[0], d.newS.pts[1]) < 4) d.newS.pts[1].x += 120;
        if (d.newS) { const s = d.newS; if (!d.line && s.w < 4 && s.h < 4) { Object.assign(s, { x: d.a.x - 60, y: d.a.y - 60, w: 120, h: 120 }); } const L = P.cur; histVec(L); L.shapes.push(s); L.dirtyV = true; P.sel = s; P.dirty = true; setTool('select'); renderAll(); paintFloats(); paintProps(); return; }
        if (d.cbMove || d.sbMove) { P.dirty = true; renderAll(); paintProps(); return; }
        if (d.penPt || d.smove || d.anchor || d.mgroup || d.handle || d.vmoveAll || d.photo || d.flMove || d.manyMove) { if (P.cur && P.cur.paints && P.cur.paints.length) P.cur.dirtyV = true; P.dirty = true; renderAll(); paintFloats(); paintProps(); }   // 🎨 페인트 칸 = 끄는 동안 반 크기 → 놓으면 선명하게
    }
    function onKey(e) {
        if (P.mo) return;                                                      // 🎬 모션이 떠 있는 동안 = 그림판 단축키 쉬어요 (모션 안 단축키는 motion.html 이)
        if (!P.on || !P.keyOn || e.target.closest && e.target.closest('input, textarea')) return;
        const z = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z', y = (e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === 'y' || (e.shiftKey && e.key.toLowerCase() === 'z'));
        if (y) { e.preventDefault(); redo(); return; } if (z) { e.preventDefault(); undo(); return; }
        if (e.key === 'Enter' && P.pen) { penEnd(); return; }
        if ((e.key === 'Delete' || e.key === 'Backspace') && P.mode === 'vec' && P.tool === 'direct' && (P.mpts || []).length > 1) { e.preventDefault(); mptsDel(); return; }   // ✋ 고른 점 모두 빼기
        if ((e.key === 'Delete' || e.key === 'Backspace') && isShp() && shpCur()) { e.preventDefault(); shpDel(); return; }
        if ((e.key === 'Delete' || e.key === 'Backspace') && P.mode === 'vec' && P.sel) { e.preventDefault(); if (P.tool === 'direct' && P.pt) pointOp(P.pt.s, P.pt.i, 'rm'); else shapeAct('del'); return; }
        if (e.key === ' ' && !P.space) { P.space = true; document.addEventListener('keyup', function k(ev) { if (ev.key === ' ') { P.space = false; document.removeEventListener('keyup', k); } }); }
    }
    document.addEventListener('keydown', e => {                                // Esc = 그리던 것 먼저 끝내요 (태블릿 홈보다 · 잡는 단계에서)
        if (!P.on || !P.keyOn || e.key !== 'Escape' || !(P.pen || P.fl || P.sel)) return;
        e.stopImmediatePropagation(); if (P.pen) penEnd(); else if (P.fl) commitFloat(); else { P.sel = null; P.pt = null; P.many = []; P.mpts = []; P.addSel = false; renderAll(); paintFloats(); paintProps(); }
    }, true);

    /* ================= 🧱 필터 레이어 (도련 12-22 '평면 그림에 입체적인 느낌' → 12-23 필터 레이어) =================
       - 필터 레이어 (type 'fx') 값 L.env = 산 필터 { k 종류, a 진하기, b 흐림, ln 높이, lx · ly 빛 자리, mv 움직임, sc 배경도 같이 } · 쌓은 필터 { k, st, a, mv, nm, fid } (js/envfx.js · js/stackfx.js) · 소스 그림은 그대로
       - 화면 = compose 가 envImg 로 (움직이는 필터 = 1초 15장) · 완료 = moBake 가 장면으로 (멈춘 필터 = 한 장) · 하얀 테두리 없이 */
    const fltOk = L => !!L && L.type === 'fx';   // 🧱 필터 = 필터 레이어에만 (도련 12-23 '그림 · 곡선 · 모양에서 필터로 가지고 오면 필터 레이어가 생겨야 · 모션 · 패턴처럼')
    const envOn = L => !!(L && L.env && fltOk(L) && window.EnvFx && EnvFx.kind(L.env));
    function cvSig(c) { const d = new Uint32Array(c.getContext('2d').getImageData(0, 0, c.width, c.height).data.buffer); let h = 2166136261; for (let i = 0; i < d.length; i++) h = Math.imul(h ^ d[i], 16777619); return (h >>> 0).toString(36) + c.width; }   // 그림 지문 (같은 그림인지)
    const envPlace = b => b && { x: (b[0] + b[2]) / 2, y: b[3], h: Math.max(20, b[3] - b[1]), w: b[2] - b[0] };
    const envBox = L => envPlace(alphaBox(layerImg(L)));                        // 서 있는 자리 : 바닥 · 키 (종이 px) · 필터 레이어 = 소스 그림의 자리
    /* ⏱ 물결 한 바퀴 = 모두 1초 촘촘이 (도련 12-22 '1초 촘촘이로 다 적용해줘' · 2초는 답답 · 그냥 빠르게는 흐물) · 🎬 모션 = 모션 시간 안에 딱 떨어지게 여러 번 (2초 = 2번 · 1.5초 = 0.75초씩 2번) · 간격을 같이 줄여서 빠르기는 늘 같아요 (js/envfx.js q) */
    const envSec = L => envOn(L) ? EnvFx.sec(L.env) : 1;
    function envGo(L, src, tr, vr, w, h, t, box, at, same, q) { return EnvFx.run(src, Object.assign({}, L.env, { q: q || 2, tr, vr, W: w, H: h, box, at, t, same, page: P.kind === 'seal' || P.kind === 'piece' ? [0, 0, P.W, P.H] : null })); }
    function envFull(L) {                                                      // 필터까지 입힌 레이어 그림 (종이 크기 · 멈춘 장면) · 필터가 없으면 그대로
        const im = layerImg(L); if (!envOn(L)) return im; const box = envBox(L), W = [0, 0, P.W, P.H], o = box && envGo(L, im, W, W, P.W, P.H, .2, box); if (!o) return im; const c = mkCv(P.W, P.H); c.getContext('2d').drawImage(o, 0, 0); return c;
    }
    function envImg(L) {                                                       // 화면에 보일 그림 (P.envV = 그림이 바뀔 때마다 · P.envF = 지금 장면)
        const im = layerImg(L); if (P.drag && P.drag.moveL && L === P.cur && L._ec) return L._ec; const v = P.envV, W = [0, 0, P.W, P.H]; let same = true;
        if (L._ev !== v) { L._ev = v; L._ebx = envBox(L); same = false; } if (!L._ebx) return im;
        const t = EnvFx.anim(L.env) ? (P.envF || 0) % (envSec(L) * ANIM_FPS) / (envSec(L) * ANIM_FPS) : .2, key = [v, t, JSON.stringify(L.env)].join(); if (L._ek === key && L._ec) return L._ec;
        const s = Math.min(1, 800 / Math.max(P.W, P.H)), w = Math.round(P.W * s), h = Math.round(P.H * s), o = envGo(L, im, W, W, w, h, t, L._ebx, null, same); if (!o) return im;
        if (!L._ec || L._ec.width !== P.W || L._ec.height !== P.H) L._ec = mkCv(P.W, P.H); const x = L._ec.getContext('2d'); x.clearRect(0, 0, P.W, P.H); x.imageSmoothingQuality = 'high'; x.drawImage(o, 0, 0, w, h, 0, 0, P.W, P.H); L._ek = key; return L._ec;
    }
    let envIv = 0, envCost = 0;
    function envLoop() {                                                       // 🌊 움직이는 필터가 있을 때만 1초 15장 (느린 기기 = 쉬엄쉬엄)
        const need = () => P.on && P.layers.some(l => l.vis && envOn(l) && EnvFx.anim(l.env)); if (envIv || !need()) return; let skip = 0;
        envIv = setInterval(() => { if (!need()) { clearInterval(envIv); envIv = 0; return; } if (document.hidden || P.saving || P.mo || P.drag || P.envBusy || skip-- > 0) return;
            const t0 = performance.now(); P.envF = Math.floor(performance.now() / 1000 * ANIM_FPS); P.envTk = 1; try { render(); } finally { P.envTk = 0; } envCost = envCost * .8 + (performance.now() - t0) * .2; skip = envCost > 40 ? Math.min(6, Math.round(envCost / 40)) : 0; }, 1000 / ANIM_FPS);
    }
    function envFrames(L, k) {                                                 // 완료 때 장면 그리기 (t 0 ~ 1 · 크기 z · 모션 세상 ws 칸 · 가운데 cx, cy) → 캔버스 · 필터 레이어만 (모션 레이어엔 필터가 없어요 · 2064)
        const box = envBox(L); let first = true;
        return (t, z, ws, cx, cy) => { const c = mkCv(z, z); if (!box) return c; const src = layerImg(L), W = [0, 0, P.W, P.H], sd = ws / k;
            const o = envGo(L, src, W, [P.W / 2 + (cx - 256) / k - sd / 2, P.H / 2 + (cy - 256) / k - sd / 2, sd, sd], z, z, EnvFx.anim(L.env) ? t % 1 : .2, box, null, !first, 2); first = false; c.getContext('2d').drawImage(o || src, 0, 0, z, z); return c; };
    }
    async function fxSvg(vb, wh) {                                             // 🪞 움직이는 필터가 있는 스티커 = 겹마다 원래 그림 + 속성 (js/fxlive.js · 필터 겹 4 까지 · 도련 12-23 '여러 개도 가볍게') → 주소 · 안 되는 겹 (모션 · CSS · SVG · 클리핑 · 투명도 · 혼합) 이 닿으면 '' (장면으로)
        if (!window.FxPic) return ''; const hit = q => q && q[0] < vb[0] + vb[2] && q[1] < vb[1] + vb[3] && q[2] > vb[0] && q[3] > vb[1], out = []; let nf = 0, st = null;
        const flush = async () => { if (!st) return; const r = cropCv(st); st = null; if (r) out.push({ tr: [r.x, r.y, r.c.width, r.c.height], href: await cvBest(r.c) }); };   // 필터 없는 겹들 = 한 장으로 묶어요
        for (const l of P.layers) { if (!l.vis || l.type === 'paper' || l.op === 0) continue; const E = envOn(l), q = l.type === 'mo' || E ? await moRect(l) : alphaBox(layerImg(l)); if (!hit(q)) continue;
            if (l.type === 'mo' || l.type === 'css' || l.type === 'svg' || l.clip || l.op < 1 || (l.blend && l.blend !== 'source-over')) return '';
            if (E && EnvFx.anim(l.env)) { if (++nf > 4) return ''; await flush(); const box = envBox(l), r = cropCv(layerImg(l)); if (!box || !r) return ''; out.push({ env: Object.assign({}, EnvFx.DEF, l.env), box, tr: [r.x, r.y, r.c.width, r.c.height], href: await cvBest(r.c) }); continue; }
            if (!st) st = mkCv(P.W, P.H); st.getContext('2d').drawImage(envFull(l), 0, 0); }
        await flush(); if (!nf) return ''; const page = [0, 0, P.W, P.H];
        return svgData(out.length === 1 ? FxPic.make(Object.assign({ page, vb, wh }, out[0])) : FxPic.make({ L: out, page, vb, wh }));
    }
    /* ⚡ 모션 스티커 = 모션 자료 그대로 (도련 12-24 '모션의 모든 것을 셰이더로') : <svg data-gm="레시피"> · 다이어리 위에서 셰이더가 그때그때 그려요 (js/fxlive.js → js/glmotion.js) · 장면 띠를 굽지 않아요
       vb 안 레이어 = 모션 + 안 움직이는 그림 (한 장으로 묶어요) 일 때만 · CSS · SVG · 움직이는 필터 · 클리핑 · 투명도 · 혼합 · 배치를 바꾼 모션이 닿으면 '' (예전 길) · seal = 흰 테두리도 셰이더가 */
    async function gmSvg(vb, wh, seal) {
        const hit = q => q && q[0] < vb[0] + vb[2] && q[1] < vb[1] + vb[3] && q[2] > vb[0] && q[3] > vb[1], out = []; let st = null, nm = 0;
        const flush = async () => { if (!st) return; const r = cropCv(st); st = null; if (r) out.push({ i: await cvBest(r.c), tr: [r.x, r.y, r.c.width, r.c.height] }); };
        for (const l of P.layers) { if (!l.vis || l.type === 'paper' || l.op === 0) continue; const mo = l.type === 'mo', q = mo || envOn(l) ? await moRect(l) : alphaBox(layerImg(l)); if (!hit(q)) continue;
            if (l.type === 'css' || l.type === 'svg' || l.clip || l.op < 1 || (l.blend && l.blend !== 'source-over') || (envOn(l) && EnvFx.anim(l.env)) || (mo && (gmOn(l) || !l.mb))) return '';
            if (mo) { await flush(); let m = null; try { m = JSON.parse(l.mo, (k, v) => k[0] === '_' ? undefined : v); } catch (e) { } if (!m || !m.layers || !m.layers.length) return ''; out.push({ m }); nm++; continue; }
            if (!st) st = mkCv(P.W, P.H); st.getContext('2d').drawImage(envFull(l), 0, 0); }
        await flush(); if (!nm) return ''; const N = v => Math.round(v * 100) / 100, E = seal ? { r: SEAL_R, c: '#ffffff' } : P.cut && P.cut.on ? { r: +P.cut.w || 0, c: P.cut.c || '#ffffff' } : null;
        const txt = JSON.stringify({ v: 1, W: P.W, H: P.H, E, L: out }).replace(/`/g, '\\u0060').replace(/&/g, '\\u0026').replace(/</g, '\\u003c').replace(/"/g, '`');
        return svgData(`<svg data-gm="${txt}" xmlns="http://www.w3.org/2000/svg" width="${wh[0]}" height="${wh[1]}" viewBox="${vb.map(N).join(' ')}"></svg>`); }
    /* ⚡ 모양 스티커 = 레시피 그대로 (도련 12-23 '용량이 작으면 더 많이 저장 · 계산은 GPU 라 순간') : <svg data-gs="레시피"> · 그림은 다이어리에서 셰이더가 한 번 (js/fxlive.js → js/glshape.js pic)
       vb 안에 보이는 레이어가 모두 ⚡ 모양일 때만 (다른 레이어가 섞이면 '' = 그림 · svg 그대로) · seal = 흰 테두리 (칼선 SEAL_R) 도 셰이더가 */
    function gsSvg(vb, wh, seal) {
        const hit = q => q && q[0] < vb[0] + vb[2] && q[1] < vb[1] + vb[3] && q[2] > vb[0] && q[3] > vb[1], L = [];
        for (const l of P.layers) { if (!l.vis || l.type === 'paper' || l.op === 0) continue; const q = alphaBox(layerImg(l)); if (!hit(q)) continue;
            if (!l.gsh || envOn(l) || gmOn(l) || l.clip || l.op < 1 || (l.blend && l.blend !== 'source-over')) return ''; L.push(l.shapes.filter(s => s.sh).map(s => s.sh)); }
        if (!L.length) return ''; const N = v => Math.round(v * 100) / 100, E = seal ? { r: SEAL_R, c: '#ffffff' } : P.cut && P.cut.on ? { r: +P.cut.w || 0, c: P.cut.c || '#ffffff' } : null;
        const K = window.ShapeKit, DEF = { ox: 0, oy: 0, sx: 1, sy: 1, r: 0 }, sm = sh => { const o = {}; Object.keys(sh).forEach(k => { if (k === 'steps' || k === 'id' || k === 'gpu' || DEF[k] === sh[k]) return; o[k] = sh[k]; });   // 🗜 기본값은 빼고 (받을 때 부품 기본값으로 채워요)
            o.s = sh.steps.map(st => { const d = K.P[st.t] ? K.P[st.t].d : {}, v = {}; Object.keys(st.v).forEach(k => { if (JSON.stringify(st.v[k]) !== JSON.stringify(d[k])) v[k] = st.v[k]; }); const q = { t: st.t }; if (Object.keys(v).length) q.v = v; if (!st.on) q.o = 0; return q; }); return o; };
        const S = {}; L.forEach(A => A.forEach(sh => sh.steps.forEach(st => { const r = st.on && st.t === 'use' && st.v.ref; if (r && !S[r]) { const q = shpSrcG(r); if (q) S[r] = sm(q); } })));   // ⚡ 패턴 조각 = 가져다 쓴 ⚡ 모양 (숨긴 레이어여도)
        const J = Object.assign({ v: 1, u: N(shpU()), W: P.W, H: P.H, E, L: L.map(A => A.map(sm)) }, Object.keys(S).length ? { S } : {}), txt = JSON.stringify(J).replace(/`/g, '\\u0060').replace(/&/g, '\\u0026').replace(/</g, '\\u003c').replace(/"/g, '`');   // 글 안 " = ` (svg 주소에서 덜 늘어나요)
        return svgData(`<svg data-gs="${txt}" xmlns="http://www.w3.org/2000/svg" width="${wh[0]}" height="${wh[1]}" viewBox="${vb.map(N).join(' ')}"></svg>`); }
    /* ---- 필터를 쌓을 레이어 ---- */
    const fltL = () => P.mo ? null : P.cur && P.cur.type === 'fx' ? P.cur : P.cur && P.cur.type === 'paper' ? [...P.layers].reverse().find(l => l.type === 'fx' && l.vis) || null : null;   // 필터를 쌓을 레이어 = 고른 필터 레이어 (종이를 골랐으면 맨 위 필터 레이어)
    function fxMake() {                                                        // 🧱 새 필터 레이어 = 고른 그림 · 곡선 · 모양 레이어 (아니면 맨 위 것) 를 소스로 · 소스는 숨겨요 (같은 그림이 두 번 안 보이게 · 도련 12-23)
        if (P.cur && (P.cur.pat || P.cur.type === 'mo')) { say(stkNo(), 2600); return null; }
        const S = fxSrcOk(P.cur) ? P.cur : [...P.layers].reverse().find(l => fxSrcOk(l) && l.vis); if (!S) { say('🖌️ 먼저 그림 · 곡선 · 모양 레이어에 그려 주세요 · 그 그림으로 필터 레이어를 만들어요', 2600); return null; }
        histSt(); const N = addLayer('fx', lyName('fx'), { src: S.id }, P.layers.indexOf(S) + 1); S.vis = false; P.cur = N; P.sel = null; P.dirty = true; renderAll(); paintLayers(); say(`🧱 '${S.name}' 으로 필터 레이어를 만들었어요 · '${S.name}' 은 숨겼어요`, 2400); return N;
    }
    const fxShowSrc = id => { const S = P.layers.find(l => l.id === id); if (S && !S.vis && !P.layers.some(l => l.type === 'fx' && l.src === id)) S.vis = true; };   // 필터 레이어를 빼거나 소스를 바꾸면 = 숨긴 소스를 다시 보여요 (다른 필터 레이어가 안 쓰면)
    function fltChg() { P.dirty = true; renderAll(); }
    const fltGrOf = k => (EnvFx.KINDS[k] && EnvFx.KINDS[k].gr) || '반사 · 햇빛', fltGrs = () => [...new Set(Object.keys(EnvFx.KINDS).map(fltGrOf))];   // 🗂 필터 묶음 (도련 12-22 · 모두 60가지라 탭으로)
    /* 작은 그림 = 곰돌이로 미리 만들어 둔 것 (도련 12-22 '샘플로 계산도 다 끝난 상태에서 보여주기만') : 묶음마다 한 장 (세로 = 필터 · 가로 = 장면 15) · 고른 묶음만 불러와요 · 셈 없음 · 다시 만들기 = tests/bake_flt.py (필터를 더하거나 모습 · 차례를 바꾸면) */
    const FLT_PIC = ['img/flt/1.webp?v=db39f93a1b', 'img/flt/2.webp?v=4a1c2d59d6', 'img/flt/3.webp?v=35322108fe', 'img/flt/4.webp?v=d4c5b8e11b', 'img/flt/5.webp?v=fab9ea213b', 'img/flt/6.webp?v=6b9fdc04b9'];
    /* 🧱 필터 모드 (도련 12-23 '패턴과 모션 사이에 필터 카테고리') = 왼쪽 부품 · 오른쪽 쌓은 차례 · 종이 = 고른 레이어에 바로 입혀진 모습 · 엔진 · 저장 = js/stackfx.js
       - 레이어 값 env = { k, st 쌓은 차례, a, mv, nm, fid } · 바꿀 때마다 새 env (↶ 되돌리기가 그대로 먹어요) · 다 빼면 env 없음 */
    const stkNo = () => P.cur && (P.cur.pat || P.cur.type === 'mo') ? '🧱 필터는 그림 · 곡선 · 모양 레이어로만 만들어요 (패턴 · 모션은 따로 완성하는 것이라 같이 못 써요)' : fxSrcOk(P.cur) ? `부품을 누르면 '${P.cur.name}' 으로 필터 레이어가 생겨요 (오른쪽 ＋ 필터 로 먼저 만들어도 돼요)` : '🖌️ 먼저 그림 · 곡선 · 모양 레이어에 그려 주세요';
    const SF = () => window.StackFx, stkOf = L => L && L.env && L.env.st ? L.env.st : null, sfN = v => Math.round(v * 1000) / 1000;
    function stkPut(L, st) { st = SF().clean(st); if (!st.L.length) delete L.env; else { const o = L.env || {}; L.env = Object.assign({}, EnvFx.DEF, { k: SF().reg(st) || 'stk', st, a: 100, mv: true, nm: o.st ? o.nm || '' : '', fid: o.st ? o.fid : undefined }); } paintLayers(); fltChg(); }
    function stkEdit(fn, keep) { const L = fltL() || (keep ? null : fxMake()); if (!L) return; if (!keep || !P.stkH) histSt(); if (keep) P.stkH = 1; const st = JSON.parse(JSON.stringify(stkOf(L) || { v: 1, L: [] })); fn(st); stkPut(L, st); if (!keep) { paintProps(); stkW(); } else stkW(); }
    function stkW() { const b = $('ppSfW'), L = fltL(), st = stkOf(L); if (!b) return; const w = st ? SF().weight(st) : 0, m = $('ppSfE'); b.style.width = Math.min(100, w * 100) + '%'; b.className = w > 1 ? 'x' : w > .7 ? 'h' : ''; if (m) m.textContent = st && SF().err ? '⚠️ ' + SF().err : ''; }
    function stkTools() {
        const F = SF(), my = P.sfTab === 'my'; $('ppToolT').innerHTML = `<span class="pp-sft"><button type="button" data-sftab="pt" class="${my ? '' : 'on'}">🧱 부품</button><button type="button" data-sftab="my" class="${my ? 'on' : ''}">🛍 내 필터</button></span>`;
        if (my) { const L = fltL(), e = L && L.env;   // 🛍 내 필터 = 기존 필터 (나중에 산 것만) + 내가 쌓아 저장한 것 · 누르면 고른 레이어에 바로 (한 레이어 = 필터 하나)
            $('ppTools').innerHTML = `<div class="pp-sfg2"><h5>🧱 내가 만든 필터</h5><div class="pp-sfmy" id="ppSfMy"></div></div><button type="button" class="pp-sfno" data-k="">🚫 필터 빼기</button>`
                + fltGrs().map((g, gi) => `<div class="pp-sfg2"><h5>${g}</h5><div class="pp-flt-g">${Object.entries(EnvFx.KINDS).filter(([k]) => fltGrOf(k) === g).map(([k, K], i) => `<button type="button" data-k="${k}" title="${esc(K.tip)}" class="${e && !e.st && e.k === k ? 'on' : ''}"><i class="pp-fpic"><img src="${FLT_PIC[gi]}" alt="" loading="lazy" draggable="false" style="top:${-i * 100}%${K.mv ? `;animation-duration:${K.sec || 1}s` : ';animation:none'}"></i>${K.n}</button>`).join('')}</div></div>`).join('');
            $('ppOpt').innerHTML = '<p class="pp-hint">누르면 고른 레이어에 바로 입혀져요 · 조절은 오른쪽에서</p>'; stkMy(); return; }
        $('ppTools').innerHTML = F.GO.map(g => [...F.G[g], g]).map(([n, c, d, g]) => `<div class="pp-sfg" style="--c:${c}"><h5>${n}<small>${d}</small></h5><div>${Object.entries(F.D).filter(([, x]) => x.g === g).map(([k, x]) => `<button type="button" data-sfa="${k}" title="${esc(x.d)}"><i>${x.ic}</i>${x.n}</button>`).join('')}</div></div>`).join('');
        $('ppOpt').innerHTML = `<h4>⚖️ 무게<em>무거우면 그려지지 않아요</em></h4><div class="pp-sfw"><i id="ppSfW"></i></div><p class="pp-hint" id="ppSfE"></p>
            <p class="pp-hint">새 층 → 다듬기 → 🧷 섞기 를 되풀이해요 · 막대 옆 〰 = 움직이기 · 🧩 = 무늬로 자리마다 다르게</p>
            <div class="pp-sfb"><input id="ppSfNm" maxlength="20" placeholder="필터 이름" value="${esc((stkOf(fltL()) && fltL().env.nm) || '')}"><button type="button" data-sfk="save">💾 내 필터에 저장</button><button type="button" data-sfk="clr">🗑 모두 빼기</button></div>`;
        stkW();
    }
    async function stkMy() { const g = $('ppSfMy'); if (!g) return; let A = []; try { A = await SF().store.list(); } catch (er) { console.warn('⭐ 내 필터', er); } if (!$('ppSfMy') || P.mode !== 'flt') return; A = A.filter(x => x.x && x.x.s); const L = fltL(), e = L && L.env;
        g.innerHTML = A.map(x => `<span><button type="button" data-sfmy="${x.id}" class="${e && e.st && e.fid === x.id ? 'on' : ''}">${x.th ? `<img src="${x.th}" alt="">` : ''}${esc(x.x.nm || '내 필터')}</button><button type="button" data-sfed="${x.id}" aria-label="고치기" title="부품으로 고치기">✏️</button><button type="button" data-sfdel="${x.id}" aria-label="버리기">🗑</button></span>`).join('') || '<p class="pp-hint">🧱 부품으로 쌓아 💾 저장하면 여기 모여요</p>'; }
    async function stkSave() { const L = fltL(), st = stkOf(L); if (!st) { say('🧱 먼저 부품을 쌓아 주세요', 1800); return; }
        const nm = ($('ppSfNm') && $('ppSfNm').value.trim()) || '내 필터'; say('💾 저장하는 중…');
        try { const c = envImg(L), th = window.collThumb && c.toDataURL ? await collThumb(c.toDataURL('image/webp', .85), 160) : ''; const id = await SF().store.save(L.env.fid, { st, nm: String(nm).slice(0, 30) }, th); L.env = Object.assign({}, L.env, { nm: String(nm).slice(0, 30), fid: id }); P.dirty = true; say('💾 내 필터에 저장했어요', 1800); stkMy(); } catch (er) { say(er && er.message === 'ready' ? '도안 앱에서 저장할 수 있어요' : '저장하지 못했어요', 2200); console.warn('💾 내 필터', er); } }
    function stkTool(e) {
        const tb = e.target.closest('[data-sftab]'); if (tb) { P.sfTab = tb.dataset.sftab; stkTools(); return true; }
        const bk = e.target.closest('[data-k]'); if (bk && P.sfTab === 'my') { const L = fltL() || (bk.dataset.k ? fxMake() : null); if (!L) return true; if (!bk.dataset.k && !L.env) return true; histSt();
            if (bk.dataset.k) { const o = L.env && !L.env.st ? L.env : {}; L.env = Object.assign({}, EnvFx.DEF, { a: o.a == null ? EnvFx.DEF.a : o.a, b: o.b == null ? EnvFx.DEF.b : o.b, mv: o.mv !== false, sc: !!o.sc, k: bk.dataset.k }); } else delete L.env;
            paintLayers(); fltChg(); stkTools(); paintProps(); fltKnobs(); return true; }
        const a = e.target.closest('[data-sfa]'); if (a) { stkEdit(st => { st.L.push(SF().mk(a.dataset.sfa)); }); return true; }
        const k = e.target.closest('[data-sfk]'); if (k) { if (k.dataset.sfk === 'save') stkSave(); else if (stkOf(fltL())) stkEdit(st => { st.L = []; }); return true; }
        const my = e.target.closest('[data-sfmy],[data-sfed]'); if (my) { const id = my.dataset.sfmy || my.dataset.sfed, ed = !!my.dataset.sfed; (async () => { const L = fltL() || fxMake(); if (!L) return; let it = null; try { it = await SF().store.get(id); } catch (er) { console.warn('⭐ 내 필터', er); } if (!it || !it.st) { say('필터를 불러오지 못했어요', 2200); return; } histSt(); delete L.env; stkPut(L, it.st); L.env.nm = it.nm || ''; L.env.fid = id; if (ed) P.sfTab = 'pt'; stkTools(); paintProps(); })(); return true; }
        const dl = e.target.closest('[data-sfdel]'); if (dl) { (async () => { if (!(await showAsk('이 필터를 버릴까요?<br><small>버리면 되돌릴 수 없어요 · 이미 입힌 그림은 그대로예요</small>'))) return; try { await SF().store.drop(dl.dataset.sfdel); } catch (er) { console.warn('⭐ 내 필터', er); } stkMy(); })(); return true; }
        return false;
    }
    function stkProps() {
        const F = SF(), L = fltL(), box = $('ppProp'), T = $('ppPropT'); if (!L) { T.textContent = '🧱 쌓은 차례'; box.innerHTML = `<p class="pp-hint">${esc(stkNo())}</p>`; return; }
        const SRC = P.layers.filter(fxSrcOk), cs = fxSrc(L), srow = `<label class="pp-sfsrc">🖼 소스<select data-sfsrc>${cs ? '' : '<option value="">고르기</option>'}${SRC.map(l => `<option value="${l.id}"${cs === l ? ' selected' : ''}>${esc(l.name)}${l.vis ? '' : ' (숨김)'}</option>`).join('')}</select></label>`;   // 🧱 필터 레이어 소스 바꾸기
        const e0 = L.env, K0 = e0 && !e0.st && EnvFx.KINDS[e0.k];
        if (K0) { const sl3 = (k, n, a, b, v) => `<label class="pp-sl">${n}<input type="range" data-f="${k}" min="${a}" max="${b}" step="1" value="${v}"><b>${v}</b></label>`, pc = k => Math.round(e0[k] * 100);   // 🛍 산 필터 = 카드 한 장 + 조절 막대 (부품으로 쪼개지 않아요)
            T.innerHTML = '🛍 ' + esc(L.name) + '<em>입힌 필터를 조절해요</em>';
            box.innerHTML = srow + `<div class="pp-sfs buy" style="--c:#9cc6f2"><div class="h"><b><i>🛍</i>${K0.n}</b><span><button type="button" data-bx="1" title="필터 빼기">✕</button></span></div>${sl3('a', '진하기', 0, 100, e0.a)}${K0.gl ? '' : sl3('b', '흐림', 0, 100, e0.b)}${K0.ln ? sl3('ln', '높이', -70, 25, pc('ln')) : ''}${K0.sun ? sl3('lx', '빛 좌우', -110, 110, pc('lx')) + sl3('ly', '빛 높이', -135, -25, pc('ly')) : ''}<div class="pp-sfsel">${K0.mv ? `<button type="button" data-t="mv" class="${e0.mv ? 'on' : ''}">움직임</button>` : ''}${K0.gl ? '' : `<button type="button" data-t="sc" class="${e0.sc ? 'on' : ''}">배경도 같이</button>`}</div></div><p class="pp-hint">🧱 부품을 누르면 이 필터 대신 새로 쌓아요</p>`;
            fltKnobs(); return; }
        fltKnobs();
        const st = stkOf(L); T.innerHTML = '🧱 쌓은 차례 · ' + esc(L.name) + '<em>위에서 아래로 계산해요</em>';
        if (!st) { box.innerHTML = srow + '<p class="pp-hint">왼쪽 부품을 눌러 쌓아요 · 🖼 새 층으로 시작해서 🧷 섞기로 그림에 섞어요</p>'; return; }
        const sl2 = (id, n, v, q) => `<label class="pp-sl">${n}<input type="range" data-sfv="${id}" min="${q[3]}" max="${q[4]}" step="${q[5]}" value="${v}"><b>${sfN(v)}</b></label>`;
        box.innerHTML = srow + st.L.map((s, i) => { const d = F.D[s.t], G = F.G[d.g];
            return `<div class="pp-sfs${s.on ? '' : ' off'}${d.t === 'mix' ? ' mx' : d.t === 'src' ? ' src' : ''}" style="--c:${G[1]}"><div class="h"><b><i>${d.ic}</i>${d.n}</b><span><button type="button" data-sfo="${i}" title="잠깐 끄기">${s.on ? '👁' : '🙈'}</button><button type="button" data-sfm="${i}:-1" title="위로"${i ? '' : ' disabled'}>↑</button><button type="button" data-sfm="${i}:1" title="아래로"${i < st.L.length - 1 ? '' : ' disabled'}>↓</button><button type="button" data-sfx="${i}" title="빼기">✕</button></span></div>`
                + (d.ps || []).map(q => { const k = q[0], id = i + ':' + k, v = s.v[k];
                    if (F.isCol(q)) return `<label class="pp-sfc">${q[1]}<input type="color" data-sfv="${id}" value="${v}"></label>`;
                    if (F.isSel(q)) return `<div class="pp-sfsel"><span>${q[1]}</span>${q[3].map((n, j) => `<button type="button" data-sfs="${id}:${j}" class="${v === j ? 'on' : ''}">${n}</button>`).join('')}</div>`;
                    const at = s.at[k], ab = `<span class="pp-sfab"><button type="button" data-sfat="${id}:mv" class="${at && at.k === 'mv' ? 'on' : ''}" title="움직이기">〰</button><button type="button" data-sfat="${id}:pt" class="${at && at.k === 'pt' ? 'on' : ''}" title="무늬로 자리마다 다르게">🧩</button></span>`;
                    if (!at) return `<div class="pp-sfr">${sl2(id, q[1], v, q)}${ab}</div>`;
                    const W = at.k === 'mv' ? F.MVN : F.PTN;
                    return `<div class="pp-sfr at"><div class="pp-sfat"><span>${q[1]} ${at.k === 'mv' ? '〰' : '🧩'}</span>${W.map((n, j) => `<button type="button" data-sfw="${id}:${j}" class="${at.w === j ? 'on' : ''}">${n}</button>`).join('')}${ab}</div>${sl2(id + ':lo', '부터', at.lo, q)}${sl2(id + ':hi', '까지', at.hi, q)}${at.k === 'mv' ? sl2(id + ':n', '한 바퀴에', at.n, [0, 0, 0, 1, 4, 1]) : sl2(id + ':z', '무늬 크기', at.z, [0, 0, 0, .5, 8, .1])}</div>`;
                }).join('') + '</div>'; }).join('');
    }
    function stkProp(e) {
        const t = e.target;
        if (e.type === 'change' && t.matches && t.matches('[data-sfsrc]')) { const L = fltL(), S = P.layers.find(l => String(l.id) === t.value); if (!L || !fxSrcOk(S) || L.src === S.id) return; histSt(); const old = L.src; L.src = S.id; S.vis = false; fxShowSrc(old); L._ev = null; P.dirty = true; renderAll(); paintLayers(); paintProps(); return; }   // 소스 바꾸기 = 새 소스 숨기고 · 예전 소스는 다시 보여요
        if (e.type === 'change') { P.stkH = 0; return; }
        const L0 = fltL(); if (L0 && L0.env && !L0.env.st) {   // 🛍 산 필터 막대 · 단추
            if (e.type === 'input' && t.dataset && t.dataset.f) { if (!P.stkH) { histSt(); P.stkH = 1; } const k = t.dataset.f; t.nextElementSibling.textContent = t.value; L0.env = Object.assign({}, L0.env, { [k]: k === 'a' || k === 'b' ? +t.value : +t.value / 100 }); fltChg(); fltKnobs(); return; }
            const b = e.type === 'click' && t.closest('button'); if (!b) return; histSt(); if (b.dataset.bx) delete L0.env; else if (b.dataset.t) L0.env = Object.assign({}, L0.env, { [b.dataset.t]: !L0.env[b.dataset.t] }); paintLayers(); fltChg(); paintProps(); if (P.sfTab === 'my') stkTools(); return; }
        if (e.type === 'input' && t.dataset && t.dataset.sfv) { const [i, k, sub] = t.dataset.sfv.split(':'), v = t.type === 'color' ? t.value : +t.value; if (t.type !== 'color') t.nextElementSibling.textContent = sfN(v);
            stkEdit(st => { const s = st.L[+i]; if (!s) return; if (sub) { if (s.at[k]) s.at[k][sub] = v; } else s.v[k] = v; }, true); return; }
        if (e.type !== 'click') return;
        const b = t.closest('button'); if (!b) return; const D = b.dataset;
        if (D.sfo) stkEdit(st => { const s = st.L[+D.sfo]; if (s) s.on = !s.on; });
        else if (D.sfx) stkEdit(st => { st.L.splice(+D.sfx, 1); });
        else if (D.sfm) { const [i, d] = D.sfm.split(':').map(Number); stkEdit(st => { const j = i + d; if (j < 0 || j >= st.L.length) return; const x = st.L[i]; st.L[i] = st.L[j]; st.L[j] = x; }); }
        else if (D.sfs) { const [i, k, j] = D.sfs.split(':'); stkEdit(st => { const s = st.L[+i]; if (s) s.v[k] = +j; }); }
        else if (D.sfw) { const [i, k, j] = D.sfw.split(':'); stkEdit(st => { const a = st.L[+i] && st.L[+i].at[k]; if (a) a.w = +j; }); }
        else if (D.sfat) { const [i, k, m] = D.sfat.split(':'); stkEdit(st => { const s = st.L[+i]; if (!s) return; const q = SF().D[s.t].ps.find(x => x[0] === k); if (s.at[k] && s.at[k].k === m) delete s.at[k]; else s.at[k] = m === 'mv' ? { k: 'mv', w: 0, n: 1, lo: q[3], hi: s.v[k] } : { k: 'pt', w: 0, z: 2, lo: q[3], hi: s.v[k] }; }); }
    }
    function fltKnobs() {                                                      // 🕹 종이 위 손잡이 : ↕ = 물 · 바닥 높이 · 빛 = 해 자리 (🧱 필터 모드에서 · 오른쪽 막대와 같이)
        const st = $('ppStage'), on = P.mode === 'flt' && !P.mo && P.on, L = on ? fltL() : null, K = L && envOn(L) && EnvFx.kind(L.env), box = K && (L._ebx || envBox(L));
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
    function histVec(L) { push({ t: 'vec', L, s: JSON.stringify(L.shapes) }); }
    const snapSt = () => ({ t: 'st', layers: P.layers.map(l => ({ l, p: { type: l.type, shapes: l.type === 'vec' ? JSON.parse(JSON.stringify(l.shapes)) : l.shapes, name: l.name, vis: l.vis, lock: l.lock, op: l.op, blend: l.blend, aLock: l.aLock, clip: !!l.clip, s: l.s, ox: l.ox, oy: l.oy, wash: l.wash, mk: l.mk && Object.assign({}, l.mk), blocks: l.blocks && JSON.parse(JSON.stringify(l.blocks)), pb: l.pb && JSON.parse(JSON.stringify(l.pb)), pa: l.pa && JSON.parse(JSON.stringify(l.pa)), els: l.els && JSON.parse(JSON.stringify(l.els)), box: l.box && Object.assign({}, l.box), text: l.text, mo: l.mo, mb: l.mb && Object.assign({}, l.mb), env: l.env && Object.assign({}, l.env), gm: l.gm ? l.gm.slice() : null, grp: l.grp || 0, src: l.src } })), cur: P.cur });
    function histSt() { push(snapSt()); }
    function restore(h) {
        if (h.t === 'multi') return { t: 'multi', items: h.items.slice().reverse().map(restore).reverse() };
        if (h.t === 'px') { const c = mkCv(P.W, P.H); c.getContext('2d').drawImage(h.L.cv, 0, 0); const x = h.L.cv.getContext('2d'); x.clearRect(0, 0, P.W, P.H); x.drawImage(h.c, 0, 0); return { t: 'px', L: h.L, c }; }
        if (h.t === 'vec') { const now = JSON.stringify(h.L.shapes); h.L.shapes = JSON.parse(h.s); h.L.dirtyV = true; P.sel = null; P.pt = null; P.many = []; P.mpts = []; return { t: 'vec', L: h.L, s: now }; }
        const now = snapSt(); P.layers = h.layers.map(x => { Object.assign(x.l, x.p); if (x.l.type === 'vec') { if (!x.l.cache) x.l.cache = mkCv(P.W, P.H); x.l.shapes = JSON.parse(JSON.stringify(x.p.shapes)); x.l.dirtyV = true; } if (x.l.type === 'css') { x.l.blocks = JSON.parse(JSON.stringify(x.p.blocks || [])); x.l.pb = JSON.parse(JSON.stringify(x.p.pb || [])); x.l.pa = JSON.parse(JSON.stringify(x.p.pa || [])); x.l.box = Object.assign({}, x.p.box); x.l.dirtyV = true; } if (x.l.type === 'svg') { x.l.els = JSON.parse(JSON.stringify(x.p.els || [])); x.l.dirtyV = true; } if (x.l.type === 'photo') photoPaint(x.l); if (x.l.type === 'paper' && x.p.mk) paperPaint(x.l); return x.l; }); P.cur = P.layers.includes(h.cur) ? h.cur : P.layers[P.layers.length - 1]; return now;
    }
    function undo() { commitFloat(); penEnd(); const h = P.hist.pop(); if (!h) { say('더 되돌릴 게 없어요', 900); return; } P.redo.push(restore(h)); after(); }
    function redo() { const h = P.redo.pop(); if (!h) return; P.hist.push(restore(h)); after(); }
    function after() { P.layers.forEach(l => { if (l.type === 'mo') moStill(l); }); if (P.sel && !(P.cur && (P.cur.shapes || []).includes(P.sel))) P.sel = null; P.dirty = true; renderAll(); paintLayers(); paintTools(); paintProps(); paintFloats(); }   // ↶ ↷ 뒤에도 왼쪽 목록 맞추기

    /* ================= 🗂️ 레이어 칸 ================= */
    const LYI = {dup: ['복제 (똑같이 하나 더)', '<svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 00-1-1H5a1 1 0 00-1 1v10a1 1 0 001 1h3"/></svg>'], merge: ['아래 레이어로 합치기', '<svg viewBox="0 0 24 24"><path d="M12 4v10"/><path d="M7 10l5 5 5-5"/><path d="M5 20h14"/></svg>'], lock: ['잠그기', '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/></svg>'], cutl: ['잘라 붙이기 (➰ 올가미로 떼어 낸 것 → 새 레이어)', '<svg viewBox="0 0 24 24"><circle cx="6" cy="7" r="2.5"/><circle cx="6" cy="17" r="2.5"/><path d="M8 8.5L20 17M8 15.5L20 7"/></svg>'], del: ['지우기', '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>']};   // 🗂️ 레이어 줄 안 아이콘 (도련 12-16 · 타임라인 층 줄처럼 · 복제 · 합치기 · 잠그기 · 잘라 붙이기 · 지우기)
    function lyIcons(L, i) {                                                   // 그 레이어에 쓸 수 있는 것만 보여요
        const B = P.layers[i - 1], pap = L.type === 'paper', ks = pap ? ['lock'] : ['dup', ...(B && B.type !== 'paper' && L.type !== 'mo' && B.type !== 'mo' ? ['merge'] : []), 'lock', ...(L.type === 'px' ? ['cutl'] : []), 'del'];
        return ks.map(k => `<button type="button" data-a="${k}" class="${k === 'lock' && L.lock ? 'on' : ''}" title="${k === 'lock' && L.lock ? '잠금 풀기' : LYI[k][0]}" aria-label="${LYI[k][0]}">${LYI[k][1]}</button>`).join('');
    }
    /* 🔗 묶음 : 고르기 (P.gpick = 레이어 id) · 고른 묶음 (P.gsel = 번호) = 틀 하나로 같이 옮기기 · 돌리기 · 크기 */
    const grpLs = g => P.layers.filter(l => l.grp && l.grp === g);
    function grpF() { if (!P.gsel) return null; if (P.gF) return P.gF; let b = null; grpLs(P.gsel).forEach(l => { if (!l.vis) return; const q = alphaBox(layerImg(l)); if (q) b = b ? [Math.min(b[0], q[0]), Math.min(b[1], q[1]), Math.max(b[2], q[2]), Math.max(b[3], q[3])] : q.slice(); });
        if (!b) return null; P.gF = { cx: (b[0] + b[2]) / 2, cy: (b[1] + b[3]) / 2, w: Math.max(8, b[2] - b[0]), h: Math.max(8, b[3] - b[1]), r: 0 }; return P.gF; }
    function grpOv(x, k) { const F = (P.drag && P.drag.gF) || grpF(); if (F && window.XForm) XForm.draw(x, F, k); }
    function grpDown(p) {
        const F = grpF(); if (F && window.XForm) { const H = XForm.hit(F, p, xfK()), m0 = grpLs(P.gsel).map(l => [l, (l.gm || [1, 0, 0, 1, 0, 0]).slice()]), inside = Math.abs(p.x - F.cx) <= F.w / 2 && Math.abs(p.y - F.cy) <= F.h / 2;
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
        if (P.gpick) return `<div class="pp-gbar"><b>🔗 같이 묶을 레이어를 눌러요</b><small>그림 · 곡선 · 모양 · 패턴 (${P.gpick.length}개 고름)</small><span><button type="button" data-gk="go" class="go">묶기</button><button type="button" data-gk="x">그만</button></span></div>`;
        if (P.gsel) return `<div class="pp-gbar"><b>🔗 묶음 ${P.gsel}</b><small>틀 안을 끌면 같이 옮겨요 · 모서리 = 돌리기 · 변 = 크기</small><span><button type="button" data-gk="un">풀기</button><button type="button" data-gk="done" class="go">다 됐어요</button></span></div>`;
        return '';
    }
    function grpAct(k) {
        if (k === 'x' || k === 'done') { P.gpick = null; P.gsel = null; P.gF = null; }
        if (k === 'go') { const Ls = P.layers.filter(l => P.gpick.includes(l.id) && GM_OK(l)); if (Ls.length < 2) { say('🔗 두 개 이상 골라요'); return; } histSt(); const g = Math.max(0, ...P.layers.map(l => l.grp || 0)) + 1; Ls.forEach(l => { l.grp = g; if (!l.gm) l.gm = [1, 0, 0, 1, 0, 0]; }); P.gpick = null; P.gsel = g; P.gF = null; P.dirty = true; say(`🔗 ${Ls.length}개를 묶었어요 · 틀을 끌어 같이 옮겨요`, 2400); }
        if (k === 'un' && P.gsel) { histSt(); grpLs(P.gsel).forEach(l => { l.grp = 0; }); P.gsel = null; P.gF = null; P.dirty = true; say('🔗 풀었어요 · 놓인 자리는 그대로예요', 2000); }
        renderAll(); paintLayers(); drawOv();
    }
    function paintLayers() {
        P.gF = null;
        const box = $('ppLy'); if (!box) return; if (P.mo && P.moL) setTimeout(moSync, 0);   // 🎬 모션 칸 바탕 (상자 아래 레이어) 도 같이
        setTimeout(fltKnobs, 0);
        box.innerHTML = [...P.layers].reverse().map(L => { const i = P.layers.indexOf(L), T = L.pat ? ['pt', '패턴'] : L.shp ? ['sh', '모양'] : TAG[L.type], bl = (BLEND.find(b => b[0] === L.blend) || BLEND[0])[1];
            return `<div class="pp-ly${L === P.cur ? ' on' : ''}${P.gpick ? (GM_OK(L) ? ' gpick' + (P.gpick.includes(L.id) ? ' gon' : '') : ' gno') : ''}${P.gsel && L.grp === P.gsel ? ' gsel' : ''}" data-id="${L.id}" draggable="true" title="${esc(L.name)} · ${bl} · ${Math.round(L.op * 100)}%${L.clip ? ' · 📎 클리핑' : ''}${L.aLock ? ' · 🫧 그린 곳만 칠' : ''}"><button type="button" class="eye${L.vis ? '' : ' off'}" data-e="vis">${L.vis ? '👁' : '◌'}</button><canvas width="84" height="64" data-th="${L.id}"></canvas><div class="nm">${L.clip ? '<i>📎</i>' : ''}${L.grp ? `<button type="button" class="pp-gtag" data-g="${L.grp}" title="묶음 ${L.grp} 고르기 (같이 옮기기)">🔗${L.grp}</button>` : ''}<b>${esc(L.name)}</b>${String(L.name).startsWith(T[1]) ? '' : `<span class="tag ${T[0]}">${T[1]}</span>`}${L.op < 1 ? `<em>${Math.round(L.op * 100)}%</em>` : ''}${L.type === 'fx' ? `<em title="소스 · ${esc((fxSrc(L) || { name: '없음' }).name)}">← ${esc((fxSrc(L) || { name: '소스 없음' }).name)}</em>` : ''}</div><span class="pp-lyi">${lyIcons(L, i)}</span></div>`; }).join(''); box.insertAdjacentHTML('afterbegin', grpBar());   // 🗂️ 한 줄 (도련 12-16 '공간 낭비 · 타임라인처럼 한 줄로') · 섞기 · 투명도는 올려 두면 보여요
        thumbs();
        box.onclick = e => { const gk = e.target.closest('[data-gk]'); if (gk) { grpAct(gk.dataset.gk); return; } const gt = e.target.closest('[data-g]'); if (gt) { commitFloat(); penEnd(); P.gpick = null; P.gsel = P.gsel === +gt.dataset.g ? null : +gt.dataset.g; P.gF = null; paintLayers(); drawOv(); return; }
            const row = e.target.closest('.pp-ly'); if (!row) return;
            if (P.gpick) { const L0 = P.layers.find(l => l.id === +row.dataset.id); if (!GM_OK(L0)) { say('🔗 그림 · 곡선 · 모양 · 패턴 레이어만 묶어요'); return; } const j = P.gpick.indexOf(L0.id); if (j < 0) P.gpick.push(L0.id); else P.gpick.splice(j, 1); paintLayers(); return; }
            if (P.gsel) { P.gsel = null; P.gF = null; } const L = P.layers.find(l => l.id === +row.dataset.id); const b = e.target.closest('[data-e]');
            if (b) { histSt(); if (b.dataset.e === 'vis') L.vis = !L.vis; else L.lock = !L.lock; renderAll(); paintLayers(); paintProps(); return; }
            const ac = e.target.closest('[data-a]'); if (ac) { const a = ac.dataset.a; if (a === 'lock') { histSt(); L.lock = !L.lock; renderAll(); paintLayers(); paintProps(); return; } if (a !== 'cutl' && P.cur !== L) { if (P.mo && L.type !== 'mo') moShow(false); commitFloat(); penEnd(); P.cur = L; P.sel = null; } layerAct(a); return; }   // 줄 안 아이콘 = 그 레이어에
            if (P.mo) { if (L.type === 'mo') { if (L !== P.moL) moPick(L); paintProps(); return; } moShow(false); }   // 🎬 모션 칸 : 모션 레이어 = 그 모션 고치기 · 다른 레이어 = 그 칸으로
            commitFloat(); penEnd(); if (P.cur !== L) P.cbNode = 'root'; P.cur = L; P.sel = null; P.pt = null; P.many = []; P.mpts = []; P.addSel = false;
            if (L.type === 'px' && P.mode !== 'px') { P.mode = 'px'; P.tool = 'brush'; modeBtns(); paintTools(); } const km = L.type === 'vec' && (L.pat ? (L.gsh ? 'gpat' : 'pat') : L.gsh ? 'gshp' : L.shp ? 'shp' : null); if (km && P.mode !== km) { P.mode = km; P.tool = 'shp'; P.shpSt = -1; modeBtns(); paintTools(); } else if (L.type === 'vec' && !km && P.mode !== 'vec') { P.mode = 'vec'; P.tool = 'select'; modeBtns(); paintTools(); } if (L.type === 'css' && P.mode !== 'css') { P.mode = 'css'; P.tool = 'cbmove'; modeBtns(); paintTools(); } if (L.type === 'svg' && P.mode !== 'svg') { P.mode = 'svg'; P.tool = 'sbmove'; modeBtns(); paintTools(); }
            if (L.type === 'photo' && P.mode === 'px') setTool('move');
            renderAll(); paintLayers(); paintProps(); paintFloats(); };
        let dragId = null;
        box.ondragstart = e => { const r = e.target.closest('.pp-ly'); if (r) { dragId = +r.dataset.id; e.dataTransfer.effectAllowed = 'move'; } };
        box.ondragover = e => { e.preventDefault(); };
        box.ondrop = e => { e.preventDefault(); const r = e.target.closest('.pp-ly'); if (!r || dragId == null) return; const A = P.layers.find(l => l.id === dragId), B = P.layers.find(l => l.id === +r.dataset.id); if (!A || !B || A === B || A.type === 'paper' || B.type === 'paper') { if (A && B && (A.type === 'paper' || B.type === 'paper')) say('🧵 종이는 늘 맨 아래예요'); return; }
            histSt(); P.layers.splice(P.layers.indexOf(A), 1); const j = P.layers.indexOf(B); const rb = r.getBoundingClientRect(); P.layers.splice(e.clientY < rb.top + rb.height / 2 ? j + 1 : j, 0, A); renderAll(); paintLayers(); };
    }
    let thT = 0; function thumbsSoon() { clearTimeout(thT); thT = setTimeout(thumbs, 250); }
    function thumbs() { document.querySelectorAll('#ppLy canvas[data-th]').forEach(c => { const L = P.layers.find(l => l.id === +c.dataset.th); if (!L) return; const x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); const k = Math.min(c.width / P.W, c.height / P.H), w = P.W * k, h = P.H * k; x.fillStyle = '#fff'; x.fillRect((c.width - w) / 2, (c.height - h) / 2, w, h); x.drawImage(layerImg(L), (c.width - w) / 2, (c.height - h) / 2, w, h); }); }
    function layerAct(a) {
        if (a === 'cutl') { if (!cutToLayer()) say('✂ 올가미(➰)로 떼어 낸 뒤 눌러요'); return; }
        if (a === 'grp') { if (P.mo) moShow(false); commitFloat(); penEnd(); P.gsel = null; P.gF = null; P.gpick = P.gpick ? null : (GM_OK(P.cur) ? [P.cur.id] : []); paintLayers(); drawOv(); return; }   // 🔗 묶기 = 레이어 고르기 칸
        commitFloat(); penEnd(); const L = P.cur;
        if (a === 'mo') { histSt(); const N = addLayer('mo', lyName('mo'), { mb: moBoxDef(), mo: '' }); P.cur = N; moStill(N); P.dirty = true; if (P.mo) { moPick(N); paintProps(); return; } renderAll(); paintLayers(); paintProps(); moShow(true); return; }   // 🎬 모션 레이어 = 움직이는 스티커 한 장 (1822)
        if (a === 'fx') { if (P.mo) moShow(false); if (fxMake()) { if (P.mode !== 'flt') setMode('flt'); else { paintTools(); paintProps(); } } return; }   // 🧱 필터 레이어 = 고른 그림 · 곡선 · 모양 레이어를 소스로
        if (a === 'shp' || a === 'pat') { if (P.mo) moShow(false); histSt(); const g = isG(), m = g ? (a === 'pat' ? 'gpat' : 'gshp') : a; P.cur = addLayer('vec', lyName(m), g ? { [a]: 1, gsh: 1 } : { [a]: 1 }); P.sel = null; P.shpSt = -1; if (P.mode !== m) { P.mode = m; P.tool = 'shp'; modeBtns(); } paintTools(); }   // ⚡ 모드면 = ⚡ 레이어   // 💠 모양 · 🔲 패턴 레이어 = 곡선 레이어 + shp · pat (도련 12-20)
        if (a === 'px' || a === 'vec' || a === 'css' || a === 'svg') { if (P.mo) moShow(false); histSt(); P.cur = addLayer(a, lyName(a)); if (P.mode !== a) { P.mode = a; P.tool = a === 'px' ? 'brush' : a === 'css' ? 'cbmove' : a === 'svg' ? 'sbmove' : 'pen'; modeBtns(); paintTools(); } P.sel = null; }
        if (a === 'dup' && L) { if (L.type === 'paper') { say('🧵 종이는 하나예요'); return; } histSt(); const N = addLayer(L.type, L.name + ' 복사', { shp: L.shp, pat: L.pat, op: L.op, blend: L.blend, aLock: L.aLock, img: L.img, s: L.s, ox: L.ox, oy: L.oy, wash: L.wash, blocks: L.blocks && JSON.parse(JSON.stringify(L.blocks)), pb: L.pb && JSON.parse(JSON.stringify(L.pb)), pa: L.pa && JSON.parse(JSON.stringify(L.pa)), els: L.els && JSON.parse(JSON.stringify(L.els)), box: L.box && Object.assign({}, L.box), text: L.text, mo: L.mo, mb: L.mb && Object.assign({}, L.mb, { x: L.mb.x + .03, y: L.mb.y + .03 }), src: L.src, env: L.env && Object.assign({}, L.env), gm: L.gm ? L.gm.slice() : null, grp: L.grp || 0 }); if (L.type === 'mo') moStill(N); if (L.type === 'vec') { N.shapes = JSON.parse(JSON.stringify(L.shapes)); if (L.paints) { N.paints = JSON.parse(JSON.stringify(L.paints)); N.loose = (L.loose || []).slice(); } } else if (L.type !== 'css') N.cv.getContext('2d').drawImage(L.cv, 0, 0); P.cur = N; }
        if (a === 'del' && L) { if (L.type === 'paper') { say('🧵 종이는 지울 수 없어요 · 꾸미려면 위에 레이어를 더해요'); return; } histSt(); const i = P.layers.indexOf(L); P.layers.splice(i, 1); if (L.shp) patSync(); if (L.type === 'fx') fxShowSrc(L.src); P.cur = P.layers[Math.max(1, i - 1)] || P.layers[P.layers.length - 1]; P.sel = null; }
        if (a === 'merge' && L && (L.type === 'fx' || (P.layers[P.layers.indexOf(L) - 1] || {}).type === 'fx')) { say('🧱 필터 레이어는 합칠 수 없어요 (소스를 고르면 따라 바뀌는 레이어예요)'); return; }
        if (a === 'merge' && L && (L.type === 'mo' || (P.layers[P.layers.indexOf(L) - 1] || {}).type === 'mo')) { say('🎬 모션 레이어는 합칠 수 없어요 (움직임이 사라져요)'); return; }
        /* 🔗 배치된 아래 레이어 = 합치기 전에 그 자리 그림으로 (gmOn) */
        if (a === 'merge' && L) { const i = P.layers.indexOf(L), B = P.layers[i - 1]; if (!B || B.type === 'paper' || L.type === 'paper') { say('⤓ 아래에 합칠 레이어가 없어요 (종이에는 안 합쳐요)'); return; } if (gmOn(B)) { const im = layerImg(B), c2 = mkCv(P.W, P.H); c2.getContext('2d').drawImage(im, 0, 0); histSt(); B.type = 'px'; B.cv = c2; delete B.cache; delete B.shp; delete B.pat; B.shapes = []; B.gm = null; } const pc = mkCv(P.W, P.H); pc.getContext('2d').drawImage(B.cv, 0, 0); push({ t: 'multi', items: [snapSt(), { t: 'px', L: B, c: pc }] }); const bx = B.cv.getContext('2d'), Be = envOn(B) ? envFull(B) : null, Le = envFull(L); if (Be || B.type === 'vec' || B.type === 'css' || B.type === 'svg') { const im = Be || layerImg(B); bx.clearRect(0, 0, P.W, P.H); bx.drawImage(im, 0, 0); B.type = 'px'; delete B.env; delete B.cache; B.shapes = []; delete B.blocks; delete B.box; delete B.els; } bx.save(); bx.globalAlpha = L.op; bx.globalCompositeOperation = L.blend; bx.drawImage(Le, 0, 0); bx.restore(); P.layers.splice(i, 1); P.cur = B; say('⤓ 합쳤어요 (그림이 돼요)'); }
        if (a === 'lock' && L) { histSt(); L.lock = !L.lock; }
        if (a === 'del') { P.blOpen = null; P.shpSt = -1; P.shpHd = -1; }
        P.dirty = true; renderAll(); paintLayers(); paintTools(); paintProps(); paintFloats(); moFix();   // 🗂 왼쪽 '이 레이어의 모양' 도 같이 (도련 12-21 '레이어를 지웠는데 왼쪽에 남아 있어')
    }
    /* ✂ 잘라 붙이기 : 올가미로 떼어 낸 것 → 새 레이어 (P.fl 이 있을 때) */
    function cutToLayer() { const f = P.fl; if (!f) return false; P.fl = null; histSt(); const N = addLayer('px', '조각 ' + (P.layers.length)); N.cv.getContext('2d').drawImage(f.cv, f.dx, f.dy); P.cur = N; say('✂ 새 레이어로 붙였어요'); P.dirty = true; renderAll(); paintLayers(); paintProps(); return true; }

    /* ---------- 오른쪽 아래 : 고른 것 설정 ---------- */
    const chip = (k, v, n, on) => `<button type="button" data-${k}="${v}" class="${on ? 'on' : ''}">${n}</button>`;
    function rTab() {                                                          // 🗂️ 오른쪽 카테고리 (도련 12-15) : 그림 · 곡선 = 🗂️ 레이어 한 칸 (탭 없음) · CSS = 🗂️ 레이어 | 🧩 CSS · SVG = 🗂️ 레이어 | 🌀 SVG (모션 = 모션 칸 위 막대에 🗂️ 레이어 · 그리기 · 입히기 · 움직이기) · 돌려주는 값 = 지금 🧩 · 🌀 칸을 보여요?
        const R = P.o && P.o.R, blk = !!P.cur && ((P.mode === 'css' && P.cur.type === 'css') || (P.mode === 'svg' && P.cur.type === 'svg')); if (!R) return false;
        if (!blk) P.rTab = 'all'; else if (P.rTab !== 'ly') P.rTab = 'bk';
        const bk = blk && P.rTab === 'bk', shp = P.mode === 'vec' && P.sel && P.cur && P.cur.shapes && P.cur.shapes.includes(P.sel), cut = !!P.cur && P.cur.type !== 'paper' && !shp && !bk;
        R.dataset.rt = P.rTab; R.classList.remove('pp-tabon', 'pp-tab-bk'); R.classList.toggle('pp-rt-tabs', blk); R.classList.toggle('pp-rt-bk', bk);
        const c = R.querySelector('#ppCutC'); if (c) c.style.display = cut ? '' : 'none';
        const T = $('ppRTab'); if (T) T.innerHTML = blk ? [['ly', '🗂️ 레이어'], ['bk', P.cur.type === 'svg' ? '🌀 SVG' : '🧩 CSS']].map(([k, n]) => `<button type="button" data-rt="${k}" role="tab" class="${P.rTab === k ? 'on' : ''}">${n}</button>`).join('') : '';
        return bk;
    }
    window.ppTabOf = el => {                                                   // 🎓 예시 · 시험 : 숨은 카테고리 칸이면 그 카테고리를 열어요
        if (!el || !P.o) return false;
        if (P.rTab === 'bk' && el.closest && el.closest('.pp-lysec, #ppProp2C, #ppCutC') && P.o.R.contains(el)) { P.rTab = 'ly'; paintProps(); return true; }
        if (el.closest && el.closest('#moRoot #moLyHost') && window.moApp && moApp.lyTab && !moApp.lyTab()) { moApp.lyTab(true); return true; }
        return false;
    };
    function paintProps() {
        const bk = rTab(), B2 = $('ppProp2'), T2 = $('ppPropT2'); if (B2) { B2.innerHTML = ''; T2.innerHTML = ''; $('ppProp2C').hidden = true; }
        P.shpPanel = isShp() && !P.mo && shpLy(P.cur) && !!shpCur();   // 💠 모양을 고른 때만 쌓은 차례 · 종이 · 다른 레이어를 고르면 그 레이어 칸 (도련 12-21)
        if (P.shpPanel) { rTab(); shpProps(); propsBody(document.createElement('div'), document.createElement('h4')); return; }   // ✂️ 칼선 칸도 같이 (레이어 칸 글은 버려요)
        if (P.mode === 'flt' && !P.mo) { stkProps(); $('ppCut').innerHTML = ''; return; }
        if (bk) { const L = P.cur, box = $('ppProp'), T = $('ppPropT');   // 🧩 · 🌀 카테고리 = 기능 칸만 (레이어 설정 · 칼선 = 🗂️ 레이어 카테고리)
            if (L.type === 'svg') { T.innerHTML = '🌀 ' + esc(L.name) + '<em>SVG 공식 기능을 하나씩 붙여요</em>'; box.innerHTML = sbPanel(L); } else { T.innerHTML = '🧩 ' + esc(L.name) + '<em>CSS 공식 기능을 하나씩 쌓아요</em>'; box.innerHTML = cbPanel(L); }
            return; }
        propsBody($('ppProp'), $('ppPropT'));
    }
    function propsBody(box, T) {                                               // 🎚 고른 레이어 · 고른 모양 설정 + ✂️ 칼선 · 완성
        if (!box) return; const L = P.cur, s = P.sel, cutBox = $('ppCut'); if (cutBox) cutBox.innerHTML = '';
        if (P.mode === 'vec' && s && L && L.shapes && L.shapes.includes(s)) {
            T.textContent = '✒️ 고른 모양';
            box.innerHTML = `<div class="r"><span>칠하기</span><div>${chip('vf', 'cur', `<i style="background:${s.fill || 'transparent'}"></i>${s.fill ? '바꾸기' : '지금 색'}`, !!s.fill)}${chip('vf', 'none', '없음', !s.fill)}</div></div>
                <div class="r"><span>선</span><div>${chip('vs', 'cur', `<i style="background:${s.stroke || 'transparent'}"></i>${s.stroke ? '바꾸기' : '지금 색'}`, !!s.stroke)}${chip('vs', 'none', '없음', !s.stroke)}${chip('vd', 1, '점선', s.dash)}</div></div>
                <div class="r"><span>선 끝</span><div>${chip('vc', 'round', '둥글게', s.cap === 'round')}${chip('vc', 'butt', '각지게', s.cap !== 'round')}</div></div>
                ${s.k === 'rect' ? `<label class="pp-sl">모서리<input type="range" data-pk="r" min="0" max="120" value="${s.r || 0}"><b>${Math.round(s.r || 0)}</b></label>` : ''}
                <label class="pp-sl">선 굵기<input type="range" data-pk="sw" min="0" max="40" value="${s.sw || 0}"><b>${s.sw || 0}px</b></label>
                <label class="pp-sl">투명도<input type="range" data-pk="op" min=".05" max="1" step=".05" value="${s.op == null ? 1 : s.op}"><b>${Math.round((s.op == null ? 1 : s.op) * 100)}%</b></label>
                <div class="r"><span>그라데이션</span><div>${chip('vg', 'on', s.grad ? '🌈 켜짐' : '꺼짐', !!s.grad)}${s.grad ? chip('vg', 'c2', `<i style="background:${s.grad.c2}"></i>끝 색 = 지금 색`, false) : ''}</div></div>
                ${s.grad ? `<label class="pp-sl">방향<input type="range" data-pk="ga" min="0" max="360" value="${s.grad.ang}"><b>${s.grad.ang}°</b></label>` : ''}${s.k === 'group' ? `<p class="pp-hint">${s.bop === 'none' ? '📦 그룹' : s.bop === 'union' ? '⊕ 합친 모양' : s.bop === 'sub' ? '⊖ 뺀 모양' : '⊗ 겹친 곳'} · 위 막대 📤 풀기로 되돌려요${s.bop !== 'none' ? ' · 선은 칠만 돼요' : ''}</p>` : ''}`;
            return;
        }
        if (!L) { box.innerHTML = ''; T.textContent = ''; return; }
        T.textContent = '🗂️ 고른 레이어 · ' + L.name;
        let h = '';
        if (L.type === 'paper') h = `<label class="pp-sl">투명도<input type="range" data-pk="lop" min="0" max="1" step=".05" value="${L.op}"><b>${Math.round(L.op * 100)}%</b></label><h4 class="pp-pkh">🧵 종이 고르기</h4><div class="pp-pks">${PAPERS.map(([k, n, m]) => `<button type="button" class="pp-pk${(L.mk && L.mk.pk || (L.mk && L.mk.bg === '#ffffff' && (!L.mk.g || L.mk.g === 'plain') ? 'white' : '')) === k ? ' on' : ''}" data-paper="${k}"><i style="background:${m.bg};${m.g === 'line' ? `background-image:repeating-linear-gradient(transparent 0 7px,${m.lc} 7px 8px)` : m.g === 'grid' ? `background-image:linear-gradient(${m.lc} 1px,transparent 1px),linear-gradient(90deg,${m.lc} 1px,transparent 1px);background-size:8px 8px` : m.g === 'dot' ? `background-image:radial-gradient(${m.lc} 1.2px,transparent 1.5px);background-size:8px 8px` : ''}"></i>${n}</button>`).join('')}</div><p class="pp-hint">🧵 종이는 맨 아래에 늘 있어요 · 종이를 꾸미려면 위에 그림 · 모양 · 패턴 레이어를 더해요</p>`;   // 🧵 종이 투명도 (도련 11-20)
        else {
            h = `<div class="r"><span>섞는 법</span><div>${BLEND.map(([v, n]) => chip('bl', v, n, L.blend === v)).join('')}</div></div>
                <label class="pp-sl">투명도<input type="range" data-pk="lop" min="0" max="1" step=".05" value="${L.op}"><b>${Math.round(L.op * 100)}%</b></label>
                <div class="r"><span>잠금</span><div>${chip('lk', 1, '🔒 레이어', L.lock)}${L.type === 'px' ? chip('al', 1, '🫧 그린 곳만 칠', L.aLock) : ''}</div></div>
                <div class="r"><span>클리핑</span><div>${chip('clip', 1, '📎 아래 레이어 그림 안에만', !!L.clip)}</div></div>`;
            if (L.type === 'mo') h = `<div class="r"><span>모션</span><div><button type="button" data-moedit="1">🎬 모션 고치기</button></div></div><p class="pp-hint">🎬 종이 전체에 그려요 · 두 번 눌러 고쳐요</p>` + h;   // 🎬 모션 레이어 (1822)
            if (L.type === 'px') { const A = P.adj && P.adj.L === L ? P.adj : { h: 0, s: 100, b: 100, bl: 0 };
                h += `<h4>🎨 색 조정<em>움직이면 바로 · 적용하면 끝</em></h4><label class="pp-sl">색 돌리기<input type="range" data-pk="ah" min="-180" max="180" value="${A.h}"><b>${A.h}°</b></label><label class="pp-sl">채도<input type="range" data-pk="as" min="0" max="200" value="${A.s}"><b>${A.s}%</b></label><label class="pp-sl">밝기<input type="range" data-pk="ab" min="0" max="200" value="${A.b}"><b>${A.b}%</b></label><label class="pp-sl">흐리게<input type="range" data-pk="abl" min="0" max="20" value="${A.bl}"><b>${A.bl}</b></label>
                    <div class="r"><span></span><div><button type="button" data-adj="ok"${P.adj && P.adj.L === L ? '' : ' disabled'}>✔ 적용</button><button type="button" data-adj="reset"${P.adj && P.adj.L === L ? '' : ' disabled'}>↺ 처음대로</button></div></div>`; }
            if (L.type === 'photo') h += `<label class="pp-sl">사진 크기<input type="range" data-pk="ps" min="1" max="3" step=".01" value="${L.s}"><b>${Math.round(L.s * 100)}%</b></label><label class="pp-sl">연하게<input type="range" data-pk="pw" min="0" max=".85" step=".01" value="${L.wash}"><b>${Math.round(L.wash * 100)}%</b></label><p class="pp-hint">✋ 옮기기 도구로 사진 자리를 옮겨요</p>`;
        }
        if (L.type === 'paper') { box.innerHTML = h; return; }                 // 🧵 종이 = 자동 칼선 · 완성 모양 없이 (도련 11-20)
        const C = P.cut || { on: false, w: 12, c: '#ffffff' }; box.innerHTML = h; h = '';
        h += `<h4>✂️ 자동 칼선<em>그림 둘레 하얀 테두리 · 스티커처럼</em></h4><div class="r"><span>칼선</span><div>${chip('cut', 1, C.on ? '켜짐' : '꺼짐', C.on)}${chip('cutc', '#ffffff', '하양', C.c === '#ffffff')}${chip('cutc', 'cur', `<i style="background:${C.c !== '#ffffff' ? C.c : P.color}"></i>지금 색`, C.c !== '#ffffff')}${chip('cutsh', 1, '그림자', !!C.sh)}</div></div><label class="pp-sl">두께<input type="range" data-pk="cw" min="2" max="40" value="${C.w}"><b>${C.w}px</b></label>`;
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
        if (e.type === 'click' && e.target.closest) { const bb = e.target.closest('[data-brg]'); if (bb) { brgOpen(bb); return; } }   // 👣 징검다리 창
        if (L && L.type === 'css' && cbProp(e, L)) return;
        if (L && L.type === 'svg' && sbProp(e, L)) return;
        const r = e.target.closest('input[type=range]');
        if (r && e.type === 'input') {
            const k = r.dataset.pk, v = +r.value, now = Date.now(); if (now - propH > 800) { if (['r', 'sw', 'op', 'ga'].includes(k)) histVec(L); else if (!['ah', 'as', 'ab', 'abl'].includes(k)) histSt(); } propH = now;
            if (k === 'r') s.r = v; if (k === 'sw') s.sw = v; if (k === 'op') s.op = v; if (k === 'ga' && s.grad) { s.grad.ang = v; L.dirtyV = true; r.nextElementSibling.textContent = v + '°'; P.dirty = true; renderAll(); return; } if (['r', 'sw', 'op'].includes(k)) L.dirtyV = true;
            if (k === 'mos') { L.mb.s = v; moQuick(L); clearTimeout(P.moT); P.moT = setTimeout(() => moStill(L), 250); } if (k === 'lop') L.op = v; if (k === 'ps') { L.s = v; photoPaint(L); } if (k === 'pw') { L.wash = v; photoPaint(L); }
            if (k === 'cw') { P.cut = Object.assign({ on: true, w: 12, c: '#ffffff' }, P.cut, { w: v }); r.nextElementSibling.textContent = v + 'px'; P.dirty = true; cutSoon(); return; }
            if (['ah', 'as', 'ab', 'abl'].includes(k)) { adjSet(L, k, v); r.nextElementSibling.textContent = v + (k === 'ah' ? '°' : k === 'abl' ? '' : '%'); return; }
            r.nextElementSibling.textContent = k === 'op' || k === 'lop' || k === 'mos' || k === 'ps' || k === 'pw' ? Math.round(v * 100) + '%' : k === 'sw' ? v + 'px' : Math.round(v);
            P.dirty = true; renderAll(); if (k === 'lop') thumbsSoon(); return;
        }
        if (e.type !== 'click') return;
        const b = e.target.closest('button'); if (!b) return; const ds = b.dataset;
        if (ds.vg) { histVec(L); if (ds.vg === 'on') shapeAct('grad'); else if (s.grad) s.grad.c2 = P.color; L.dirtyV = true; }
        if (ds.vf || ds.vs || ds.vd || ds.vc) { histVec(L); if (ds.vf) s.fill = ds.vf === 'none' ? null : P.color; if (ds.vs) { s.stroke = ds.vs === 'none' ? null : P.color; if (s.stroke && !s.sw) s.sw = P.vsw || 4; } if (ds.vd) s.dash = !s.dash; if (ds.vc) s.cap = ds.vc; L.dirtyV = true; }
        if (ds.bl) { histSt(); L.blend = ds.bl; }
        if (ds.clip) { histSt(); L.clip = !L.clip; say(L.clip ? '📎 바로 아래 레이어 그림 안에만 보여요' : '📎 클리핑 끔'); }
        if (ds.cut) { P.cut = Object.assign({ on: false, w: 12, c: '#ffffff' }, P.cut); P.cut.on = !P.cut.on; cutSoon(); }
        if (ds.cutc) { P.cut = Object.assign({ on: true, w: 12, c: '#ffffff' }, P.cut); P.cut.c = ds.cutc === 'cur' ? P.color : ds.cutc; P.cut.on = true; cutSoon(); }
        if (ds.moedit) { moShow(true); return; }
        if (ds.paper && L && L.type === 'paper') { L.mk = paperMk(ds.paper); paperPaint(L); renderAll(); paintLayers(); paintProps(); P.dirty = true; return; }   // 🧵 종이 고르기 (12-14)
        if (ds.cutsh) { P.cut = Object.assign({ on: true, w: 12, c: '#ffffff' }, P.cut); P.cut.sh = !P.cut.sh; cutSoon(); }
        if (ds.adj) { if (ds.adj === 'reset' && P.adj && P.adj.L === L) { const x = L.cv.getContext('2d'); x.clearRect(0, 0, P.W, P.H); x.drawImage(P.adj.base, 0, 0); } P.adj = null; }
        if (ds.lk) { histSt(); L.lock = !L.lock; }
        if (ds.al) { histSt(); L.aLock = !L.aLock; }
        P.dirty = true; renderAll(); paintLayers(); paintProps();
    }


    /* ================= ↔ 양쪽 칸 폭 (도련 11-18) : 칸 사이 손잡이를 끌어 넓히고 줄여요 · 두 번 누르면 처음 폭 · 이 기기에 기억 (태블릿 작업대 세 칸만) ================= */
    const RSZ_K = 'mld_pp_cols', RSZ0 = { l: 262, r: 290 };
    function rszWire() {
        const o = P.o, host = o.L && o.L.parentElement; document.querySelectorAll('.pp-rsz').forEach(x => x.remove());
        if (!host || host !== o.R.parentElement || !host.classList.contains('shm-body') || !host.closest('#tbWs')) return;
        let W = lsGet(RSZ_K, {}) || {};   // 🧰 js/util.js
        const apply = () => { host.style.setProperty('--pp-lw', (W.l || RSZ0.l) + 'px'); host.style.setProperty('--pp-rw', (W.r || RSZ0.r) + 'px'); if (P.mo) requestAnimationFrame(moSync); };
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
    /* ================= 🧩 블록 레이어 (도련 11-18 · 시안 13 · js/cssblocks.js) : 왼쪽 = 블록 상자 (css 공식 기능) · 오른쪽 🧩 블록 탭 = 상자 자리 · 글자 (접기) · 쌓은 블록 · 👩‍💻 코드 ================= */
    const KIND_TIP = () => (P.kind === 'tk' ? '<p class="pp-kindtip">🧻 맨 위 풀칠 띠 자리는 묶음에 가려져요</p>' : P.kind === 'tape' ? '<p class="pp-kindtip">🎀 한 칸 밖으로 나간 그림자 · 장식 · 기울이기는 이어지는 곳에서 끊겨요</p>' : '');   // 종류마다 (도련 11-19)
    function cbTools() {
        $('ppToolT').innerHTML = '🧩 CSS 기능 상자<em>눌러서 쌓아요 · 위가 앞</em>';
        const tile = (a, e, n, tt) => `<button type="button" ${a} title="${esc(tt)}">${e}<small>${esc(n)}</small></button>`;
        $('ppTools').innerHTML = KIND_TIP() + CB.GROUPS.map(([g, ks]) => `<div class="pp-cbg"><b>${g}</b><div class="pp-cbs">${ks.map(k => tile(`data-cb="${k}" data-q="${esc((CB.DEF(k).n + ' ' + CB.OFF(k)).toLowerCase())}"`, CB.DEF(k).e, CB.DEF(k).n, 'CSS 공식 기능 : ' + CB.OFF(k))).join('')}</div></div>`).join('');
        $('ppOpt').innerHTML = '<p class="pp-hint">✋ 종이 위를 끌면 CSS 상자를 옮겨요<br>🧩 CSS 공식 기능을 하나씩 · 오른쪽에서 ▣ 본체 · ✨ 장식 1 · ✨ 장식 2 를 골라 쌓아요<br>🎬 움직임은 그림판에서 움직여요 (구운 그림은 첫 장면)</p>';
    }
    function cbLayer() {                                                        // 지금 블록 레이어 (아니면 새로)
        if (P.cur && P.cur.type === 'css') return P.cur;
        const L = addLayer('css', lyName('css')); L.blocks = []; P.cur = L; return L;
    }
    const CB_PART = [['pa', '✨ 장식 2', '::after · 맨 위'], ['pb', '✨ 장식 1', '::before · 본체 위'], ['blocks', '▣ 상자', '이 상자 · 맨 아래'], ['pfl', '🔠 첫 글자', '::first-letter'], ['pfn', '📏 첫 줄', '::first-line']];   // 위가 앞 (레이어처럼)
    const cbFind = (L, id) => { let f = null; const go = (A, par) => (A || []).forEach((n, i) => { if (f) return; if (n.id === id) f = { n, A, i, par }; else go(n.kids, n); }); go(L.kids, null); return f; };   // 🌳 상자 나무에서 찾기
    const cbNode = L => (P.cbNode && P.cbNode !== 'root' && cbFind(L, P.cbNode)) ? cbFind(L, P.cbNode).n : null;
    const cbParts = L => CB.partsOf(L, cbNode(L));
    const cbShow = L => { const S = P.cbShowL = P.cbShowL || new Map(); if (!S.has(L.id)) S.set(L.id, new Set()); return S.get(L.id); };   // ➕ 꺼낸 칸 (그림판을 쓰는 동안만 · 안에 든 게 있으면 저절로 보여요)
    const cbPart = L => { const k = P.cbPart || 'blocks', o = cbParts(L); if (!o[k]) o[k] = []; return o[k]; };
    const cbAll = L => { const A = []; [L].concat(Object.values(L.cls || {})).forEach(o => CB.PART.forEach(([k]) => { if (o[k]) A.push(...o[k]); })); return A; };
    let cbUid = Date.now() % 100000;
    function cbGc(L) { const u = new Set(CB.usedCls(L)); Object.keys(L.cls || {}).forEach(k => { if (!u.has(k)) delete L.cls[k]; }); }   // 아무도 안 쓰는 이름은 지워요
    function cbTreeAct(L, a) {                                                 // 🌳 ＋ 안에 · ＋ 옆에 · ▲ ▼ · 🗑
        const f = P.cbNode && P.cbNode !== 'root' ? cbFind(L, P.cbNode) : null;
        if (a === 'in' || a === 'sib') { if (a === 'sib' && !f) { say('▣ 맨 위 상자 옆에는 못 넣어요 · ＋ 안에 상자를 눌러요'); return; }
            const nm = a === 'sib' ? f.n.name : (() => { let i = 1; while ((L.cls || {})['상자' + i] || CB.usedCls(L).includes('상자' + i)) i++; return '상자' + i; })();
            const n = { id: 'b' + (++cbUid), name: nm, text: a === 'sib' ? f.n.text || '' : '', kids: [] };
            if (a !== 'sib') { const o = CB.partsOf(L, n); if (!o.blocks.length) { const w = CB.fresh('width'), h = CB.fresh('height'); w.v.v.n = 30; h.v.v.n = 30; o.blocks.push(Object.assign(CB.fresh('background-color'), { v: { c: { c: ['#ffb3c9', '#b3e5ff', '#c9f2c7', '#fff1a8', '#e0c8ff'][(Object.keys(L.cls || {}).length - 1) % 5], a: 100 } } }), w, h); } }
            if (a === 'in') (f ? f.n.kids : L.kids).push(n); else f.A.splice(f.i + 1, 0, n);
            P.cbNode = n.id; P.cbPart = 'blocks'; P.cbOpen = null; say(a === 'in' ? '🌳 안에 상자를 넣었어요 · 이름이 같으면 기능도 같아요' : '🌳 옆에 같은 이름 상자 = 같은 기능', 2000); }
        if (!f) return;
        if (a === 'up' && f.i > 0) [f.A[f.i - 1], f.A[f.i]] = [f.A[f.i], f.A[f.i - 1]];
        if (a === 'down' && f.i < f.A.length - 1) [f.A[f.i + 1], f.A[f.i]] = [f.A[f.i], f.A[f.i + 1]];
        if (a === 'del') { f.A.splice(f.i, 1); P.cbNode = f.par ? f.par.id : 'root'; cbGc(L); }
    }
    function cbRename(L, v) {                                                  // 🏷️ 이름 (class) 바꾸기 = 그 이름이 있으면 같이 쓰고 · 없으면 지금 기능을 복사해서 새 이름
        const n = cbNode(L); v = CB.cname(v); if (!n || !v || v === n.name) return;
        L.cls = L.cls || {}; let others = 0; CB.walk(L, q => { if (q !== n && q.name === n.name) others++; });
        if (!L.cls[v]) { if (!others) { L.cls[v] = CB.partsOf(L, n); delete L.cls[n.name]; }   // 나만 쓰던 이름 = 그대로 이름만 바꿔요
            else { L.cls[v] = CB.clone(CB.partsOf(L, n)); Object.values(L.cls[v]).forEach(A => (A || []).forEach(c => { c.id = CB.fresh('opacity').id; })); } }   // 같이 쓰던 이름 = 복사해서 따로
        n.name = v; cbGc(L);
    }
    function cbAdd(t) {
        const B = CB.fresh(t); if (!B) return; commitFloat(); penEnd();
        if (P.cur && P.cur.type === 'css' && P.cur.lock) { say('🔒 잠긴 레이어예요'); return; }
        histSt(); const L = cbLayer(); cbPart(L).unshift(B); P.cbOpen = B.id; P.rTab = 'bk'; L.dirtyV = true; P.dirty = true;
        if ((t === 'url' || t === 'm-url') && !P.tour) setTimeout(() => { P.cbImgFor = B.id; const f = $('ppCbFile'); if (f) f.click(); }, 60);   // 🖼️ 그림 깔기 = 바로 그림 고르기
        renderAll(); paintLayers(); paintProps();
    }
    /* 칸 하나 (k = 블록id|길) */
    const cbRng = (k, v, mn, mx, st, u) => `<input type="range" data-cf="${k}" min="${mn}" max="${mx}" step="${st}" value="${v}"><input type="number" class="nb" data-cf="${k}" step="${st}" value="${v}" aria-label="숫자">${u ? `<s>${u}</s>` : ''}`;
    function cbIn(k, t, val, o, lb) {
        let h = '';
        if (t === 'col') h = `<input type="color" data-cf="${k}.c" value="${/^#[0-9a-f]{6}$/i.test(val.c) ? val.c : '#000000'}"><span class="al">진하기</span><input type="range" class="sm" data-cf="${k}.a" min="0" max="100" value="${val.a == null ? 100 : val.a}" aria-label="진하기">`;
        else if (t === 'len') { const [us, mn, mx] = o || ['px', 0, 200], U = Array.isArray(us) ? us : [us]; h = cbRng(`${k}.n`, val.n, val.u === '%' ? 0 : mn, val.u === '%' ? 100 : mx, 1) + (U.length > 1 ? `<select data-cf="${k}.u" class="un">${U.map(u => `<option value="${u}"${u === val.u ? ' selected' : ''}>${u}</option>`).join('')}</select>` : `<s>${val.u}</s>`); }
        else if (t === 'ang') { const [mn, mx] = o || [0, 360]; h = cbRng(k, val, mn, mx, 1, '°'); }
        else if (t === 'pct') { const [mn, mx] = o || [0, 100]; h = cbRng(k, val, mn, mx, 1, '%'); }
        else if (t === 'num') { const [mn, mx, st] = o || [0, 100, 1]; h = cbRng(k, val, mn, mx, st); }
        else if (t === 'sel') h = `<select data-cf="${k}">${o.map(x => `<option value="${esc(x)}"${x === val ? ' selected' : ''}>${esc((P.kox || CB.KO)[x] || x)}</option>`).join('')}</select>`;
        else if (t === 'bool') h = `<input type="checkbox" data-cf="${k}"${val ? ' checked' : ''}>`;
        else if (t === 'img') h = `<button type="button" data-cbimg="${k.split('|')[0]}">${val ? '🖼️ 다른 그림' : '📎 그림 고르기'}</button>${lyOpts()}`.replace('<select data-cbly>', `<select data-cbly="${esc(k)}">`);   // 🗂️ 그림판 레이어를 그림으로 (섞기 · 11-19)
        else if (t === 'sfx') { const O = sfxList(); h = O.length ? `<select data-cf="${k}"><option value="">고르기</option>${O.map(([v, n]) => `<option value="${esc(v)}"${v === val ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select>` : '<small class="pp-hint">먼저 🌀 SVG 레이어에서 모양에 🪄 필터를 붙여요</small>'; }
        else if (t === 'txt') h = `<input type="text" class="tx" data-cf="${k}" value="${esc(val)}" aria-label="${esc(lb)}">`;
        else if (t === 'txta') h = `<textarea class="tx" data-cf="${k}" rows="2" aria-label="${esc(lb)}">${esc(val)}</textarea>`;
        return `<div class="pp-cf"><label>${esc(lb)}</label><div class="pp-cfv">${h}</div></div>`;
    }
    function lyOpts() {                                                        // 🗂️ 이 그림판의 다른 레이어 = 그 순간 모습을 그림으로
        const A = P.layers.filter(l => l !== P.cur && l.type !== 'paper'); if (!A.length) return '';
        return `<select data-cbly><option value="">🗂️ 그림판 레이어 그림으로…</option>${A.map(l => `<option value="${l.id}">${esc(l.name)} (${{ px: '그림', vec: '곡선', css: 'CSS', svg: 'SVG', photo: '사진' }[l.type] || l.type})</option>`).join('')}</select>`;
    }
    function sfxList() {                                                       // 🌀 svg 블록 레이어에서 필터를 붙인 모양들
        const o = []; P.layers.forEach(l => { if (l.type !== 'svg') return; (l.els || []).forEach((e, i) => { if ((e.b || []).some(B => B.on && SB.BL[B.t] && SB.BL[B.t].fx)) o.push([e.id, `${l.name} · ${SB.EL[e.t].n} (${i + 1}번째)`]); }); }); return o;
    }
    async function layerPic(L) {                                               // 레이어 → 그림 주소 (그린 곳만 잘라서 · svg · 곡선 = 선명한 svg 그대로)
        if (L.type === 'css') await CB.settle(); if (L.type === 'svg') { L.dirtyV = true; layerImg(L); await SB.settle(); L.dirtyV = true; }
        const cr = cropCv(layerImg(L)); if (!cr) return '';
        const vb = `${cr.x - 2} ${cr.y - 2} ${cr.c.width + 4} ${cr.c.height + 4}`, wh = `width="${cr.c.width + 4}" height="${cr.c.height + 4}"`;
        if (L.type === 'svg') return svgData(SB.build(L, P.W, P.H, await SB.fontsOf(L)).replace(/^<svg ([^>]*?)width="[^"]*" height="[^"]*" viewBox="[^"]*"/, `<svg $1${wh} viewBox="${vb}"`));
        if (L.type === 'vec' && !L.gsh) { if (L.paints && L.paints.length) await trNeed().catch(() => {}); const D = [], r = vecSvg(L, D), gs = gmOn(L) ? `<g transform="matrix(${L.gm.map(v => +v.toFixed(5)).join(' ')})">${r.s}</g>` : r.s; return svgData(`<svg xmlns="http://www.w3.org/2000/svg" ${wh} viewBox="${vb}">${D.length ? `<defs>${D.join('')}</defs>` : ''}${gs}</svg>`); }
        return cr.c.toDataURL('image/png');
    }
    /* 🎬 모션 '🗂️ 그림판 그림 가져오기' (도련 12-16) : 고른 레이어의 지금 모습 (그린 곳만 · layerPic 그대로) → 모션 세상 자리 · 크기 (종이 그대로 겹쳐요) · 원래 레이어는 👁 숨겨요 */
    const KN_LY = { px: '그림', vec: '곡선', css: 'CSS', svg: 'SVG', photo: '사진' };
    window.ppShapeList = () => { const o = []; P.layers.filter(l => l.type === 'vec' && (l.shp || l.pat)).forEach(l => l.shapes.forEach((s, i) => { if (s.sh && shpHasPrim(s)) o.push({ id: l.id + '_' + i, name: `${l.name} · ${kidN(l)} ${l.shapes.filter(q => q.sh).indexOf(s) + 1}`, sh: s.sh }); })); return o; };   // 🔀 모션 모핑 층이 고르는 💠 모양 (차례 그대로)
    window.ppMoPics = () => P.layers.filter(l => KN_LY[l.type] && !l.pat)   /* 🔲 패턴 = 모션으로 못 가져와요 (완성품끼리 주고받지 않아요 · 도련 12-23) */.reverse().map(l => ({ id: String(l.id), name: l.name, kind: l.type === 'vec' && l.shp ? '모양' : l.type === 'vec' && l.pat ? '패턴' : KN_LY[l.type],   // how = 가져오는 방법 (도련 12-17 '모션은 움직임만 · 그리기는 그림판') : pic 그림 한 장 · line ✍️ 선 그대로 (그려짐 %) · dot ▦ 칸 그대로
        how: l.type === 'vec' && l.shp ? [['morph', '🔀 모핑으로 (모양 하나 = 모양 하나)'], ['pic', '그림으로']] : l.type === 'vec' && !l.pat ? [['line', '✍️ 선 그대로'], ['pic', '그림으로']] : [['pic', '그림으로']] }));   // 💠 모양 레이어 = 🔀 모핑으로 가져오기 (12-20)
    function moMap() { const M = (P.cur && P.cur.type === 'mo' && P.cur.mb ? P.cur : [...P.layers].reverse().find(l => l.type === 'mo' && l.mb)) || { mb: moBoxDef() }, k = 512 / Math.max(P.W, P.H), sd = moSide(M), bx = M.mb.x * P.W + sd / 2, by = M.mb.y * P.H + sd / 2; return { k, bx, by, X: x => 256 + (x - bx) * k, Y: y => 256 + (y - by) * k }; }   // 종이 → 모션 세상
    /* 🎓 모션 예시 구경하기가 그림판에서 그릴 때 (도련 12-17) : 시작 = 레이어 목록 · 보이기 · 고른 레이어 기억 → 끝 = 그대로 (구경하며 만든 레이어는 없어지고 숨긴 것은 다시 보여요) */
    window.ppMoTour = { begin() { P.moTourKeep = { L: P.layers.slice(), vis: P.layers.map(l => l.vis), cur: P.cur, mode: P.mode, dirty: P.dirty, hist: P.hist.slice(), redo: P.redo.slice(), color: P.color, tool: P.tool }; },
        end() { const K = P.moTourKeep; if (!K) return; P.moTourKeep = null; P.layers = K.L; P.layers.forEach((l, i) => { l.vis = K.vis[i]; }); if (P.layers.includes(K.cur)) P.cur = K.cur; P.dirty = K.dirty; P.hist = K.hist; P.redo = K.redo; P.tool = K.tool; setColor(K.color); P.sel = null; renderAll(); paintLayers(); paintProps(); thumbsSoon(); } };
    window.ppMoMap = () => { const m = moMap(); return { W: P.W, H: P.H, px: (wx, wy) => [(m.bx + (wx - 256) / m.k) / P.W, (m.by + (wy - 256) / m.k) / P.H] }; };   // 🎓 모션 예시보기 = 모션 자리 → 종이 비율
    function moLines(src) {                                                     // ✍️ 곡선 → 모션 선 (세상 자리 · 곧은 마디 = 점 그대로 · 곡선 = 촘촘히) + 글씨
        const m = moMap(), st = [], tx = [], bz = (a, b, c, d, t) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d; };
        const walk = s => { if (!s) return; if (s.k === 'group') { (s.items || []).forEach(walk); return; }
            if (s.k === 'text') { const ls = String(s.text || '').split('\n'); tx.push({ s: s.text || '', size: Math.round(s.fs * m.k), c: s.fill || P.color, x: Math.round(m.X(s.x + measureW(s) / 2)), y: Math.round(m.Y(s.y + s.fs * 1.15 * ls.length / 2)) }); return; }
            const col = s.fill ? (typeof s.fill === 'string' ? s.fill : P.color) : '';
            if (s.k === 'path' && s.raw && s.rawSig === rawSig(s)) { const o = []; for (let i = 0; i < s.raw.length; i += 2) o.push(m.X(s.raw[i]), m.Y(s.raw[i + 1])); st.push({ p: o, w: s.stroke && s.sw > 0 ? s.sw * m.k : 0, c: s.stroke || P.color, f: s.closed ? col : '', z: !!s.closed && !!col }); return; }   // 〰️ 곡선으로 그은 그대로 (고치지 않았으면 = 그은 점 그대로 · 모션 펜과 같아요)
            vecSubs(s).forEach(q => { const A = q.pts; if (!A.length) return; const o = [m.X(A[0].x), m.Y(A[0].y)];
                const seg = (a, b) => { if (a.ox === a.x && a.oy === a.y && b.ix === b.x && b.iy === b.y) { o.push(m.X(b.x), m.Y(b.y)); return; }
                    const n = Math.max(4, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) * m.k)); for (let i = 1; i <= n; i++) { const t = i / n; o.push(m.X(bz(a.x, a.ox, b.ix, b.x, t)), m.Y(bz(a.y, a.oy, b.iy, b.y, t))); } };
                for (let i = 1; i < A.length; i++) seg(A[i - 1], A[i]); if (q.closed && A.length > 1) seg(A[A.length - 1], A[0]);
                st.push({ p: o, w: s.stroke && s.sw > 0 ? s.sw * m.k : 0, c: s.stroke || P.color, f: q.closed ? col : '', z: !!q.closed && !!col }); }); };   // 닫기 = 칠이 있을 때 (칠 없는 닫힌 선은 처음 점으로 돌아와요 · 모션 펜과 같게)
        (src.shapes || []).forEach(walk); return { st, tx };
    }
    const rawSig = s => (s.pts || []).map(q => q.x + ',' + q.y).join(';');
    function measureW(s) { const c = mkCv(1, 1).getContext('2d'); c.font = `${s.fs}px Jua, 'Gowun Dodum', sans-serif`; return Math.max(...String(s.text || '').split('\n').map(t => c.measureText(t).width)); }
    window.ppMoShot = async (id, how) => {
        if (how === 'morph') { const src = P.layers.find(l => String(l.id) === String(id) && l.type === 'vec' && l.shp); if (!src) return null; const A = src.shapes.filter(s => s.sh && shpHasPrim(s)); if (!A.length) return null;   // 🔀 💠 모양 레이어 → 모핑 (모양 하나 = 모양 하나 · 차례 그대로 · 도련 12-20 '모양을 모션 · 모핑으로')
            histSt(); src.vis = false; renderAll(); paintLayers(); P.dirty = true; return { kind: 'morph', name: src.name, nodes: A.map((s, i) => ({ n: `${src.name} · 모양 ${i + 1}`, sh: JSON.parse(JSON.stringify(s.sh)), id: src.id + '_' + src.shapes.indexOf(s) })) }; }
        if (how === 'line') { const src = P.layers.find(l => String(l.id) === String(id)); if (!src) return null; let r = null;   // ✍️ = 모션 층 그대로 (그림 한 장이 아니라)
            if (how === 'line' && src.type === 'vec') { const q = moLines(src); if (q.st.length || q.tx.length) r = { kind: 'line', strokes: q.st, texts: q.tx }; }
            if (!r) return null; histSt(); src.vis = false; renderAll(); paintLayers(); P.dirty = true; r.name = src.name; return r; }
        const src = P.layers.find(l => String(l.id) === String(id)), M = P.cur && P.cur.type === 'mo' && P.cur.mb ? P.cur : { mb: moBoxDef() }; if (!src) return null;   // 모션 레이어가 아직이면 = 처음 생길 자리 (moBoxDef)
        const u = await layerPic(src); if (!u) return null; const cr = cropCv(layerImg(src)); if (!cr) return null;
        const k = 512 / Math.max(P.W, P.H), sd = moSide(M), bx = M.mb.x * P.W + sd / 2, by = M.mb.y * P.H + sd / 2, w = cr.c.width + (/^data:image\/svg/.test(u) ? 4 : 0), hh = cr.c.height + (/^data:image\/svg/.test(u) ? 4 : 0);
        histSt(); src.vis = false; renderAll(); paintLayers(); P.dirty = true;
        return { src: u, w: Math.max(1, Math.round(w * k)), h: Math.max(1, Math.round(hh * k)), x: Math.round(256 + (cr.x + cr.c.width / 2 - bx) * k), y: Math.round(256 + (cr.y + cr.c.height / 2 - by) * k), name: '🗂️ ' + src.name };
    };
    async function lyPick(t, L, all) {                                         // <select data-cbly> 고르면
        const [id, path] = t.dataset.cbly.split('|'), c = all.find(x => x.id === id), src = P.layers.find(l => String(l.id) === t.value); if (!c || !src) return;
        histSt(); CB.set(c, path, await layerPic(src)); L.dirtyV = true; P.dirty = true; renderAll(); paintProps(); thumbsSoon(); say('🗂️ 그 레이어의 지금 모습을 그림으로 넣었어요', 1800);
    }
    /* 👣 징검다리 (도련 12-17 '컴퓨터 - 사용자 - 컴퓨터') : 숫자 · 글자로 넣던 칸 옆 작은 단추 → js/ppbridge.js 창에서 그리기 · 고르기 → 원래 칸에 그 값 그대로 (칸 · 저장은 그대로) */
    const BRG_NUM = { opacity: [0, 1, .01], 'fill-opacity': [0, 1, .01], 'stroke-opacity': [0, 1, .01], 'stroke-width': [0, 80, .5], r: [0, 'M', 1], rx: [0, 'M', 1], ry: [0, 'M', 1], x: [0, 'W', 1], y: [0, 'H', 1], cx: [0, 'W', 1], cy: [0, 'H', 1], width: [0, 'W', 1], height: [0, 'H', 1], 'font-size': [4, 300, 1], 'letter-spacing': [-20, 100, .5], 'stroke-dashoffset': [-5000, 5000, 1] };
    const BRG_FV = { baseFrequency: [0, .2, .001], seed: [0, 200, 1], scale: [0, 100, 1], stdDeviation: [0, 30, .1], radius: [0, 20, .5], dx: [-50, 50, 1], dy: [-50, 50, 1], surfaceScale: [0, 20, .1], specularConstant: [0, 5, .05], diffuseConstant: [0, 5, .05] };
    const BRG_LB = { path: '✒️ 모양 그리기', pts: '📍 점 찍기', colors: '🌈 색 고르기', fvals: '🎚 값 정하기', tab: '🎚 값 정하기', kernel: '🔍 고르기', at: '👣 쉽게 정하기', tf: '👣 쉽게 정하기' };
    function brgWhat(key, lb, t, v) {
        if (t === 'pts') return 'pts'; if (t !== 'txt' && t !== 'txta') return '';
        if (key === 'd') return 'path'; if (key === 'vals') return /색/.test(lb) ? 'colors' : 'fvals'; if (key === 'tab') return 'tab'; if (key === 'k' && /커널|kernel/i.test(lb)) return 'kernel';
        if (key === 'from' || key === 'to') return v && v.ty ? 'tf' : v && v.at ? 'at' : ''; return '';
    }
    function brgBtn(key, lb, t, v, k) { const w = brgWhat(key, lb, t, v); return w ? `<button type="button" class="pp-brg" data-brg="${w}" data-brk="${esc(k)}" data-brl="${esc(lb)}" title="쉽게 정하면 이 칸에 들어가요">${BRG_LB[w]}</button>` : ''; }
    function vecSubs(s) {                                                      // ✏️ 곡선 모양 하나 → 길 조각들 (종이 좌표 · 칠 · 선은 빼고 모양만)
        if (!s) return []; if (s.k === 'group') return [].concat(...(s.items || []).map(vecSubs)); if (s.k === 'text') return [];
        if (s.k === 'path') return (s.pts || []).length ? [{ closed: !!s.closed && s.pts.length > 2, pts: s.pts.map(q => ({ x: q.x, y: q.y, ix: (q.hi || q).x, iy: (q.hi || q).y, ox: (q.ho || q).x, oy: (q.ho || q).y })) }] : [];
        const w = s.w, h = s.h, aw = Math.abs(w), ah = Math.abs(h), cx = s.x + w / 2, cy = s.y + h / 2, an = (s.rot || 0) * Math.PI / 180, co = Math.cos(an), si = Math.sin(an), Kp = .5523;
        let d = '';
        if (s.k === 'rect') { const r = Math.min(s.r || 0, aw / 2, ah / 2), x0 = -aw / 2, y0 = -ah / 2, x1 = aw / 2, y1 = ah / 2, k = r * (1 - Kp);
            d = r ? `M${x0 + r} ${y0}L${x1 - r} ${y0}C${x1 - k} ${y0} ${x1} ${y0 + k} ${x1} ${y0 + r}L${x1} ${y1 - r}C${x1} ${y1 - k} ${x1 - k} ${y1} ${x1 - r} ${y1}L${x0 + r} ${y1}C${x0 + k} ${y1} ${x0} ${y1 - k} ${x0} ${y1 - r}L${x0} ${y0 + r}C${x0} ${y0 + k} ${x0 + k} ${y0} ${x0 + r} ${y0}Z` : `M${x0} ${y0}L${x1} ${y0}L${x1} ${y1}L${x0} ${y1}Z`; }
        else if (s.k === 'ellipse') { const a = aw / 2, b = ah / 2; d = `M0 ${-b}C${a * Kp} ${-b} ${a} ${-b * Kp} ${a} 0C${a} ${b * Kp} ${a * Kp} ${b} 0 ${b}C${-a * Kp} ${b} ${-a} ${b * Kp} ${-a} 0C${-a} ${-b * Kp} ${-a * Kp} ${-b} 0 ${-b}Z`; }
        else if (s.k === 'heart') { const W2 = w / 2, H2 = h / 2; d = `M0 ${H2}C${-W2 * 1.3} ${-H2 * .05} ${-W2 * .9} ${-H2 * 1.15} 0 ${-H2 * .45}C${W2 * .9} ${-H2 * 1.15} ${W2 * 1.3} ${-H2 * .05} 0 ${H2}Z`; }   // 그리기와 같은 식 (vecSvg)
        else if (s.k === 'star' || s.k === 'poly') { const n = s.k === 'star' ? 10 : Math.max(3, s.n || 6), A = []; for (let i = 0; i < n; i++) { const rr = s.k === 'star' && i % 2 ? .45 : 1, a = -Math.PI / 2 + i * (s.k === 'star' ? Math.PI / 5 : 2 * Math.PI / n); A.push(`${Math.cos(a) * w / 2 * rr} ${Math.sin(a) * h / 2 * rr}`); } d = 'M' + A.join('L') + 'Z'; }
        const sub = d && ppBridge.parseD(d); if (!sub) return [];
        const T = (x, y) => [cx + x * co - y * si, cy + x * si + y * co];
        return sub.map(q => ({ closed: q.closed, pts: q.pts.map(a => { const [x, y] = T(a.x, a.y), [ix, iy] = T(a.ix, a.iy), [ox, oy] = T(a.ox, a.oy); return { x, y, ix, iy, ox, oy }; }) }));
    }
    function brgShapes() {                                                     // 🗂️ 그림판 곡선 레이어 모양들 (위 레이어부터)
        const KN = { path: '✒️ 펜', rect: '⬛ 네모', ellipse: '⚪ 원', heart: '💗 하트', star: '⭐ 별', poly: '⬢ 다각형', group: '📦 묶음' }, V = P.layers.filter(l => l.type === 'vec').reverse(), o = [];
        V.forEach(L => (L.shapes || []).slice().reverse().forEach((s, i) => { const subs = vecSubs(s); if (subs.length) o.push({ name: `${KN[s.k] || s.k} ${(L.shapes.length - i)}${V.length > 1 ? ' · ' + L.name : ''}`, subs }); }));
        return o;
    }
    function brgOpt(what, key, lb, V, cur, L, c) {
        const W = P.W, H = P.H, nm = (L.type === 'css' ? (CB.DEF(c.t) || {}).n : (SB.BL[c.t] || SB.EL[c.t] || {}).n) || '', rs = x => x === 'W' ? W : x === 'H' ? H : x === 'M' ? Math.max(W, H) : x;
        const RG = A => [rs(A[0]), rs(A[1]), A[2]], css = L.type === 'css', bx = L.box || { x: 0, y: 0, w: 1, h: 1 };
        const box = { ox: bx.x * W, oy: bx.y * H, w: Math.max(1, bx.w * W), h: Math.max(1, bx.h * H) };
        const cvb = $('ppCv'), BG = (ox, oy) => cvb ? { el: cvb, x: -ox, y: -oy, w: W, h: H } : null;   // 🖼 지금 그림을 흐리게 깔아요 (어디에 그릴지 보이게)
        const pathO = (extra) => Object.assign({ kind: 'path', title: `${nm} · 모양 그리기`, sub: '그리거나 고르면 길 d 가 저절로 만들어져요', value: cur, shapes: brgShapes() }, extra);
        if (what === 'path') {
            if (css) return pathO({ tw: Math.round(box.w), th: Math.round(box.h), unit: `상자 ${Math.round(box.w)} × ${Math.round(box.h)} px`, map: { ox: box.ox, oy: box.oy }, bg: BG(box.ox, box.oy), note: key === 'd' && /움직일/.test(nm) ? '그린 길을 따라 상자가 움직여요 (시작 = 첫 점)' : '' });
            if (/0~100/.test(lb)) return pathO({ tw: 100, th: 100, unit: /칸/.test(lb) ? '무늬 한 칸 = 0 ~ 100' : '모양 크기 = 0 ~ 100', map: 'fit', also: { sh: 'path' }, note: '가져온 모양은 칸에 꽉 맞춰요' });
            if (/모양 자리/.test(lb)) return pathO({ tw: W, th: H, unit: '종이 크기', rel: true, note: '모양이 지금 자리에서 그린 길 모양대로 움직여요 (첫 점 = 지금 자리)' });
            return pathO({ tw: W, th: H, unit: `종이 ${W} × ${H}`, bg: BG(0, 0) });
        }
        if (what === 'pts') {
            if (css) return { kind: 'pts', title: `${nm} · 점 찍기`, value: cur, tw: 100, th: 100, unit: '상자 % (0 ~ 100)', closed: true, shapes: brgShapes(), map: { ox: box.ox, oy: box.oy, kx: 100 / box.w, ky: 100 / box.h } };
            return { kind: 'pts', title: `${nm} · 점 찍기`, value: cur, tw: W, th: H, unit: `종이 ${W} × ${H}`, closed: c.t !== 'polyline', shapes: brgShapes(), bg: BG(0, 0) };
        }
        if (what === 'colors') return { kind: 'colors', title: `${nm} · 색 차례`, sub: '위에서부터 차례로 색이 바뀌어요', value: cur };
        if (what === 'fvals') return { kind: 'nums', title: `${nm} · 값 차례`, sub: '위에서부터 차례로 값이 바뀌어요', value: cur, range: BRG_FV[V.at] || [0, 100, .1], min: 2, note: `${(SB.KO && SB.KO[V.at]) || V.at || ''} 값을 정해요` };
        if (what === 'tab') return { kind: 'nums', title: `${nm} · 표 값`, sub: '어두운 곳 → 밝은 곳 차례 (0 = 없음 · 1 = 가득)', value: cur, range: [0, 1, .01], sep: ' ', min: 2, presets: [['😐 그대로', '0 1'], ['🔄 뒤집기', '1 0'], ['🎚 3단 포스터', '0 0.5 1'], ['🌗 대비 크게', '0 0 1 1'], ['☁️ 흐리게', '0.3 0.7']] };
        if (what === 'kernel') return { kind: 'kernel', title: `${nm} · 3 × 3`, value: cur, note: '☁️ 부드럽게는 나누기(divisor)를 9 로 맞춰요' };
        if (what === 'at') { const at = V.at;
            if (at === 'fill' || at === 'stroke') return { kind: 'color', title: `${nm} · ${key === 'from' ? '처음' : key === 'to' && V.from == null ? '바꿀' : '끝'} 색`, value: cur };
            if (at === 'visibility') return { kind: 'choice', title: `${nm} · 보이기`, value: cur, choices: [['visible', '👀 보이기'], ['hidden', '🙈 숨기기']] };
            if (at === 'd') return pathO({ title: `${nm} · ${key === 'from' ? '처음' : '끝'} 모양`, tw: W, th: H, unit: `종이 ${W} × ${H}`, bg: BG(0, 0), note: '처음 · 끝 모양은 점 수와 곡선 · 직선 차례가 같아야 부드럽게 바뀌어요' });
            if (at === 'points') return { kind: 'pts', title: `${nm} · ${key === 'from' ? '처음' : '끝'} 점`, value: String(cur || '').trim().split(/\s+/).map(p => p.split(',').map(Number)).filter(p => p.length === 2 && p.every(isFinite)), tw: W, th: H, unit: `종이 ${W} × ${H}`, closed: true, shapes: brgShapes(), str: true, note: '처음 · 끝 점 수가 같아야 바뀌어요' };
            if (at === 'stroke-dasharray') return { kind: 'nums', title: `${nm} · 점선`, value: cur, sep: ' ', items: [{ lb: '선 길이', min: 0, max: 2000, step: 1 }, { lb: '빈칸', min: 0, max: 2000, step: 1 }] };
            const R = RG(BRG_NUM[at] || [0, 100, 1]); return { kind: 'nums', title: `${nm} · ${key === 'from' ? '처음' : '끝'} 값`, value: cur, items: [{ lb: (SB.KO && SB.KO[at]) || at, min: R[0], max: R[1], step: R[2] }] }; }
        if (what === 'tf') { const ty = V.ty, wh = key === 'from' ? '처음' : '끝';
            if (ty === 'rotate') return { kind: 'rot', title: `${nm} · ${wh} 돌기`, value: cur, W, H };
            if (ty === 'scale') return { kind: 'nums', title: `${nm} · ${wh} 크기`, value: cur, items: [{ lb: '크기', min: 0, max: 5, step: .05, def: 1, u: '배' }], note: '1 = 원래 크기' };
            if (ty === 'translate') return { kind: 'nums', title: `${nm} · ${wh} 자리`, value: cur, sep: ' ', items: [{ lb: '옆으로', min: -W, max: W, step: 1 }, { lb: '아래로', min: -H, max: H, step: 1 }], note: '0 0 = 지금 자리' };
            return { kind: 'nums', title: `${nm} · ${wh} 기울기`, value: cur, items: [{ lb: '기울기', min: -80, max: 80, step: 1, u: '°' }] }; }
        return null;
    }
    async function brgOpen(b) {
        const L = P.cur; if (!L || !window.ppBridge || (L.type !== 'css' && L.type !== 'svg')) return; if (L.lock) { say('🔒 잠긴 레이어예요'); return; }
        const [id, path] = b.dataset.brk.split('|'), c = (L.type === 'css' ? cbAll(L) : sbAll(L)).find(x => x.id === id); if (!c) return;
        const key = path.split('.').pop(), V = CB.get(c, path.replace(/\.[^.]+$/, '')) || {}, o = brgOpt(b.dataset.brg, key, b.dataset.brl || '', V, CB.get(c, path), L, c); if (!o) return;
        let r = await ppBridge.open(o); if (r == null || P.cur !== L) return;
        if (o.str && Array.isArray(r)) r = r.map(p => p.join(',')).join(' ');      // svg points 글자 (x,y x,y …)
        histSt(); CB.set(c, path, r); if (o.also) Object.entries(o.also).forEach(([k2, v2]) => CB.set(c, path.replace(/[^.]+$/, k2), v2));
        L.dirtyV = true; P.dirty = true; renderAll(); paintProps(); thumbsSoon(); say('👣 칸에 넣었어요', 1400);
    }
    function cbFields(id, spec, obj, base) {
        return spec.map(([key, lb, t, o]) => {
            const k = `${id}|${base}.${key}`, v = obj[key], bt = brgBtn(key, lb, t, obj, k);   // 👣 징검다리 단추 (js/ppbridge.js)
            if (t === 'stops') { const mx = v.u === '%' ? 100 : v.u === 'deg' ? 360 : 200;
                return `<div class="pp-cf"><label>${lb} <small>차례대로 · 자리 단위</small> <select data-cf="${k}.u" class="un">${o.map(u => `<option value="${u}"${u === v.u ? ' selected' : ''}>${u}</option>`).join('')}</select></label>
                    ${v.s.map((s, i) => `<div class="pp-stp"><b>${i + 1}</b><input type="color" data-cf="${k}.s.${i}.c.c" value="${s.c.c}" aria-label="색 ${i + 1}"><span class="al">진하기</span><input type="range" class="sm" data-cf="${k}.s.${i}.c.a" min="0" max="100" value="${s.c.a}" aria-label="진하기 ${i + 1}"><button type="button" class="x" data-cbrm="${k}.s.${i}" aria-label="색 ${i + 1} 빼기"${v.s.length > 1 ? '' : ' disabled'}>✕</button></div>
                    <div class="pp-stp in"><span class="al">자리</span>${cbRng(`${k}.s.${i}.p`, s.p, 0, mx, 1, v.u)}</div>`).join('')}
                    <button type="button" class="pp-plus" data-cbst="${k}.s">＋ 색 더하기</button></div>`; }
            if (t === 'kf') return `<div class="pp-cf"><label>${lb} <small>% 자리마다 무엇을 얼마나</small></label>${v.map((f, i) => { const K = CB.KP[f.p] || CB.KP.rotate, kk = `${k}.${i}`;
                    const vin = K[0] === 'col' ? `<input type="color" data-cf="${kk}.v.c" value="${f.v.c}"><input type="range" class="sm" data-cf="${kk}.v.a" min="0" max="100" value="${f.v.a}" aria-label="진하기">` : K[0] === 'ang' ? cbRng(`${kk}.v`, f.v, -360, 360, 1, '°') : K[0] === 'px' ? cbRng(`${kk}.v`, f.v, -200, 200, 1, 'px') : K[0] === 'pct' ? cbRng(`${kk}.v`, f.v, 0, 100, 1, '%') : cbRng(`${kk}.v`, f.v, 0, 3, .01);
                    return `<div class="pp-stp"><b>${i + 1}</b><select data-cf="${kk}.p" data-kfp="1" aria-label="무엇을">${Object.keys(CB.KP).map(x => `<option value="${x}"${x === f.p ? ' selected' : ''}>${esc(CB.KO[x] || x)}</option>`).join('')}</select><select data-cf="${kk}.e" aria-label="이 장면부터 빠르기">${['', 'linear', 'ease', 'ease-in', 'ease-out', 'ease-in-out', 'cubic-bezier(.68,-0.6,.32,1.6)', 'steps(2)'].map(x => `<option value="${x}"${x === (f.e || '') ? ' selected' : ''}>${x ? esc(CB.KO[x] || x) : '빠르기 그대로'}</option>`).join('')}</select><button type="button" class="x" data-cbrm="${kk}" aria-label="장면 빼기"${v.length > 1 ? '' : ' disabled'}>✕</button></div>
                        <div class="pp-stp in"><span class="al">때</span>${cbRng(`${kk}.at`, f.at, 0, 100, 1, '%')}</div><div class="pp-stp in"><span class="al">값</span>${vin}</div>`; }).join('')}<button type="button" class="pp-plus" data-cbst="${k}">＋ 장면 더하기</button></div>`;
            if (t === 'pts') return `<div class="pp-cf"><label>${lb} <small>${o ? '가로 · 세로' : '가로 % · 세로 %'}</small>${bt}</label>${v.map((p, i) => `<div class="pp-stp"><b>${i + 1}</b>${cbRng(`${k}.${i}.0`, p[0], 0, o ? o[0] : 100, 1)}${cbRng(`${k}.${i}.1`, p[1], 0, o ? o[1] : 100, 1)}<button type="button" class="x" data-cbrm="${k}.${i}" aria-label="점 빼기"${v.length > 3 ? '' : ' disabled'}>✕</button></div>`).join('')}<button type="button" class="pp-plus" data-cbpt="${k}">＋ 점 더하기</button></div>`;
            return bt ? cbIn(k, t, v, o, lb).replace(/<\/div><\/div>$/, bt + '</div></div>') : cbIn(k, t, v, o, lb);
        }).join('');
    }
    function cbCard(c, i, n) {
        const D = CB.DEF(c.t), open = P.cbOpen === c.id, lay = (P.cbLay || []).includes(c.id) || c.t === 'url';
        const body = open ? `<div class="pp-cbf">${cbFields(c.id, D.f, c.v, 'v')}${c.L ? `<details class="pp-in"${lay ? ' open' : ''}><summary data-cblay="${c.id}">🧭 놓는 방법 · 크기 · 자리 · 반복</summary>${cbFields(c.id, CB.LAYER, c.L, 'L')}</details>` : ''}</div>` : '';
        return `<div class="pp-cbk${c.on ? '' : ' off'}${open ? ' open' : ''}"><div class="pp-cbh"><button type="button" class="nm" data-cbo="${c.id}"><span>${D.e} ${esc(D.n)}</span><small>${esc(CB.OFF(c.t))}</small></button><button type="button" data-cba="on" data-i="${c.id}" title="켜기 · 끄기">${c.on ? '👁' : '◌'}</button><button type="button" data-cba="up" data-i="${c.id}" title="앞으로"${i ? '' : ' disabled'}>▲</button><button type="button" data-cba="down" data-i="${c.id}" title="뒤로"${i < n - 1 ? '' : ' disabled'}>▼</button><button type="button" data-cba="dup" data-i="${c.id}" title="복제">⧉</button><button type="button" data-cba="del" data-i="${c.id}" title="빼기">✕</button></div>${body}</div>`;
    }
    function cbPanel(L) {
        const bx = L.box, pc = v => Math.round(v * 100), sl2 = (k, n, v, min, max) => `<label class="pp-sl">${n}<input type="range" data-cbx="${k}" min="${min}" max="${max}" value="${pc(v)}"><b>${pc(v)}%</b></label>`;
        /* ➕ 빈 종이부터 쌓기 (도련 11-24 · 1445 '필요한 것만 추가') : 처음 = 📐 상자 하나 · 🔤 글자 · 🌳 상자 나무 · ✨ 부분은 ＋ 로 꺼내요 (안에 든 게 있으면 늘 보여요) · ✕ = 다시 숨기기 (든 게 있으면 묻고 비워요) */
        const sh = cbShow(L), showText = !!L.text || sh.has('text'), showTree = !!(L.kids || []).length || sh.has('tree');
        if (!showTree) P.cbNode = 'root';
        let h = `<details class="pp-cbfold"${P.cbBox ? ' open' : ''}><summary data-cbfold="1">📐 상자<em>${pc(bx.w)} × ${pc(bx.h)}%</em></summary><div class="pp-cbbox">${sl2('x', '가로 자리', bx.x, -50, 100)}${sl2('y', '세로 자리', bx.y, -50, 100)}${sl2('w', '폭', bx.w, 2, 150)}${sl2('h', '높이', bx.h, 2, 150)}
            <div class="r"><span>상자</span><div><button type="button" data-cbq="full">⬛ 종이 가득</button><button type="button" data-cbq="center">⊙ 가운데로</button></div></div></div></details>`;
        if (showText) h += `<div class="pp-cbsec"><b>🔤 글자<span class="x" data-cbhide="text" title="숨기기">✕</span></b><textarea data-cbtext="1" rows="2">${esc(L.text || '')}</textarea></div>`;
        const nd = cbNode(L), sel = nd ? nd.id : 'root', sameN = nd ? nd.name : null;
        const row = (n, d) => `<button type="button" data-cbnode="${n.id}" class="${n.id === sel ? 'on' : ''}${sameN && n.id !== sel && n.name === sameN ? ' same' : ''}" style="padding-left:${8 + d * 16}px"><span>${n.kids.length ? '📦' : '▫️'} ${esc(String(n.text || '').slice(0, 8))}</span><code>.${esc(n.name)}</code></button>` + n.kids.map(k => row(k, d + 1)).join('');
        if (showTree) h += `<div class="pp-cbtree"><b>🌳 상자 나무<span class="x" data-cbhide="tree" title="숨기기">✕</span></b><button type="button" data-cbnode="root" class="${sel === 'root' ? 'on' : ''}"><span>▣ 맨 위 상자</span><code>.내-디자인</code></button>${(L.kids || []).map(n => row(n, 1)).join('')}
            <div class="pp-cbtb"><button type="button" data-cbt="in">＋ 안에 상자</button><button type="button" data-cbt="sib">＋ 옆에 상자</button><button type="button" data-cbt="up" title="앞 차례로">▲</button><button type="button" data-cbt="down" title="뒤 차례로">▼</button><button type="button" data-cbt="del" title="이 상자 빼기">🗑</button></div>
            ${nd ? `<label class="pp-cbt">이름 (class) · 같은 이름이면 기능을 같이 써요<input type="text" class="tx" data-cbnm="1" value="${esc(nd.name)}"></label><label class="pp-cbt">이 상자 안 글자<textarea data-cbntext="1" rows="1" placeholder="글자 · 이모지">${esc(nd.text || '')}</textarea></label>` : ''}</div>`;
        const PO = cbParts(L), PN = Object.fromEntries(CB_PART.map(x => [x[0], x[1]]));
        const partOn = k => k === 'blocks' || !!(PO[k] || []).length || sh.has(k) || P.cbPart === k;
        if (!partOn(P.cbPart || 'blocks')) P.cbPart = 'blocks';
        const A = cbPart(L), cur = P.cbPart || 'blocks', PS = CB_PART.filter(([k]) => partOn(k));
        if (PS.length > 1) h += `<div class="pp-cbparts"><b>고른 상자의 부분</b>${PS.map(([k, n, o]) => `<button type="button" data-cbpart="${k}" class="${cur === k ? 'on' : ''}${(PO[k] || []).length ? '' : ' empty'}"><span>${n}</span><small>${o}</small><i>${(PO[k] || []).length ? '기능 ' + PO[k].length : ''}</i>${k === 'blocks' ? '' : `<span class="x" data-cbhide="${k}" title="숨기기">✕</span>`}</button>`).join('')}</div>`;
        if (PS.length > 1 && A.length) h += `<h4>🧩 ${PN[cur]} 기능 (${A.length})</h4>`;
        h += A.map((c, i) => cbCard(c, i, A.length)).join('');
        const add = (showText ? [] : ['<button type="button" data-cbshow="text">＋ 글자</button>']).concat(showTree ? [] : ['<button type="button" data-cbt="in">＋ 안에 상자</button>'])
            .concat([['pb', '장식 1'], ['pa', '장식 2'], ['pfl', '첫 글자'], ['pfn', '첫 줄']].filter(([k]) => !partOn(k)).map(([k, n]) => `<button type="button" data-cbpart="${k}">＋ ${n}</button>`));
        if (add.length) h += `<div class="pp-cbadd">${add.join('')}</div>`;
        h += `<div class="r"><span>코드</span><div><button type="button" data-cbq="code" class="${P.cbCode ? 'on' : ''}">👩‍💻 ${P.cbCode ? '코드 숨기기' : '진짜 CSS 코드 보기'}</button></div></div>${P.cbCode ? `<pre class="pp-cbcode">${esc(CB.cssText(L))}</pre>` : ''}<input type="file" accept="image/*" id="ppCbFile" hidden>`;
        return h;
    }
    async function cbHide(L, k) {                                             // ✕ 꺼낸 칸 숨기기 (든 게 있으면 묻고 비워요 · 되돌리기 됨)
        if (L.lock) { say('🔒 잠긴 레이어예요'); return; }
        const PO = cbParts(L), n = k === 'text' ? (L.text ? 1 : 0) : k === 'tree' ? (L.kids || []).length : (PO[k] || []).length;
        if (n && !(await showAsk(k === 'text' ? '🔤 쓴 글자를 지울까요?' : k === 'tree' ? `🌳 안에 넣은 상자 ${n}개를 뺄까요?` : `✨ 이 부분의 기능 ${n}개를 뺄까요?`, '🗑 빼기', '그대로'))) return;   // 버튼 글자 (1446 · 빈 버튼이었어요)
        if (n) { histSt(); if (k === 'text') L.text = ''; else if (k === 'tree') { L.kids = []; cbGc(L); P.cbNode = 'root'; } else PO[k].length = 0; L.dirtyV = true; P.dirty = true; renderAll(); paintLayers(); }
        cbShow(L).delete(k); if (P.cbPart === k) P.cbPart = 'blocks'; P.cbOpen = null; paintProps(); drawOv();
    }
    function cbProp(e, L) {                                                     // true = 블록 칸에서 처리했어요
        const t = e.target, Cof = id => cbAll(L).find(c => c.id === id), code = () => { if (P.cbCode) { const c = $('ppProp').querySelector('.pp-cbcode'); if (c) c.textContent = CB.cssText(L); } };
        if (t.id === 'ppCbFile') { if (e.type !== 'input') return true; const f = t.files && t.files[0]; t.value = ''; if (f) cbImg(L, f); return true; }
        if (e.type === 'input') {
            if (L.lock) { say('🔒 잠긴 레이어예요'); paintProps(); return true; }
            if (t.dataset.cbly) { if (t.value) lyPick(t, L, cbAll(L)); return true; }
            const now = Date.now(), hist = () => { if (now - propH > 800) histSt(); propH = now; };
            if (t.dataset.cbx) { hist(); L.box[t.dataset.cbx] = +t.value / 100; t.nextElementSibling.textContent = t.value + '%'; L.dirtyV = true; P.dirty = true; renderAll(); return true; }
            if (t.dataset.cbtext) { hist(); L.text = t.value; L.dirtyV = true; P.dirty = true; renderAll(); code(); return true; }
            if (t.dataset.cbntext) { hist(); const n = cbNode(L); if (n) n.text = t.value; L.dirtyV = true; P.dirty = true; renderAll(); code(); return true; }
            if (t.dataset.cbnm) { hist(); cbRename(L, t.value); L.dirtyV = true; P.dirty = true; renderAll(); code(); const tr = $('ppProp').querySelector('.pp-cbtree'); if (tr) { clearTimeout(P.cbNmT); P.cbNmT = setTimeout(() => { const a = document.activeElement, keep = a && a.dataset && a.dataset.cbnm; paintProps(); if (keep) { const i = $('ppProp').querySelector('[data-cbnm]'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } } }, 500); } return true; }
            if (t.dataset.cf) { const [id, path] = t.dataset.cf.split('|'), c = Cof(id); if (!c) return true; hist();
                const v = t.type === 'checkbox' ? t.checked : (t.type === 'range' || t.type === 'number') ? (isFinite(+t.value) ? +t.value : 0) : t.value;
                CB.set(c, path, v); $('ppProp').querySelectorAll(`[data-cf="${t.dataset.cf}"]`).forEach(o => { if (o !== t) o.value = t.value; });
                if (t.dataset.kfp) { const K = CB.KP[v]; CB.set(c, path.replace(/\.p$/, '.v'), CB.clone(K[3])); paintProps(); }
                L.dirtyV = true; P.dirty = true; renderAll(); thumbsSoon(); code();
                if (t.tagName === 'SELECT' && /\.u$/.test(path)) paintProps();
                return true; }
            return false;
        }
        if (e.type !== 'click') return false;
        const sm = t.closest('summary');                                       // 접기 · 펴기 = 기억 (다시 그려도 그대로)
        if (sm && sm.dataset.cbfold) { P.cbBox = !sm.parentElement.open; return true; }
        if (sm && sm.dataset.cblay) { const id = sm.dataset.cblay, A = P.cbLay = P.cbLay || []; if (sm.parentElement.open) { const i = A.indexOf(id); if (i >= 0) A.splice(i, 1); } else A.push(id); return true; }
        const hd = t.closest('[data-cbhide]');
        if (hd) { cbHide(L, hd.dataset.cbhide); return true; }
        const b = t.closest('button'); if (!b) return false; const ds = b.dataset;
        if (ds.cbshow) { cbShow(L).add(ds.cbshow); paintProps(); const ta = $('ppProp').querySelector('[data-cbtext]'); if (ta && ds.cbshow === 'text') ta.focus(); return true; }
        if (ds.cbo) { P.cbOpen = P.cbOpen === ds.cbo ? null : ds.cbo; paintProps(); return true; }
        if (ds.cbpart) { P.cbPart = ds.cbpart; if (ds.cbpart !== 'blocks') cbShow(L).add(ds.cbpart); paintProps(); drawOv(); return true; }
        if (ds.cbnode) { P.cbNode = ds.cbnode; P.cbPart = 'blocks'; P.cbOpen = null; paintProps(); drawOv(); return true; }
        if (ds.cbt) { if (L.lock) { say('🔒 잠긴 레이어예요'); return true; } histSt(); cbTreeAct(L, ds.cbt); L.dirtyV = true; P.dirty = true; renderAll(); paintProps(); drawOv(); return true; }
        if (ds.cbq === 'code') { P.cbCode = !P.cbCode; paintProps(); return true; }
        if (L.lock && (ds.cbq || ds.cba || ds.cbimg || ds.cbst || ds.cbrm || ds.cbpt)) { say('🔒 잠긴 레이어예요'); return true; }
        if (ds.cbq === 'full' || ds.cbq === 'center') { histSt(); if (ds.cbq === 'full') L.box = { x: 0, y: 0, w: 1, h: 1 }; else { L.box.x = (1 - L.box.w) / 2; L.box.y = (1 - L.box.h) / 2; } }
        else if (ds.cba) { const A = cbPart(L), i = A.findIndex(c => c.id === ds.i); if (i < 0) return true; histSt();
            if (ds.cba === 'on') A[i].on = !A[i].on; if (ds.cba === 'up' && i > 0) [A[i - 1], A[i]] = [A[i], A[i - 1]]; if (ds.cba === 'down' && i < A.length - 1) [A[i + 1], A[i]] = [A[i], A[i + 1]];
            if (ds.cba === 'dup') { const N = CB.clone(A[i]); N.id = CB.fresh('opacity').id; A.splice(i, 0, N); P.cbOpen = N.id; }
            if (ds.cba === 'del') A.splice(i, 1); }
        else if (ds.cbst || ds.cbrm || ds.cbpt) { const [id, path] = (ds.cbst || ds.cbrm || ds.cbpt).split('|'), c = Cof(id); if (!c) return true; histSt();
            if (ds.cbst) { const s = CB.get(c, path); s.push(CB.clone(s[s.length - 1])); }
            if (ds.cbpt) CB.get(c, path).push([50, 50]);
            if (ds.cbrm) { const ps = path.split('.'), j = +ps.pop(); CB.get(c, ps.join('.')).splice(j, 1); } }
        else if (ds.cbimg) { P.cbImgFor = ds.cbimg; const f = $('ppCbFile'); if (f) f.click(); return true; }
        else return false;
        L.dirtyV = true; P.dirty = true; renderAll(); paintLayers(); paintProps(); return true;
    }
    /* ================= 🌀 svg 블록 레이어 (도련 11-18 · 1296 · js/svgblocks.js) : 왼쪽 = ⬛ 모양 넣기 + 블록 상자 (svg 공식 기능) · 오른쪽 = 모양 목록 · 고른 모양의 블록 · 👩‍💻 svg 코드 ================= */
    const sbAll = L => [].concat(L.els || [], ...(L.els || []).map(e => e.b || []));
    const sbEl = L => (L.els || []).find(e => e.id === P.sbSel);
    function sbTools() {
        $('ppToolT').innerHTML = '🌀 SVG 기능 상자<em>모양을 넣고 · 고른 모양에 붙여요</em>';
        const tile = (a, e, n, tt, q) => `<button type="button" ${a} data-q="${esc(q.toLowerCase())}" title="${esc(tt)}">${e}<small>${esc(n)}</small></button>`;
        $('ppTools').innerHTML = KIND_TIP() + `<div class="pp-cbg"><b>⬛ 모양 넣기<em>SVG 요소</em></b><div class="pp-cbs">${Object.keys(SB.EL).map(k => tile(`data-sbel="${k}"`, SB.EL[k].e, SB.EL[k].n, 'SVG 공식 요소 : <' + k + '>', SB.EL[k].n + ' ' + k)).join('')}</div></div>`
            + SB.GROUPS.filter(([g, ks]) => ks.length).map(([g, ks]) => `<div class="pp-cbg"><b>${g}</b><div class="pp-cbs">${ks.map(k => tile(`data-sbb="${k}"`, SB.BL[k].e, SB.BL[k].n, 'SVG 공식 기능 : ' + SB.BL[k].o, SB.BL[k].n + ' ' + SB.BL[k].o)).join('')}</div></div>`).join('');
        $('ppOpt').innerHTML = '<p class="pp-hint">⬛ 모양을 넣고 → 오른쪽에서 모양을 골라 → 기능을 붙여요<br>✋ 종이 위를 끌면 고른 모양이 옮겨져요<br>🪄 필터는 위에서부터 차례로 · 1번 결과 · 2번 결과 … 를 이어 써요</p>';
    }
    function sbLayer() { if (P.cur && P.cur.type === 'svg') return P.cur; const L = addLayer('svg', lyName('svg')); P.cur = L; return L; }
    function sbAddEl(t) {
        const el = SB.freshEl(t, P.W, P.H); if (!el) return; commitFloat(); penEnd();
        if (P.cur && P.cur.type === 'svg' && P.cur.lock) { say('🔒 잠긴 레이어예요'); return; }
        histSt(); const L = sbLayer(); if (t === 'use') { const o = L.els[0]; if (o) el.v.ref = o.id; else { say('🪞 먼저 찍을 모양을 넣어요'); return; } }
        L.els.unshift(el); P.sbSel = el.id; P.sbOpen = null; P.rTab = 'bk'; L.dirtyV = true; P.dirty = true;
        if (t === 'image' && !P.tour) setTimeout(() => { P.cbImgFor = el.id; const f = $('ppCbFile'); if (f) f.click(); }, 60);
        renderAll(); paintLayers(); paintProps(); sbTools();
    }
    function sbAddB(t) {
        const L = P.cur && P.cur.type === 'svg' ? P.cur : null, el = L && sbEl(L); if (!el) { say('⬛ 먼저 모양을 넣거나 오른쪽에서 골라요'); return; } if (L.lock) { say('🔒 잠긴 레이어예요'); return; }
        const B = SB.freshB(t, P.W, P.H); if (!B) return; histSt();
        if (SB.BL[t].fx) { let at = 0; el.b.forEach((x, i) => { if (SB.BL[x.t].fx) at = i + 1; }); if (!at) at = el.b.length; el.b.splice(at, 0, B); } else el.b.unshift(B);
        P.sbOpen = B.id; L.dirtyV = true; P.dirty = true;
        if (t === 'feImage' && !P.tour) setTimeout(() => { P.cbImgFor = B.id; const f = $('ppCbFile'); if (f) f.click(); }, 60);
        renderAll(); paintProps();
    }
    function sbSpec(spec, ins, els, ans) {                                     // 범위 W · H · 필터 입력 · use 대상 · 앞 움직임
        const R = x => x === 'W' ? P.W : x === 'H' ? P.H : x === '-W' ? -P.W : x === '-H' ? -P.H : x;
        return spec.map(([k, lb, t, o]) => [k, lb, t, o === 'IN' ? ins : o === 'ELS' ? (els || ['']) : o === 'ANS' ? (ans || ['']) : Array.isArray(o) ? o.map(R) : o]);
    }
    function sbPanel(L) {
        const E = L.els, sel = sbEl(L) || E[0]; if (sel) P.sbSel = sel.id;
        P.kox = Object.assign({}, SB.KO, { '': '없음' }); E.forEach((e, i) => { P.kox[e.id] = `${SB.EL[e.t].e} ${SB.EL[e.t].n} (${i + 1}번째)`; });
        const ANS = [''].concat(...E.map((e, i) => (e.b || []).filter(B => SB.BL[B.t] && ['animate', 'animateTransform', 'animateMotion', 'set'].includes(B.t)).map(B => { P.kox[B.id] = `${i + 1}번째 ${SB.EL[e.t].n} · ${SB.BL[B.t].n}`; return B.id; })));
        const ctl = (k, id, i, n, on, eid) => `<button type="button" data-sba="on" data-k="${k}" data-i="${id}" data-e="${eid || ''}" title="켜기 · 끄기">${on ? '👁' : '◌'}</button><button type="button" data-sba="up" data-k="${k}" data-i="${id}" data-e="${eid || ''}" title="앞으로"${i ? '' : ' disabled'}>▲</button><button type="button" data-sba="down" data-k="${k}" data-i="${id}" data-e="${eid || ''}" title="뒤로"${i < n - 1 ? '' : ' disabled'}>▼</button><button type="button" data-sba="dup" data-k="${k}" data-i="${id}" data-e="${eid || ''}" title="복제">⧉</button><button type="button" data-sba="del" data-k="${k}" data-i="${id}" data-e="${eid || ''}" title="빼기">✕</button>`;
        let h = `<h4>⬛ 모양 (${E.length})<em>위가 앞 · 눌러서 고르기</em></h4>`;
        if (!E.length) h += '<p class="pp-hint">왼쪽 ⬛ 모양 넣기에서 모양을 눌러 보세요</p>';
        h += E.map((e, i) => { const D = SB.EL[e.t], on = e.id === P.sbSel; let fx = 0;
            const blocks = on ? e.b.map((B, j) => { const BD = SB.BL[B.t], ins = ['prev', 'SourceGraphic', 'SourceAlpha'].concat(e.b.slice(0, j).filter(x => SB.BL[x.t].fx).map((x, q) => 'r' + (q + 1))), num = BD.fx ? ++fx : 0, op = P.sbOpen === B.id;
                return `<div class="pp-cbk sb${B.on ? '' : ' off'}${op ? ' open' : ''}${BD.fx ? ' fx' : ''}"><div class="pp-cbh">${num ? `<em class="pp-no">${num}</em>` : ''}<button type="button" class="nm" data-sbo="${B.id}"><span>${BD.e} ${esc(BD.n)}</span><small>${esc(BD.o)}</small></button>${ctl('b', B.id, j, e.b.length, B.on, e.id)}</div>${op ? `<div class="pp-cbf">${BD.f.length ? cbFields(B.id, sbSpec(BD.f, ins, [''].concat(E.filter(x => x.id !== e.id).map(x => x.id)), ANS.filter(x => x !== B.id)), B.v, 'v') : '<p class="pp-hint">칸 없음 · 켜 두면 돼요</p>'}</div>` : ''}</div>`; }).join('') : '';
            return `<div class="pp-cbk sbe${e.on ? '' : ' off'}${on ? ' open picked' : ''}"><div class="pp-cbh"><button type="button" class="nm" data-sbsel="${e.id}"><span>${D.e} ${esc(D.n)}</span><small>&lt;${e.t}&gt;${on ? '' : ' · 기능 ' + e.b.length}</small></button>${ctl('e', e.id, i, E.length, e.on)}</div>
                ${on ? `<div class="pp-cbf">${cbFields(e.id, sbSpec(D.f, [], [''].concat(E.filter(x => x.id !== e.id).map(x => x.id)), ), e.v, 'v')}<details class="pp-in"><summary>✋ 끌어 옮긴 만큼 (translate)</summary>${cbFields(e.id, sbSpec([['x', '가로', 'num', ['-W', 'W', 1]], ['y', '세로', 'num', ['-H', 'H', 1]]]), e.mv, 'mv')}</details>
                    <div class="pp-sbbl">${blocks || '<p class="pp-hint">왼쪽 기능 상자에서 기능을 눌러 이 모양에 붙여요</p>'}</div></div>` : ''}</div>`; }).join('');
        h += `<div class="r"><span>코드</span><div><button type="button" data-sbq="code" class="${P.sbCode ? 'on' : ''}">👩‍💻 ${P.sbCode ? '코드 숨기기' : '진짜 SVG 코드 보기'}</button></div></div>${P.sbCode ? `<pre class="pp-cbcode">${esc(SB.svgText(L, P.W, P.H))}</pre>` : ''}<input type="file" accept="image/*" id="ppCbFile" hidden>`;
        P.kox = null; return h;
    }
    function sbProp(e, L) {
        const t = e.target, find = id => sbAll(L).find(c => c.id === id), code = () => { if (P.sbCode) { const c = $('ppProp').querySelector('.pp-cbcode'); if (c) c.textContent = SB.svgText(L, P.W, P.H); } };
        if (t.id === 'ppCbFile') { if (e.type !== 'input') return true; const f = t.files && t.files[0]; t.value = ''; if (f) cbImg(L, f); return true; }
        if (e.type === 'input') {
            if (t.dataset.cbly) { if (!L.lock && t.value) lyPick(t, L, sbAll(L)); return true; }
            if (!t.dataset.cf) return false; if (L.lock) { say('🔒 잠긴 레이어예요'); paintProps(); return true; }
            const now = Date.now(); if (now - propH > 800) histSt(); propH = now;
            const [id, path] = t.dataset.cf.split('|'), c = find(id); if (!c) return true;
            const v = t.type === 'checkbox' ? t.checked : (t.type === 'range' || t.type === 'number') ? (isFinite(+t.value) ? +t.value : 0) : t.value;
            CB.set(c, path, v); $('ppProp').querySelectorAll(`[data-cf="${t.dataset.cf}"]`).forEach(o => { if (o !== t) o.value = t.value; });
            L.dirtyV = true; P.dirty = true; renderAll(); thumbsSoon(); code(); return true;
        }
        if (e.type !== 'click') return false;
        const b = t.closest('button'); if (!b) return false; const ds = b.dataset;
        if (ds.sbsel) { P.sbSel = ds.sbsel; P.sbOpen = null; paintProps(); return true; }
        if (ds.sbo) { P.sbOpen = P.sbOpen === ds.sbo ? null : ds.sbo; paintProps(); return true; }
        if (ds.sbq === 'code') { P.sbCode = !P.sbCode; paintProps(); return true; }
        if (L.lock && (ds.sba || ds.cbst || ds.cbrm || ds.cbpt || ds.cbimg)) { say('🔒 잠긴 레이어예요'); return true; }
        if (ds.sba) { histSt(); const A = ds.k === 'e' ? L.els : (L.els.find(x => x.id === ds.e) || { b: [] }).b, i = A.findIndex(x => x.id === ds.i); if (i < 0) return true;
            if (ds.sba === 'on') A[i].on = !A[i].on; if (ds.sba === 'up' && i > 0) [A[i - 1], A[i]] = [A[i], A[i - 1]]; if (ds.sba === 'down' && i < A.length - 1) [A[i + 1], A[i]] = [A[i], A[i + 1]];
            if (ds.sba === 'dup') { const N = SB.clone(A[i]); N.id = SB.freshB('fill').id; if (N.b) N.b.forEach(x => { x.id = SB.freshB('fill').id; }); A.splice(i, 0, N); if (ds.k === 'e') P.sbSel = N.id; else P.sbOpen = N.id; }
            if (ds.sba === 'del') { A.splice(i, 1); if (ds.k === 'e') L.els.forEach(x => { if (x.t === 'use' && x.v.ref === ds.i) x.v.ref = ''; }); } }
        else if (ds.cbst || ds.cbrm || ds.cbpt) { const [id, path] = (ds.cbst || ds.cbrm || ds.cbpt).split('|'), c = find(id); if (!c) return true; histSt();
            if (ds.cbst) { const s = CB.get(c, path); s.push(CB.clone(s[s.length - 1])); }
            if (ds.cbpt) CB.get(c, path).push([Math.round(P.W / 2), Math.round(P.H / 2)]);
            if (ds.cbrm) { const ps = path.split('.'), j = +ps.pop(); CB.get(c, ps.join('.')).splice(j, 1); } }
        else if (ds.cbimg) { P.cbImgFor = ds.cbimg; const f = $('ppCbFile'); if (f) f.click(); return true; }
        else return false;
        L.dirtyV = true; P.dirty = true; renderAll(); paintLayers(); paintProps(); return true;
    }
    function cbImg(L, f) {                                                      // 🖼️ 그림 깔기 url() : 긴 쪽 1600px 까지 줄여 블록 안에 (임시보관에도 같이)
        const u = URL.createObjectURL(f), im = new Image();
        im.onload = () => {
            URL.revokeObjectURL(u); const k = Math.min(1, 1600 / Math.max(im.width, im.height)), c = mkCv(Math.round(im.width * k), Math.round(im.height * k)); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
            const src = /png|gif|webp|svg/.test(f.type) ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', .9);
            const all = L.type === 'svg' ? sbAll(L) : cbAll(L), B = all.find(x => x.id === P.cbImgFor) || all.find(x => /url$/.test(x.t) && !x.v.src); P.cbImgFor = null;
            if (!B) return; histSt(); B.v.src = src; L.dirtyV = true; P.dirty = true; renderAll(); paintProps(); thumbsSoon();
        };
        im.onerror = () => { URL.revokeObjectURL(u); say('그림을 열 수 없어요'); }; im.src = u;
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
        P.layers.forEach(L => { if (L.type === 'paper' || !L.vis) return; if (noEnv && envOn(L)) return; let img = envFull(L); if (L.clip && base) img = mkCv(P.W, P.H), img.getContext('2d').drawImage(clipTo(envFull(L), base), 0, 0); else if (!L.clip) base = img; ax.save(); ax.globalAlpha = L.op; ax.globalCompositeOperation = L.blend || 'source-over'; ax.drawImage(img, 0, 0); ax.restore(); });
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
        for (const l of P.layers) { if (!l.vis) continue; const m = l.type === 'mo' || envOn(l) ? await moRect(l) : l.type === 'css' || l.type === 'svg' ? await animBox(l) : null; if (!m) continue; const b = [Math.min(a[0], m[0]), Math.min(a[1], m[1]), Math.max(a[2], m[2]), Math.max(a[3], m[3])].map((q, i) => i < 2 ? Math.floor(q) : Math.ceil(q)); if (b.some((q, i) => Math.abs(q - a[i]) > .5)) { a = b; up = true; } }
        if (!up) return; const n = [a[0] - pad, a[1] - pad, a[2] - a[0] + pad * 2, a[3] - a[1] + pad * 2], k = one.cv.width / v[2], c = mkCv(Math.max(1, Math.round(n[2] * k)), Math.max(1, Math.round(n[3] * k)));
        c.getContext('2d').drawImage(one.cv, (v[0] - n[0]) * k, (v[1] - n[1]) * k); one.vb = n; one.cv = c; one.wh = [c.width, c.height];
    }
    async function pieceBest(one) {                                            // 🧩 조각 하나 = 그림 · svg 중 가볍게 (그리던 판이 있을 때만)
        await pieceGrow(one).catch(e => console.warn('🎬 조각 칸', e));
        const img = await cvBest(one.cv); let b = null; try { b = await artSvg({ vb: one.vb, out: one.wh, seal: true }); } catch (e) { console.warn('✨ 조각 svg', e); }
        return pickBest(img, b, await fxSvg(one.vb, one.wh), gsSvg(one.vb, one.wh, true), await gmSvg(one.vb, one.wh, true));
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
        P.layers = P.layers.filter(l => l.type === 'paper'); P.cur = P.layers[0]; P.hist = []; P.redo = [];   // 담은 조각은 판에서 비워요 (↶ 로 되살리면 두 번 담겨요)
        P.dirty = true; renderAll(); paintLayers(); paintProps(); pcPaint();
        say(`🧩 ${P.pcs.length}번째 조각을 담았어요 · 새 조각을 그려요`, 2000);
        try { await saveDraft(true, true); } catch (e) {}
    }
    function alphaBox(c, th = 16) {                                                    // 그림이 있는 곳 [x0, y0, x1, y1] (없으면 null)
        if (!c) return null; const W = c.width, H = c.height, d = c.getContext('2d').getImageData(0, 0, W, H).data; let x0 = W, y0 = H, x1 = -1, y1 = -1;
        for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (d[(y * W + x) * 4 + 3] > th) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
        return x1 < 0 ? null : [x0, y0, Math.min(W, x1 + 2), Math.min(H, y1 + 2)];
    }
    async function animBox(L) {                                                // 🎬 움직이는 동안 닿는 곳 (svg 로 한 번 그려 10초를 0.25초마다 재요 · 1324 · 비눗방울이 칸 밖으로 나가지 않게)
        if (!window.SB || !window.CB) return null;
        const D = { defs: [], anim: false, heavy: false, part: false }, K = []; let s = ''; try { s = await layerSvg(L, D, K); } catch (e) { return null; } if (!D.anim || !s) return null;
        const W = P.W, H = P.H, host = document.createElement('div'); host.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none;z-index:-1';
        host.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="position:absolute;left:0;top:0">${K.length ? `<style>${K.join('')}</style>` : ''}<defs>${D.defs.join('')}</defs><g>${s}</g></svg>`;
        document.body.appendChild(host); let box = null;
        try {
            const sv = host.firstChild, SV = [...host.querySelectorAll('svg')]; SV.forEach(x => { try { x.pauseAnimations(); } catch (e) { } });   // 안에 든 svg 도 따로 시간을 가져요
            const A = sv.getAnimations ? sv.getAnimations({ subtree: true }) : []; A.forEach(a => { try { a.pause(); } catch (e) { } });
            const G = sv.querySelectorAll('path,circle,ellipse,rect,line,polyline,polygon,text,image'), o = sv.getBoundingClientRect(), kx = W / (o.width || W), ky = H / (o.height || H);
            for (let t = 0; t <= 10; t += .25) {
                SV.forEach(x => { try { x.setCurrentTime(t); } catch (e) { } }); A.forEach(a => { try { a.currentTime = t * 1000; } catch (e) { } });
                G.forEach(g => { if (g.closest('defs,clipPath,mask,pattern,marker,symbol')) return; const r = g.getBoundingClientRect(); if (!r.width && !r.height) return; const q = [(r.left - o.left) * kx, (r.top - o.top) * ky, (r.right - o.left) * kx, (r.bottom - o.top) * ky]; box = box ? [Math.min(box[0], q[0]), Math.min(box[1], q[1]), Math.max(box[2], q[2]), Math.max(box[3], q[3])] : q; });
            }
        } catch (e) { box = null; } finally { host.remove(); }
        if (!box) return null; const m = Math.max(4, (box[2] - box[0] + box[3] - box[1]) * (D.heavy ? .08 : .03));   // 흐림 · 일렁임 필터는 조금 더
        return [Math.max(0, box[0] - m), Math.max(0, box[1] - m), Math.min(W, box[2] + m), Math.min(H, box[3] + m)];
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
        const anim = window.SB && SB.bakeStill ? P.layers.filter(l => l.type === 'svg' && l.vis && SB.hasAnim(l)) : [], keep = anim.map(l => l.cache);   // 🎬 첫 장면이 비어도 자리는 찾게 (움직임을 뺀 모습으로 · 1324)
        for (const l of anim) { try { l.cache = await SB.bakeStill(l, P.W, P.H); l.dirtyV = false; } catch (e) { } }
        const rects = [];                                                     // 🧩 CSS · SVG 레이어 = 그 레이어 그림 전체가 한 장 (글자 · 도장 조각이 나뉘지 않게) + 🎬 움직이는 동안 닿는 곳까지
        for (const l of P.layers) { if (!l.vis || envOn(l) || (l.type !== 'css' && l.type !== 'svg')) continue; let r = alphaBox(layerImg(l)); const m = await animBox(l); if (m) r = r ? [Math.min(r[0], m[0]), Math.min(r[1], m[1]), Math.max(r[2], m[2]), Math.max(r[3], m[3])] : m; if (r) rects.push(r); }
        const bare = []; for (const l of P.layers) if (l.vis && envOn(l)) { const m = await moRect(l); if (m) { rects.push(m); bare.push(m); } }   // 🪞 필터 = 반사 · 그림자까지 한 장 · 테두리 없이
        for (const l of P.layers) { if (!l.vis || l.type !== 'mo' || envOn(l)) continue; let r = alphaBox(l.cv); const m = await moRect(l); if (m) r = r ? [Math.min(r[0], m[0]), Math.min(r[1], m[1]), Math.max(r[2], m[2]), Math.max(r[3], m[3])] : m; if (r) rects.push(r); }   // 🎬 모션 레이어 = 한 장 (1823)
        let so; try { so = sealOut(rects, bare); } finally { anim.forEach((l, i) => { l.cache = keep[i]; }); }
        const L = await cvBestAll(so); if (!L.length) { if (window.showMsg) showMsg('시트에 그린 그림이 없어요.'); return false; }
        const W0 = P.W, H0 = P.H, bx = L.map(o => [o.b[0] * W0, o.b[1] * H0, o.b[2] * W0, o.b[3] * H0]);   // ✨ 다른 스티커와 안 겹치는 것만 svg 후보 (겹치면 그림 그대로)
        for (let i = 0; i < L.length; i++) { const a = bx[i]; if (bx.some((q, j) => j !== i && q[0] < a[0] + a[2] && a[0] < q[0] + q[2] && q[1] < a[1] + a[3] && a[1] < q[1] + q[3])) { (P.lastPick = P.lastPick || []).push({ fmt: 'img', why: 'overlap' }); continue; }
            let b = null; try { b = await artSvg({ vb: a, out: L[i].wh, seal: true }); } catch (e) { console.warn('✨ 씰 svg', e); } L[i].u = await pickBest(L[i].u, b, await fxSvg(a, L[i].wh), gsSvg(a, L[i].wh, true), await gmSvg(a, L[i].wh, true)); }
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
    const xa = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    function cropCv(c) {                                                       // 투명한 둘레 잘라내기 → { c, x, y } (빈 그림 = null)
        const W = c.width, H = c.height, d = c.getContext('2d').getImageData(0, 0, W, H).data; let x0 = W, y0 = H, x1 = -1, y1 = -1;
        for (let y = 0; y < H; y++) { const o = y * W * 4; for (let x = 0; x < W; x++) if (d[o + x * 4 + 3]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
        if (x1 < 0) return null; const o = mkCv(x1 - x0 + 1, y1 - y0 + 1); o.getContext('2d').drawImage(c, -x0, -y0); return { c: o, x: x0, y: y0 };
    }
    async function cvImg(c) { const r = cropCv(c); if (!r) return ''; return `<image x="${r.x}" y="${r.y}" width="${r.c.width}" height="${r.c.height}" href="${await cvBest(r.c)}"/>`; }
    /* ---- ✒️ 곡선 모양 → svg ---- */
    function vecSvg(L, D) {
        let k = 0; const gid = () => 'v' + L.id + '_' + (k++);
        const paintOf = (s, inv) => { if (!s.fill) return 'none'; if (!s.grad) return s.fill;
            if (s.grad.k) { const G = s.grad, id = gid(), tf = inv ? ` gradientTransform="${inv}"` : '', c2 = G.c2 || '#ffffff', mid = G.mid == null ? .5 : G.mid, stops = `<stop offset="0" stop-color="${s.fill}"/><stop offset="${n1(mid)}" stop-color="${grMix(s.fill, c2, .5)}"/><stop offset="1" stop-color="${c2}"/>`;   // 🌈 모양 그라데이션 (선형 · 원형 · 자유 점)
                if (G.k === 'lin') D.push(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse"${tf} x1="${n1(G.x0)}" y1="${n1(G.y0)}" x2="${n1(G.x1)}" y2="${n1(G.y1)}">${stops}</linearGradient>`);
                else if (G.k === 'rad') D.push(`<radialGradient id="${id}" gradientUnits="userSpaceOnUse"${tf} cx="${n1(G.cx)}" cy="${n1(G.cy)}" r="${n1(Math.max(G.r, G.fr + 1))}" fx="${n1(G.fx)}" fy="${n1(G.fy)}" fr="${n1(G.fr)}">${stops}</radialGradient>`);
                else { const [bx0, by0, bx1, by1] = G.box; D.push(`<pattern id="${id}" patternUnits="userSpaceOnUse"${inv ? ` patternTransform="${inv}"` : ''} x="${n1(bx0)}" y="${n1(by0)}" width="${n1(bx1 - bx0)}" height="${n1(by1 - by0)}"><image href="${grTex(G, s.fill).toDataURL()}" width="${n1(bx1 - bx0)}" height="${n1(by1 - by0)}" preserveAspectRatio="none"/></pattern>`); }
                return `url(#${id})`; }
            const b = bbox(s), cx = b.x + b.w / 2, cy = b.y + b.h / 2, a = (s.grad.ang == null ? 90 : s.grad.ang) * Math.PI / 180, R = (Math.abs(b.w * Math.cos(a)) + Math.abs(b.h * Math.sin(a))) / 2, id = gid();
            D.push(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse"${inv ? ` gradientTransform="${inv}"` : ''} x1="${n1(cx - Math.cos(a) * R)}" y1="${n1(cy - Math.sin(a) * R)}" x2="${n1(cx + Math.cos(a) * R)}" y2="${n1(cy + Math.sin(a) * R)}"><stop offset="0" stop-color="${s.fill}"/><stop offset="1" stop-color="${s.grad.c2 || '#ffffff'}"/></linearGradient>`); return `url(#${id})`; };
        const geo = (s, at) => {                                               // 모양 하나 (칠 · 선은 at)
            if (s.k === 'text') return `<text x="${n1(s.x)}" y="${n1(s.y)}" font-size="${n1(s.fs)}" font-family="Jua,'Gowun Dodum',sans-serif" dominant-baseline="text-before-edge"${s.rot ? ` transform="rotate(${n1(s.rot)} ${n1(s.x)} ${n1(s.y)})"` : ''} ${at}>${xa(s.text)}</text>`;
            if (s.k === 'path') { const a = s.pts; if (!a.length) return ''; const P2 = q => `${n1(q.x)} ${n1(q.y)}`, seg = (u, v) => `C${P2(u.ho || u)} ${P2(v.hi || v)} ${P2(v)}`;
                let d = 'M' + P2(a[0]); for (let i = 1; i < a.length; i++) d += seg(a[i - 1], a[i]); if (s.closed && a.length > 1) d += seg(a[a.length - 1], a[0]) + 'Z'; return `<path d="${d}" ${at}/>`; }
            const w = s.w, h = s.h, cx = s.x + w / 2, cy = s.y + h / 2, tf = `transform="translate(${n1(cx)} ${n1(cy)})${s.rot ? ` rotate(${n1(s.rot)})` : ''}"`, aw = Math.abs(w), ah = Math.abs(h);
            if (s.k === 'rect') { const r = Math.min(s.r || 0, aw / 2, ah / 2); return `<rect x="${n1(-aw / 2)}" y="${n1(-ah / 2)}" width="${n1(aw)}" height="${n1(ah)}"${r ? ` rx="${n1(r)}"` : ''} ${tf} ${at}/>`; }
            if (s.k === 'ellipse') return `<ellipse rx="${n1(aw / 2)}" ry="${n1(ah / 2)}" ${tf} ${at}/>`;
            let d = '';
            if (s.k === 'heart') { const W2 = w / 2, H2 = h / 2; d = `M0 ${n1(H2)}C${n1(-W2 * 1.3)} ${n1(-H2 * .05)} ${n1(-W2 * .9)} ${n1(-H2 * 1.15)} 0 ${n1(-H2 * .45)}C${n1(W2 * .9)} ${n1(-H2 * 1.15)} ${n1(W2 * 1.3)} ${n1(-H2 * .05)} 0 ${n1(H2)}Z`; }
            else { const n = s.k === 'star' ? 10 : Math.max(3, s.n || 6), A = []; for (let i = 0; i < n; i++) { const rr = s.k === 'star' && i % 2 ? .45 : 1, an = -Math.PI / 2 + i * (s.k === 'star' ? Math.PI / 5 : 2 * Math.PI / n); A.push(`${n1(Math.cos(an) * w / 2 * rr)} ${n1(Math.sin(an) * h / 2 * rr)}`); } d = 'M' + A.join('L') + 'Z'; }
            return `<path d="${d}" ${tf} ${at}/>`;
        };
        const sil = (s, fp) => {                                               // 실루엣 (합치기 · 빼기 · 겹친 곳)
            if (s.k === 'group') { if (s.bop === 'none' || s.bop === 'union') return s.items.map(it => sil(it, fp)).join('');
                if (s.bop === 'sub') { const id = gid(); D.push(`<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="${P.W}" height="${P.H}"><rect width="${P.W}" height="${P.H}" fill="#fff"/>${s.items.slice(1).map(it => sil(it, '#000')).join('')}</mask>`); return `<g mask="url(#${id})">${sil(s.items[0], fp)}</g>`; }
                let g = sil(s.items[0], fp); s.items.slice(1).forEach(it => { const id = gid(); D.push(`<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="${P.W}" height="${P.H}">${sil(it, '#fff')}</mask>`); g = `<g mask="url(#${id})">${g}</g>`; }); return g; }
            if (s.k === 'path' && !s.closed) return geo(s, `fill="none" stroke="${fp}" stroke-width="${n1(s.sw || 4)}" stroke-linecap="round"`);
            return geo(s, `fill="${fp}"`);
        };
        const one = s => {
            const op = s.op == null || s.op >= 1 ? '' : ` opacity="${n1(s.op * 100) / 100}"`;
            if (s.k === 'group') { if (s.bop === 'none') return `<g${op}>${s.items.map(one).join('')}</g>`;
                const id = gid(); D.push(`<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="${P.W}" height="${P.H}">${sil(s, '#fff')}</mask>`);   // 합친 모양 = 가리개 · 칠은 종이 전체에 (그라데이션도 그대로)
                return `<rect width="${P.W}" height="${P.H}" fill="${paintOf(s.fill ? s : Object.assign({}, s, { fill: P.color }))}" mask="url(#${id})"${op}/>`; }
            const inv = s.k === 'path' ? '' : s.k === 'text' ? (s.rot ? `rotate(${n1(-s.rot)} ${n1(s.x)} ${n1(s.y)})` : '') : `rotate(${n1(-(s.rot || 0))}) translate(${n1(-(s.x + s.w / 2))} ${n1(-(s.y + s.h / 2))})`;   // 그라데이션은 종이 기준 (모양이 돌아도)
            const st = s.stroke && s.sw > 0, at = [`fill="${paintOf(s, inv)}"`];
            if (st) at.push(`stroke="${s.stroke}" stroke-width="${n1(s.k === 'text' ? s.sw / 2 : s.sw)}"` + (s.k === 'text' ? '' : ` stroke-linecap="${s.cap || 'round'}" stroke-linejoin="${s.cap === 'round' ? 'round' : 'miter'}"`) + (s.dash && s.k !== 'text' ? ` stroke-dasharray="${n1(s.sw * 2)} ${n1(s.sw * 1.6)}"` : ''));
            let o = geo(s, at.join(' ') + op);
            if (s.arrow && s.k === 'path' && s.pts.length > 1 && s.stroke) { const a = s.pts[s.pts.length - 1], b = a.hi || s.pts[s.pts.length - 2], an = Math.atan2(a.y - b.y, a.x - b.x), Ln = Math.max(12, (s.sw || 4) * 3.2);
                o += `<path d="M${n1(a.x + Math.cos(an) * Ln * .3)} ${n1(a.y + Math.sin(an) * Ln * .3)}L${n1(a.x - Math.cos(an - .45) * Ln)} ${n1(a.y - Math.sin(an - .45) * Ln)}L${n1(a.x - Math.cos(an + .45) * Ln)} ${n1(a.y - Math.sin(an + .45) * Ln)}Z" fill="${s.stroke}"${op}/>`; }
            return o;
        };
        const txt = []; const walk = s => { if (s.k === 'text') txt.push(s.text); if (s.items) s.items.forEach(walk); }; L.shapes.forEach(walk);
        let bg = ''; if (L.paints && L.paints.length && window.PaintRender && window.Trace1) bg = PaintRender.fillPaths(trDoc(L), Math.round(P.W), Math.round(P.H), 1);   // 🎨 페인트 칸 = 곡선 면 (선 밑 · 가장자리는 선이 덮어요 · 도련 11-30 '칠까지 곡선') · 엔진은 부르는 쪽이 먼저 불러요 (trNeed)
        return { s: bg + L.shapes.filter(q => !(q.k === 'path' && q.h)).map(one).join(''), text: txt.join('') };   // 안 보이는 경계선 (트레이싱 h: 1) 만 빼요 · 네모 · 동그라미 · 하트 · 별의 h = 높이 (도련 12-01 : 저장하면 빠졌어요)
    }
    /* ---- 🧩 css 블록 상자 → svg ---- */
    const CSS_SIMPLE = ['background-color', 'linear-gradient', 'border-radius', 'border', 'opacity', 'shadow', 'animation', 'transform-origin'];
    function cssAnim(L, D, K) {                                                // 🎬 움직임 (돌기 · 크기 · 옮기기 · 진하기만 · 나머지는 첫 장면 그대로)
        const A = CB.expand(L.blocks).filter(c => c.t === 'animation'); let part = false; if (!A.length) return '';
        A.forEach(c => { const at = {}; (c.v.kf || []).forEach(k => { const Dk = CB.KP[k.p]; if (!Dk) return; if (Dk[2] !== 'transform' && Dk[2] !== 'opacity') { part = true; return; } const o = at[k.at] = at[k.at] || {}; o[Dk[2]] = Dk[2] === 'transform' ? ((o.transform ? o.transform + ' ' : '') + Dk[1](k.v)) : Dk[1](k.v); });
            K.push(`@keyframes cbk${c.id}{` + Object.keys(at).sort((a, b) => a - b).map(p => `${p}%{${Object.entries(at[p]).map(([k, v]) => `${k}:${v}`).join(';')}}`).join('') + '}'); });
        if (part) D.part = true;
        return A.map(c => CB.FN.animation.css(c.v, c)).join(',');
    }
    async function cssSvg(L, D, K) {
        const W = P.W, H = P.H, bx = L.box || { x: .15, y: .15, w: .7, h: .7 }, a = bx.x * W, b = bx.y * H, w = Math.max(2, Math.round(bx.w * W)), h = Math.max(2, Math.round(bx.h * H));
        const cards = CB.expand(L.blocks), first = t => cards.find(c => c.t === t), to = first('transform-origin'), ox = to ? to.v.x / 100 : .5, oy = to ? to.v.y / 100 : .5;
        const KA = (L.kids || []).length && CB.bakeWith ? CB.usedCls(L).filter(nm => CB.hasAnim(CB.partsOf(L, { name: nm }))) : [];   // 🌳 안에 든 상자의 움직임 (도련 11-19 · 1324 : 막대사탕 사탕만 돌기) = 그 상자만 따로 굽고 svg 로 움직여요
        const simple = !String(L.text || '').trim() && !(L.kids || []).length && !CB.expand(L.pfl).length && !CB.expand(L.pfn).length && !CB.expand(L.pb).length && !CB.expand(L.pa).length && cards.every(c => CSS_SIMPLE.includes(c.t))
            && cards.filter(c => c.t === 'linear-gradient').every(c => !c.L || (c.L.sz === 'auto' && c.L.rep === 'repeat' && !+c.L.x && !+c.L.y)) && cards.filter(c => c.t === 'shadow').length <= 1 && !(first('shadow') && (first('shadow').v.inset || first('shadow').v.s.n))
            && (!first('border') || ['solid', 'dashed', 'dotted'].includes(first('border').v.s)) && (!first('border-radius') || first('border-radius').v.r.u === 'px' || first('border-radius').v.r.u === '%');
        const anim = cssAnim(L, D, K);   // ⚠ CSS 그대로 svg 안에 (foreignObject) 는 아이패드 사파리에서 그림이 안 보이고 씰 테두리도 안 붙어서 안 써요 (도련 11-30 시험)
        let inner, gx, gy;
        if (simple) {                                                           // ▣ svg 네모로 그대로
            const R = first('border-radius'), rx = R ? (R.v.r.u === '%' ? w * R.v.r.n / 100 : R.v.r.n) : 0, ry = R ? (R.v.r.u === '%' ? h * R.v.r.n / 100 : R.v.r.n) : 0, rr = `${rx ? ` rx="${n1(Math.min(rx, w / 2))}"` : ''}${ry ? ` ry="${n1(Math.min(ry, h / 2))}"` : ''}`;
            const box = f => `<rect x="${n1(a)}" y="${n1(b)}" width="${w}" height="${h}"${rr} fill="${f}"/>`; let s = '';
            const bg = first('background-color'); if (bg) s += box(CB.SIMPLE['background-color'].css(bg.v));
            cards.filter(c => c.t === 'linear-gradient').reverse().forEach(c => { const an = c.v.ang * Math.PI / 180, Ln = Math.abs(w * Math.sin(an)) + Math.abs(h * Math.cos(an)), cx = a + w / 2, cy = b + h / 2, dx = Math.sin(an) * Ln / 2, dy = -Math.cos(an) * Ln / 2, id = 'cg' + c.id;
                const st = c.v.stops, pos = p => st.u === 'px' ? p / Ln : p / 100; D.defs.push(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${n1(cx - dx)}" y1="${n1(cy - dy)}" x2="${n1(cx + dx)}" y2="${n1(cy + dy)}">${st.s.map(x => `<stop offset="${Math.max(0, Math.min(1, pos(x.p))).toFixed(3)}" stop-color="${x.c.c}"${x.c.a != null && x.c.a < 100 ? ` stop-opacity="${x.c.a / 100}"` : ''}/>`).join('')}</linearGradient>`); s += box(`url(#${id})`); });
            const bd = first('border'); if (bd && bd.v.w.n > 0) { const bw = bd.v.w.n, ds = bd.v.s === 'dashed' ? ` stroke-dasharray="${n1(bw * 3)} ${n1(bw * 2)}"` : bd.v.s === 'dotted' ? ` stroke-dasharray="0 ${n1(bw * 2)}" stroke-linecap="round"` : '', c = bd.v.c;
                s += `<rect x="${n1(a + bw / 2)}" y="${n1(b + bw / 2)}" width="${n1(w - bw)}" height="${n1(h - bw)}"${rx ? ` rx="${n1(Math.max(0, Math.min(rx, w / 2) - bw / 2))}"` : ''}${ry ? ` ry="${n1(Math.max(0, Math.min(ry, h / 2) - bw / 2))}"` : ''} fill="none" stroke="${c.c}"${c.a != null && c.a < 100 ? ` stroke-opacity="${c.a / 100}"` : ''} stroke-width="${bw}"${ds}/>`; }
            const sh = first('shadow'); if (sh) { const id = 'cs' + sh.id, v = sh.v; D.defs.push(`<filter id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feDropShadow dx="${v.x.n}" dy="${v.y.n}" stdDeviation="${n1(v.b.n / 2)}" flood-color="${v.c.c}" flood-opacity="${(v.c.a == null ? 100 : v.c.a) / 100}"/></filter>`); s = `<g filter="url(#${id})">${s}</g>`; }
            const op = first('opacity'); if (op && op.v.v < 1) s = `<g opacity="${op.v.v}">${s}</g>`;
            inner = s; gx = w * ox; gy = h * oy;
        } else {                                                                // 🔥 그림으로 굽고 (2배 · 사파리 = zoom) → 움직임만 svg 쪽
            const sel = nm => `.cbx .c-${CB.cname(nm)}`;
            const r = KA.length ? await CB.bakeWith(L, w, h, KA.map(nm => `${sel(nm)}{visibility:hidden}`).join('')) : L._cbr; if (!r) return '';   // 움직이는 안쪽 상자는 빼고 구워요
            const cr = cropCv(r.c); if (!cr) return ''; const ix = a - r.M + cr.x, iy = b - r.M + cr.y;
            inner = `<image x="${n1(ix)}" y="${n1(iy)}" width="${cr.c.width}" height="${cr.c.height}" href="${await cvBest(cr.c)}"/>`; gx = a + w * ox - ix; gy = b + h * oy - iy;
            for (const nm of KA) {                                              // 🌳 그 상자만 (나머지는 안 보이게) 굽고 · 그 상자의 움직임을 svg 로
                const q = await CB.bakeWith(L, w, h, `.cbx,.cbx::before,.cbx::after{visibility:hidden}${sel(nm)}{visibility:visible}`); if (!q) continue;
                const qc = cropCv(q.c); if (!qc) continue; const qx = a - q.M + qc.x, qy = b - q.M + qc.y, Pn = CB.partsOf(L, { name: nm }), an = cssAnim(Pn, D, K), qt = CB.expand(Pn.blocks).find(c => c.t === 'transform-origin');
                const img = `<image x="${n1(qx)}" y="${n1(qy)}" width="${qc.c.width}" height="${qc.c.height}" href="${await cvBest(qc.c)}"/>`;
                inner += an ? `<g style="transform-box:fill-box;transform-origin:${n1(qc.c.width * (qt ? qt.v.x / 100 : .5))}px ${n1(qc.c.height * (qt ? qt.v.y / 100 : .5))}px;animation:${an}">${img}</g>` : img;
                if (an) D.anim = true;
            }
        }
        if (anim) { D.anim = true; return `<g style="transform-box:fill-box;transform-origin:${n1(gx)}px ${n1(gy)}px;animation:${anim}">${inner}</g>`; }
        return inner;
    }
    /* ---- 레이어 하나 → svg ---- */
    const moN = L => { try { const o = L.mo ? JSON.parse(L.mo) : null; return o && o.layers ? o.layers.length : 0; } catch (e) { return 0; } };   // 🎬 모션 레이어 안 층 수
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
        const E = envOn(L), mo = L.type === 'mo'; if (mo ? !moN(L) || !L.mb : !E) return null; let A = null; if (mo) { moFit(L); A = await moEngine(); if (!A || !A.render) return null; }
        const dur = mo ? Math.max(.1, +A.info(L.mo).dur || 1) : envSec(L), mv = E && EnvFx.anim(L.env), M = Math.max(P.W, P.H), k = 512 / M, key = (mo ? L.mo : 'img' + cvSig(layerImg(L))) + '|' + P.W + 'x' + P.H + (E ? JSON.stringify(L.env) : ''); let n = mo ? Math.max(1, Math.round(dur * ANIM_FPS)) : mv ? envSec(L) * ANIM_FPS : 1;
        if (L._bk && L._bk.key === key) return L._bk;
        const draw = E ? envFrames(L, k) : (t, z, ws, cx, cy) => A.render(L.mo, dur * t, z, ws, cx, cy);   // t = 0 ~ 1
        if (mo && !mv && n > 1) { const s0 = cvSig(A.render(L.mo, 0, 96, 512)); let same = true; for (let i = 1; i < n && same; i++) same = cvSig(A.render(L.mo, dur * i / n, 96, 512)) === s0; if (same) n = 1; }   // 안 움직이는 모션 = 한 장만
        const lo = 192; let wb = null;                                          // 1) 작게 그려서 닿는 곳 찾기 (모션 세상 512 = 종이 긴 쪽)
        for (let i = 0; i < n; i++) { const b = alphaBox(draw(i / n, lo, 512, 256, 256), E ? 2 : 16); if (b) wb = wb ? [Math.min(wb[0], b[0]), Math.min(wb[1], b[1]), Math.max(wb[2], b[2]), Math.max(wb[3], b[3])] : b; }
        if (!wb) return null; if (E) { const hw = P.W * k * lo / 1024, hh = P.H * k * lo / 1024; wb = [Math.max(wb[0], lo / 2 - hw), Math.max(wb[1], lo / 2 - hh), Math.min(wb[2], lo / 2 + hw), Math.min(wb[3], lo / 2 + hh)]; if (wb[2] <= wb[0] || wb[3] <= wb[1]) return null; }   // 🪞 종이 밖으로 번진 것은 빼요
        const q = 512 / lo, cx = (wb[0] + wb[2]) / 2 * q, cy = (wb[1] + wb[3]) / 2 * q, ws = Math.min(1024, Math.max(wb[2] - wb[0], wb[3] - wb[1]) * q + 20), cs = ws / k;   // + 20 = 작게 잰 만큼 (한 칸 2.7 × 두 칸씩) 넉넉히 (예전 8 = 끝이 잘리고 옆 칸이 비쳤어요 · 12-21)   // 칸 = 닿는 곳을 감싼 정사각 (모션 세상 ws 칸 · 종이 cs px)
        const fs0 = Math.max(48, Math.min(Math.round(cs), n === 1 ? 1000 : 320, Math.floor(Math.sqrt(STRIP_PX / n)))), fs1 = Math.floor(16000 / n), fs = fs1 >= fs0 * .75 ? Math.max(Math.min(48, fs0), Math.min(fs0, fs1)) : fs0, G = stripGrid(n, fs, fs), st = mkCv(fs * G.cols, fs * G.rows), sx = st.getContext('2d'); let box = null;
        for (let i = 0; i < n; i++) { const c = draw(i / n, fs, ws, cx, cy); sx.drawImage(c, (i % G.cols) * fs, Math.floor(i / G.cols) * fs); const b = alphaBox(c, E ? 2 : 16); if (b) box = box ? [Math.min(box[0], b[0]), Math.min(box[1], b[1]), Math.max(box[2], b[2]), Math.max(box[3], b[3])] : b; }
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
    async function moRect(L) { const B = await moBake(L); if (!B) return null; const [x, y, s2] = B.rect, k = s2 / B.fs, m = 2; return [x + (B.box[0] - m) * k, y + (B.box[1] - m) * k, x + (B.box[2] + m) * k, y + (B.box[3] + m) * k]; }   // 🏷️ 씰 = 움직이는 동안 닿는 곳까지 한 장
    async function layerSvg(L, D, K) {
        if (!envOn(L) && L.type === 'vec' && !L.gsh) { if (L.paints && L.paints.length) await trNeed().catch(() => {}); const r = vecSvg(L, D.defs); if (r.text && window.CB) K.push(await CB.faceCss('Jua', r.text)); return r.s; }
        if (!envOn(L) && L.type === 'svg') { const s = SB.build(L, P.W, P.H, await SB.fontsOf(L)); if (SB.hasAnim(L)) D.anim = true; if (/<fe(Turbulence|DisplacementMap|DiffuseLighting|SpecularLighting|ConvolveMatrix)/.test(s)) D.heavy = true; return s.replace(/^<svg /, '<svg x="0" y="0" '); }
        if (!envOn(L) && L.type === 'css') { const o = await cssSvg(L, D, K), bx = L.box || {}; return o && bx.r ? `<g transform="rotate(${bx.r} ${n1((bx.x + bx.w / 2) * P.W)} ${n1((bx.y + bx.h / 2) * P.H)})">${o}</g>` : o; }   // 🕹 돌린 상자 (도련 12-20)
        if (L.type === 'mo' || envOn(L)) {                                       // 🎬 모션 레이어 = 장면들을 한 줄 그림으로 · 상자 안에서 한 칸씩 넘겨요 (1823)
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
    /* 🪶 단순한 모션 = SVG 글로 (도련 12-21 용량) : js/motion.js moApp.svg 가 되는 것만 · 세 장면을 장면 띠 모습과 견줘서 다르면 안 써요 → { art, edge } (종이 자리로 옮긴 글) · 안 되면 null */
    async function moVec(L, E, D, K, merge) {
        moFit(L); const A = await moEngine(); if (!A || !A.svg) return null; const k = 512 / Math.max(P.W, P.H), r = E ? E.r * k : 0, id = 'w' + L.id + Math.random().toString(36).slice(2, 5) + '_', B = L._bk, pics = [], SO = { r, merge, c: E && E.c, id, cache: new Map(), max: E ? MO_ONE : 1000, q: E || !B ? 3 : B.fs / (B.rect[2] * k), pic: c => `mo-pic:${pics.push(c) - 1}:`, edge: (c, n, rr, kk) => edgeOf(c, 0, 0, n, n, rr, E.c, false, kk) }, V = A.svg(L.mo, SO); if (!V || V.n < 2) return null;
        const T = merge && r ? Object.assign({}, SO, { r: 0, merge: false, cache: new Map() }) : SO;   // 한 장으로 합친 것 = 커질 때 테두리 두께가 달라요 → 테두리 없이 그림만 견줘요
        const nr = pics.length; if (T !== SO) A.svg(L.mo, T); const pu = await Promise.all(pics.map((c, i) => i < nr ? cvMo(c) : c.toDataURL())), fill = t => t.replace(/mo-pic:(\d+):/g, (m, i) => pu[i]);   // 🖼 그림 한 장
        const Q = 300, pic = async (n, s) => { const c = mkCv(Q, Q), x = c.getContext('2d'); x.fillStyle = '#7f9fbf'; x.fillRect(0, 0, Q, Q); for (const q of s) if (q) x.drawImage(q, 0, 0, Q, Q); return x.getImageData(0, 0, Q, Q).data; };
        for (const n of [0, Math.floor(V.n * .4), Math.floor(V.n * .75)]) {
            const s = A.svg(L.mo, Object.assign({}, T, { still: n })), im = await tmoP(new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('mo svg')); i.src = svgData(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512"><style>${s.css}</style><defs>${s.defs}</defs>${fill(s.edge)}${fill(s.art)}</svg>`); }), 6000);
            const f = A.render(L.mo, n / ANIM_FPS, 512), a = await pic(n, [im]), b = await pic(n, [T.r ? edgeOf(f, 0, 0, 512, 512, r, E.c, false, 1) : null, f]); let bad = 0, ink = 1; const m = new Uint8Array(Q * Q);
            for (let i = 0; i < a.length; i += 4) { const d = Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]); if (Math.abs(b[i] - 127) + Math.abs(b[i + 1] - 159) + Math.abs(b[i + 2] - 191) > 12) ink++; if (d > 150) m[i >> 2] = 1; }
            for (let y = 1; y < Q - 1; y++) for (let x = 1; x < Q - 1; x++) { const j = y * Q + x; if (m[j] && m[j - 1] && m[j + 1] && m[j - Q] && m[j + Q] && m[j - Q - 1] && m[j - Q + 1] && m[j + Q - 1] && m[j + Q + 1]) bad += 9; }   // 가장자리 1 ~ 2점 선 (다듬기 차이) 은 빼고 덩어리로 다른 곳만
            if (bad / ink > .02 && bad > 40) { console.warn('🪶 모션 svg = 모습이 달라서 장면 띠로', n, bad, ink); return null; }
        }
        const g = s => s && `<g transform="translate(${P.W / 2} ${P.H / 2}) scale(${+(1 / k).toFixed(5)}) translate(-256 -256)">${s}</g>`; K.push(V.css); if (V.defs) D.defs.push(V.defs); return { art: g(fill(V.art)), edge: g(fill(V.edge)) };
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
    /* 🪶 모션이 단순하면 SVG 로 만든 것과 장면 띠로 만든 것 가운데 작은 것 (아주 작으면 띠는 안 구워요 = 완료가 빨라요) */
    async function artSvg(o) {
        const v = await artSvg1(o, true); if (!v || !v.vec || v.svg.length < 25000) return v;
        const b = await artSvg1(o, false).catch(() => null); return b && b.svg.length < v.svg.length ? b : v;
    }
    async function artSvg1(o, vec) {                                                 // o = { paper, vb: [x, y, w, h], out: [w, h], seal } → { svg, anim, heavy, part } · 못 하면 null
        if (!window.SB || !window.CB) return null;
        const D = { defs: [], anim: false, heavy: false, part: false, moT: [] }, K = [], parts = [], MOV = [], LIVE = []; let paper = '';
        let bare = false; for (const l of P.layers) if (l.vis && envOn(l)) { const q = await moRect(l), v = o.vb; if (q && q[0] < v[0] + v[2] && q[1] < v[1] + v[3] && q[2] > v[0] && q[3] > v[1]) bare = true; } if (bare) o = Object.assign({}, o, { seal: false });   // 🪞 필터를 입힌 스티커 = 하얀 테두리 없이 (도련 12-22)
        const ENVP = new Set(), EDGE = bare ? null : o.seal ? { r: SEAL_R, c: '#fff', sh: false } : P.cut && P.cut.on ? { r: +P.cut.w || 0, c: P.cut.c || '#ffffff', sh: !!P.cut.sh } : null, MOL = P.layers.filter(l => l.vis && l.type === 'mo' && l.mb && moN(l)); let VEC = null;
        if (vec && !bare && MOL.length && !(EDGE && EDGE.sh)) {                          // 🪶 모션 레이어가 모두 단순할 때만 (하나라도 띠면 = 모두 띠 · 층 순서 그대로)
            const vb = o.vb, near = []; for (const l of MOL) { const q = await moRect(l); if (q && q[0] < vb[0] + vb[2] && q[1] < vb[1] + vb[3] && q[2] > vb[0] && q[3] > vb[1]) near.push(l); }
            const has = l => { if (l.type === 'css' || l.type === 'svg') return true; const c = layerImg(l); if (!c) return false; const t = mkCv(96, 96), x = t.getContext('2d'); x.drawImage(c, vb[0] * c.width / P.W, vb[1] * c.height / P.H, vb[2] * c.width / P.W, vb[3] * c.height / P.H, 0, 0, 96, 96); return !!alphaBox(t); };
            const one = near.length === 1 && !P.layers.some(l => l.vis && l.type !== 'paper' && l.type !== 'mo' && has(l));   // 🏷️ 이 스티커에 그림이 이것 하나뿐 = 테두리까지 한 장
            VEC = new Map(); for (const l of MOL) { const q = await moRect(l), v = o.vb; if (!q || q[0] >= v[0] + v[2] || q[1] >= v[1] + v[3] || q[2] <= v[0] || q[3] <= v[1]) { VEC.set(l, null); continue; } const m = await moVec(l, EDGE, D, K, one).catch(e => { console.warn('🪶', e); return null; }); if (!m) { VEC = null; D.defs.length = 0; K.length = 0; break; } VEC.set(l, m); }
            if (VEC && ![...VEC.values()].some(Boolean)) VEC = null;
        }
        for (const L of P.layers) {
            if (!L.vis) continue;
            if (L.type === 'paper') { if (o.paper) { let im = layerImg(L); if (L.op < 1) { const t = mkCv(P.W, P.H), tx = t.getContext('2d'); tx.globalAlpha = L.op; tx.drawImage(im, 0, 0); im = t; } paper += await cvImg(im); } continue; }   // 🧵 종이 투명도 그대로 (도련 11-20)
            if (L.clip) return null;                                            // 📎 클리핑 = 그림으로
            if (VEC && L.type === 'mo') { const V = VEC.get(L); if (!V) continue; const op = L.op < 1 ? ` opacity="${n1(L.op * 100) / 100}"` : '', bl = L.blend && L.blend !== 'source-over' ? ` style="mix-blend-mode:${L.blend}"` : ''; parts.push(op || bl ? `<g${op}${bl}>${V.art}</g>` : V.art); D.anim = true; (D.moE = D.moE || {})[parts.length - 1] = V.edge; LIVE.push(parts.length - 1); continue; }
            if (L.type === 'mo' && L.mb) { const s2 = moSide(L), [x, y] = moXY(L), v = o.vb; if (x >= v[0] + v[2] || y >= v[1] + v[3] || x + s2 <= v[0] || y + s2 <= v[1]) continue; }   // 🎬 이 조각에 안 닿는 모션은 빼요 (씰 조각이 가볍게)
            if (envOn(L)) { const q = await moRect(L), v = o.vb; if (!q || q[0] >= v[0] + v[2] || q[1] >= v[1] + v[3] || q[2] <= v[0] || q[3] <= v[1]) continue; ENVP.add(parts.length); }
            const an0 = D.anim; D.anim = false; const s = await layerSvg(L, D, K); const anL = D.anim; D.anim = an0 || anL; if (!s) continue;
            const op = L.op < 1 ? ` opacity="${n1(L.op * 100) / 100}"` : '', bl = L.blend && L.blend !== 'source-over' ? ` style="mix-blend-mode:${L.blend}"` : '';
            parts.push(op || bl ? `<g${op}${bl}>${s}</g>` : s);
            if ((L.type === 'mo' || envOn(L)) && L._bk && L._bk.n > 1) MOV.push({ i: parts.length - 1, B: L._bk, id: 'mo' + L.id, op: L.op < 1 ? L.op : 1 });   // 🎬 움직이는 모션 (테두리와 같이 한 장으로 구워요)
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
        return { svg: D.anim ? animFps(svg) : svg, anim: D.anim, heavy: D.heavy, part: D.part, vec: !!VEC };
    }
    const tmoP = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('time')), ms))]);
    async function pickBest(img, built, fx, gs, gm) {                              // ⚡ 모양 레시피 (gs) · ⚡ 모션 레시피 (gm) 후보까지 → 가장 가볍게
        const r = await pickBest0(img, built, fx), rec = P.lastPick[P.lastPick.length - 1];
        if (gm && gm.length < r.length) { rec.fmt = 'gm'; rec.gm = gm.length; return gm; }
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
        if (P.tour) { say('🎓 예시 보기를 먼저 끝내요'); return; }
        commitFloat(); penEnd();
        if (!P.dirty && !(P.pcs && P.pcs.length) && !P.layers.some(l => l.type === 'photo' || (l.type === 'vec' && l.shapes.length) || (l.type === 'css' && cbAll(l).length) || (l.type === 'svg' && l.els.length) || (l.type === 'px' && !isBlank(l.cv)) || (l.type === 'mo' && moN(l) > 0))) { /* 💾 임시보관한 뒤(dirty 아님)에도 그린 게 있으면 넣어요 */ if (window.showMsg) showMsg('먼저 그림을 그리거나 📎 사진을 넣어 주세요.'); return; }
        if (window.dkTrialNoSave && dkTrialNoSave()) return;
        if (!window.ownTake) { if (window.comingSoon) comingSoon('🗄️ 서랍에 넣기'); return; }
        // ✅ 완료 · 취소는 만든 결과를 보여 준 뒤에 (donePreview · 도련 12-16)
        if (P.saving || !P.on) return;
        const b = $('ppGo'); P.saving = true; b.disabled = true; b.textContent = '👀 미리보기 만드는 중…';   // 도련 12-18 : 미리보기 전 = 저장 중 아니에요
        if (window.CB && P.layers.some(l => l.type === 'css' || l.type === 'svg')) { P.layers.forEach(l => { if (l.type === 'css' || l.type === 'svg') { layerImg(l); } }); await CB.settle(); if (window.SB) await SB.settle(); P.layers.forEach(l => { if (l.type === 'css' || l.type === 'svg') l.dirtyV = true; }); }   // 🧩 브라우저가 블록을 다 그릴 때까지
        for (const l of P.layers) if (l.type === 'mo' && l.mb) { try { const A = await moEngine(), s2 = moSide(l), [x, y] = moXY(l), c = A.render(l.mo, null, Math.min(1024, s2), moWs(l)), gx = l.cv.getContext('2d'); l._mf = c; gx.clearRect(0, 0, P.W, P.H); gx.drawImage(c, x, y, s2, s2); } catch (e) { } }   // 🎬 모션 레이어 한 장면 = 지금 상자 그대로 (1823)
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
            if (window.draftDrop) { try { await draftDrop(DRAFT_K[P.kind] || P.kind); } catch (e) { console.warn('📐 작업 중 파일 지우기', e); } }   // ✅ 완료 = 작업 중 파일은 이제 필요 없어요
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

    /* ================= 💾 임시보관 (도안/작업중-<종류>.json · 도련 11-14) ================= */
    const DRAFT_K = window.PP_DRAFT_K;   // 💾 임시보관 이름 = js/tablet.js (그림판을 읽기 전에도 써요 · 도련 12-05)
    const isBlank = c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < d.length; i += 4) if (d[i]) return false; return true; };
    function photoData(im) {                                                  // 📎 사진 = 종이 크기에 맞게 줄여서 (긴 쪽 1800px · JPEG)
        const k = Math.min(1, 1800 / Math.max(im.width, im.height)), c = mkCv(Math.round(im.width * k), Math.round(im.height * k));
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', .88);
    }
    function snapshot() {
        return { v: 1, kind: P.kind, sz: P.kind === 'seal' || P.kind === 'paper' ? P.sz : undefined, shm: P.kind === 'seal' ? sealPh() : undefined, pcs: P.kind === 'piece' ? P.pcs : undefined, W: P.W, H: P.H, spec: P.spec || null, two: P.kind === 'leaf' ? !!P.two : undefined, tkmm: P.kind === 'tk' || P.kind === 'tape' ? P.tkmm : undefined, glue: P.glue || '', at: Date.now(), cur: P.layers.indexOf(P.cur),
            set: { mode: P.mode, tool: P.tool, brush: P.brush, size: P.size, op: P.op, soft: P.soft, stab: P.stab, vsw: P.vsw, vround: P.vround, color: P.color, recent: P.recent, grid: P.grid, sym: P.sym, symN: P.symN || 0, shapeK: P.shapeK, shapeFill: P.shapeFill, cut: P.cut || null, stampK: P.stampK, qshape: P.qshape, qsK: P.qsK, flow: P.flow, polyN: P.polyN, radN: P.radN },
            layers: P.layers.map(L => {
                const o = { type: L.type, name: L.name, vis: L.vis, lock: L.lock, op: L.op, blend: L.blend, aLock: L.aLock, clip: !!L.clip };
                if (gmOn(L)) o.gm = L.gm.map(v => Math.round(v * 1e5) / 1e5); if (L.grp) o.grp = L.grp;   // 🔗 묶기
                if (L.type === 'paper') o.mk = L.mk;
                if (L.env) o.env = L.env;                                       // 🪞 필터 (js/envfx.js)
                if (L.type === 'fx') o.src = P.layers.findIndex(l => l.id === L.src);   // 🧱 필터 레이어 소스 = 레이어 차례 번호
                if (L.type === 'px') { o.png = isBlank(L.cv) ? '' : L.cv.toDataURL('image/png'); }
                if (L.type === 'vec') { o.shapes = L.shapes; if (L.shp) o.shp = 1; if (L.gsh) o.gsh = 1; if (L.pat) o.pat = 1; if (L.paints && L.paints.length) { o.paints = L.paints; o.loose = L.loose || []; } }   // 🎨 트레이싱 페인트 칸 · 뗀 점
                if (L.type === 'css') { o.blocks = L.blocks; o.pb = L.pb || []; o.pa = L.pa || []; o.pfl = L.pfl || []; o.pfn = L.pfn || []; o.kids = L.kids || []; o.cls = L.cls || {}; o.box = L.box; o.text = L.text || ''; }
                if (L.type === 'svg') o.els = L.els;                           // 🌀 svg 모양 · 블록 (그림도 블록 안에)   // 🧩 블록 (그림 깔기 그림 · 내 블록 속도 블록 안에)
                if (L.type === 'mo') { o.mo = L.mo || ''; o.mb = L.mb; }       // 🎬 모션 레이어 = 모션 전부 (그 안 층 · 시간) + 종이 위 상자 (1822)
                if (L.type === 'photo') Object.assign(o, { img: L.imgData || (L.imgData = photoData(L.img)), s: L.s, ox: L.ox, oy: L.oy, wash: L.wash, fit: L.fit || '' });
                return o;
            }) };
    }
    /* 📱 이 기기에만 (도련 11-14 · 다이어리 임시보관과 같게) : 💾 버튼 = 지금 저장하고 알려 줘요 · 그리는 동안 자동으로도 (auto = 그리던 것을 끊지 않아요) */
    const hm = t => new Date(t).toLocaleTimeString('ko-KR', { hour: 'numeric', minute: '2-digit' });
    function tmpShow() { const t = $('ppTmpT'); if (t) t.textContent = '📱 이 기기에 임시보관' + (P.savedAt ? ' · ' + hm(P.savedAt) : ' (자동으로도 저장돼요)'); }
    async function saveDraft(quietly, auto) {
        if (P.saving) return false;
        if (P.tour) { if (!auto) say('🎓 예시 보기 중에는 저장하지 않아요 · 끝내고 저장해요'); return false; }
        if (!auto) { commitFloat(); penEnd(); }
        if (window.dkTrialNoSave && dkTrialNoSave()) return false;
        if (!window.draftWrite) { if (window.comingSoon) comingSoon('💾 임시보관'); return false; }
        if (ppEmpty()) { P.dirty = false; if (window.draftDrop) { try { await draftDrop(DRAFT_K[P.kind] || P.kind); } catch (e) { console.warn('🫙 빈 도안 임시보관 지우기', e); } } return true; }   // 🫙 빈 도안 = 저장하지 않고 예전 임시보관도 지워요 (도련 12-18)
        const b = auto ? null : $('ppTmp'); P.saving = true; if (b) { b.disabled = true; b.textContent = '💾 저장 중…'; }
        const g = auto ? null : gaugeWait('💾 이 기기에 임시보관하고 있어요');   // ⏳ 누른 저장만 (자동 저장은 조용히 · js/util.js)
        try {
            P.dirty = false;                                                  // 저장하는 사이에 그린 것은 다음 자동 저장으로
            await draftWrite(DRAFT_K[P.kind] || P.kind, snapshot()); P.savedAt = Date.now(); tmpShow();
            if (!quietly) say(`📱 이 기기에 임시보관했어요 (${hm(P.savedAt)}) · 다른 기기에서는 보이지 않아요 · ${P.kind === 'tk' ? '떡메' : P.kind === 'tape' ? '테이프' : P.kind === 'seal' ? '씰' : P.kind === 'piece' ? '조각' : P.kind === 'paper' ? '모조지' : '속지'}마다 하나`, 3200);
            return true;
        }
        catch (e) { P.dirty = true; console.warn('💾 임시보관', e); if (!auto && window.showMsg) showMsg('⚠ 임시보관하지 못했어요.<br>' + (window.ownErrText ? ownErrText(e) : '잠시 뒤 다시 해 주세요.')); return false; }
        finally { P.saving = false; if (g) g.close(); if (b && b.isConnected) { b.disabled = false; b.textContent = '💾 임시보관'; } }
    }
    tsAuto({ dirty: () => P.on && !P.tour && P.dirty && !P.saving && !P.drag && !P.fl && !P.pen, save: () => saveDraft(true, true) });   // 📱 자동 임시보관 = 공통 (js/tempsave.js TS.ms · 앱을 내릴 때도 · 바뀐 게 있을 때만 · 이 기기에만 · 도련 11-15)
    function restoreDraft(d, keep) {                                          // keep = 📐 규격 바꾸기 (조용히 · 그린 것은 그대로)
        const loadImg = loadImgOk;   // 🖼 js/util.js (12-02)
        P.layers = []; P.cur = null;
        Object.assign(P, d.set || {});
        (d.layers || []).forEach(o => {
            const L = addLayer(o.type, o.name, { vis: o.vis !== false, lock: !!o.lock, op: o.op == null ? 1 : o.op, blend: o.blend || 'source-over', aLock: !!o.aLock, clip: !!o.clip, gm: o.gm || null, grp: o.grp || 0 }, P.layers.length);
            if (o.type === 'paper') { L.mk = o.mk || { bg: '#ffffff' }; paperPaint(L); }
            if (o.env && window.EnvFx && EnvFx.kind(o.env)) L.env = o.env;
            if (o.type === 'fx') L.srcI = o.src;
            if (o.type === 'vec') { L.shapes = o.shapes || []; if (o.shp) L.shp = 1; if (o.gsh) L.gsh = 1; if (o.pat) L.pat = 1; if (o.paints) { L.paints = o.paints; L.loose = o.loose || []; } L.dirtyV = true; }
            if (o.type === 'css') { L.blocks = (o.blocks || []).filter(CB.ok); L.pb = (o.pb || []).filter(CB.ok); L.pa = (o.pa || []).filter(CB.ok); L.box = o.box || { x: .15, y: .15, w: .7, h: .7 }; L.text = o.text || ''; L.pfl = (o.pfl || []).filter(CB.ok); L.pfn = (o.pfn || []).filter(CB.ok); L.kids = Array.isArray(o.kids) ? o.kids : [];
                L.cls = {}; Object.entries(o.cls || {}).forEach(([k, v]) => { L.cls[k] = {}; CB.PART.forEach(([q]) => { L.cls[k][q] = ((v || {})[q] || []).filter(CB.ok); }); }); L.dirtyV = true; }
            if (o.type === 'svg') { L.els = (o.els || []).filter(SB.okEl); L.dirtyV = true; }
            if (o.type === 'mo') { L.mo = o.mo || ''; L.mb = o.mb || moBoxDef(); moStill(L); }
            if (o.type === 'px' && o.png) loadImg(o.png).then(im => { if (im) { L.cv.getContext('2d').drawImage(im, 0, 0); renderAll(); thumbsSoon(); } });
            if (o.type === 'photo') { Object.assign(L, { fit: o.fit || '', s: o.s || 1, ox: o.ox || 0, oy: o.oy || 0, wash: o.wash || 0, imgData: o.img }); loadImg(o.img).then(im => { if (im) { L.img = im; photoPaint(L); renderAll(); thumbsSoon(); } }); }
        });
        const LS = P.layers.slice(); P.layers.forEach(l => { if (l.type === 'fx') { const S = LS[l.srcI]; l.src = S ? S.id : 0; delete l.srcI; } });   // 🧱 필터 레이어 소스 = 차례 번호 → 새 id
        if (!P.layers.some(l => l.type === 'paper')) { const pp = addLayer('paper', '종이', { lock: true, mk: paperMk('diary') }, 0); paperPaint(pp); }
        P.cur = P.layers[d.cur] || P.layers[P.layers.length - 1];
        uiPaintAll('이어서');   // 🛟 하나가 실패해도 나머지 칸은 그려요 (도련 12-20 '도안앱에 들어갔을 때 메뉴가 안 보여요')
        document.querySelectorAll('.pp-view [data-v]').forEach(b => b.classList.toggle('on', (b.dataset.v === 'grid' && P.grid) || (b.dataset.v === 'sym' && (P.sym || P.symN)) || (b.dataset.v === 'wrap' && P.wrap)));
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
        const t = document.querySelector('#ppBarX .pp-two'); if (t) t.innerHTML = P.two ? '<b>📖 양쪽 디자인</b><small>왼쪽 · 오른쪽 따로</small>' : '<b>📄 한 페이지 디자인</b><small>양쪽에 같이도</small>';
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
        document.querySelectorAll('.pp-view [data-v]').forEach(b => b.classList.toggle('on', (b.dataset.v === 'hand' && P.hand) || (b.dataset.v === 'grid' && P.grid) || (b.dataset.v === 'sym' && (P.sym || P.symN)) || (b.dataset.v === 'wrap' && P.wrap)));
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
    window.ppTourHook = {                                                     // 🎓 예시 보기 (js/padtour.js) : 지금 그림은 보관 · 빈 연습 종이 · 끝나면 가져가기 / 그냥 닫기
        get kind() { return P.kind; },                                                                        // 🎓 지금 종류 (js/padtour.js 전용 예시)
        get mode() { return P.mode; },                                                                        // 💠 모양 모드 = 모양 예시만 (js/padtour.js · 모션처럼 따로 · 12-20)
        get on() { return !!P.on; }, get busy() { return !!P.tour; },
        begin() { if (!P.on || P.tour) return false; commitFloat(); penEnd(); P.tour = { s0: snapshot(), dirty: P.dirty };
            const pp = P.layers.filter(l => l.type === 'paper'); P.layers = pp; P.cur = pp[0] || null; P.hist = []; P.redo = []; P.sel = null; P.many = []; P.pt = null; P.cbOpen = null; P.sbSel = null; P.sbOpen = null; P.cbPart = 'blocks'; P.cbNode = 'root'; P.cbBox = false; P.cbCode = false; P.sbCode = false;
            P.mode = ''; setMode('px'); renderAll(); paintLayers(); paintProps(); return true; },   // ✏️ 늘 새 그림 레이어부터 (이미 그림 모드였으면 종이에 그려졌어요 · 1444)
        end() { const T = P.tour; if (!T) return; commitFloat(); penEnd(); P.tour = null;   // 🎓 예시 보기 결과는 버리고 원래 그림으로 (가져가기 없음 · 도련 11-19)
            restoreDraft(T.s0, true); P.hist = []; P.redo = []; P.dirty = T.dirty; },
        moReady: () => (P.o && P.o.L.closest('#tbWs') ? moMake() : Promise.resolve(null)),   // 🎬 모션 카드 = js/motion.js 가 있어야 (폰 그림판 = 모션 없음)
        moOff: () => { if (P.mo) moShow(false); },
        moGo(i) { const run = () => { if (window.fxTour) fxTour.start(i); }; if (P.mo && moApi()) { run(); return; } moShow(true); let n = 0; const w = () => { if (P.mo && moApi() && !$('moRoot').hidden) { setTimeout(run, 120); return; } if (++n < 60) setTimeout(w, 100); }; w(); },
        layerOf: t => { const l = [...P.layers].reverse().find(q => q.type === t || q[t]); return l ? l.id : null; }
    };
    window.ppTest = () => P; window.ppTest.draft = () => restoreDraft(snapshot(), true); window.ppTest.all = () => { renderAll(); paintLayers(); }; window.ppTest.pic = L => layerPic(L); window.ppTest.sb = (sh, r) => shpBuild(sh, r); window.ppTest.img = L => layerImg(L); window.ppTest.xf = () => xfNow(); window.ppTest.hd = () => shpHandles().map(h => h.h ? h.h.id : h.id); window.ppTest.blThr = () => blThr(); window.ppTest.grH = () => { const C = document.getElementById('ppCv').getBoundingClientRect(); return shpHandles().map(h => [h.id || (h.h && h.h.id), [C.left + h.p[0] / P.W * C.width, C.top + h.p[1] / P.H * C.height]]); }; window.ppTest.hdTr = () => shpHandles().map(h => [h.h ? h.h.id : h.id, !!(h.tr && h.tr.length) || !!h.o]);   // 🕹 지금 조절 틀 (tests/t_xform.py)               // 🧪 시험용 (tests/t_padpaint.py · .pic = 레이어 → 저장 그림 주소 · t_padtrace)
})();

/* 이 파일을 끝까지 문제없이 읽었다는 표시 */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['padpaint'] = true;
