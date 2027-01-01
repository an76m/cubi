'use strict';
/* 말랑달콤 다이어리 - js/padpaint.js
   🎨 그림판 열기 · 닫기 · 공통 값(ppP)
   쓰는 부품 : ppmemo · ppui · pplayer · ppseal · ppsize · ppview · ppdraft */

/* 🎨 태블릿 그림판 (도련 11-13 · 1172 · 시안 '그리기시안' 그대로) : 📃 속지부터 · 나중에 떡메 · 마테 · 조각 · 모조지에도 같은 작업대
   - 💻 📲 태블릿 작업대(js/tablet.js #tbWs) 세 칸에 그려요 : 왼쪽 = 가져오기 · 도구 · 도구 설정 · 색 / 가운데 = 종이 · 보기 막대 / 오른쪽 = 레이어 · 고른 것 설정 · 🗄️ 서랍에 넣기
   - 위 = 🖌️ 그림 ↔ ✒️ 곡선 · ↶ ↷
   - 🚫 밖에서 사진 · 그림 가져오기 없음 (도련 12-30 '저작권있는, 남이 그린 그림을 가지고 올 경로를 차단') = 직접 그린 것만 · 다시 넣지 않기
   - 🗂️ 레이어 : 종이(맨 아래 · 하얀 종이 · 꾸미기는 블록 레이어로 · 도련 11-18 종이 꾸미기 창 없앰) · 그림 · 곡선 · 🧩 블록(css 공식 기능 · js/cssblocks.js) 섞어서 · 👁 · 🔒 · 섞는 법 · 투명도 · 그린 곳만 칠
   - 🖌️ 그림 = 손으로 쓱쓱 (펜 압력 = 굵기 · 떨림 보정 = 마우스도 매끈) : 브러시(붓 모양 6) · 연필 · 마커 · 에어 · 지우개 · 채우기 · 스포이드 · 올가미 · 옮기기 · 모양 · 글씨 · 확대
   - ✒️ 곡선 = 점을 찍어 그려요 (펜 없이 마우스로도) : 선택 · 점 고치기 · 점 찍기(클릭 = 꺾인 점 · 끌기 = 둥근 점 · 첫 점 = 닫기 · Enter = 끝) · 곡선 · 네모 · 동그라미 · 하트 · 별 · 글씨 · 점 자르기 · 칠하기 · 옮기기 · 🖌 단순화
     닿은 점 = 같이 움직여요 (✂️ 점 자르기 = 떼기 · L.loose)
   - 💾 임시보관 (도련 11-14) = 도안/작업중-속지.json 하나에 모두 (레이어 · 그림 PNG · 곡선 점 · 종이 · 도구) · 종류마다 하나 · 열 때 [이어서 작업] [새 작업] (js/tablet.js)
   - 🏷️ 씰스티커 (도련 11-14) : 종이 = 씰 시트 (📐 씰 규격 세로 · 가로 · 정사각 · SEAL_SZ) · 그림 레이어로 시트 위에 (작게 · 옮기기 · 크기)
     ✅ 완료 = 떨어져 있는 그림마다 한 장 (sealOut : 붙어 있으면 한 장 · 하얀 칼선 · 놓은 자리 그대로 시트 배치 L) → 📐 도안 (🖨 프린터에서 한 시트)
   - 🧩 조각스티커 (도련 11-14) : 종이 = 조각 판 800×800 (PIECE_K .5 → 페이지 400px) · 그린 것 전체 = 조각 하나 (하얀 칼선) · ➕ 이 조각 담기 (4개까지 · P.pcs · 임시보관에도) · ✅ 완료 = 담은 조각 + 그리던 것 → 📐 도안 (🖨 늘 4조각)
   - 📄 모조지스티커 (도련 11-14) : 종이 = 모조지 한 장 그대로 (📐 모조지 규격 세로 · 정사각 · 길쭉 · PAPER_SZ · 가로 720px = 페이지 360px · js/papermaker.js PM_W) · 🧵 종이 꾸미기
     ✅ 완료 = 보이는 그대로 인쇄된 모조지 한 장 (ownTake paper · 쓸 때 ✂️ 가위로 오려요) → 📐 도안
   - 📔 붙여 보기 (씰 · 조각 · 모조지) : 스티커 그림 644px = 148mm (붙이면 실제 크기 비율 · js/elements.js elOrig · js/dytypes.js STK_MM · dyImgK) → 씰은 시트 세로 = 644 로 구워요
   - ✅ 완료 = 보이는 레이어를 한 장으로 → 📃 속지 한 장 (🗄️ 서랍 + 📐 도안 · js/owntake.js ownTake · 예전 속지 만들기와 같아요) → 작업 중 파일은 지워요 */
    const ppQ = id => document.getElementById(id);
    const ppEsc = htmlEsc;   // 🧰 js/util.js (12-02 공통으로)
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
    const ppTAG = { paper: ['pp', '종이'], px: ['px', '그림'], vec: ['vc', '곡선'], css: ['cb', 'CSS'], svg: ['sv', 'SVG'], fx: ['fx', '필터'] };
    const ppP = {};                                                                // 지금 그림판
    let ppUid = 1;
    const mkCv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    const ppSay = (t, ms) => { const b = ppQ('ppSay'); if (!b) return; b.textContent = t; b.classList.add('on'); clearTimeout(b._t); b._t = setTimeout(() => b.classList.remove('on'), ms || 1800); };
    const ppHexRgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
    const ppRgbHex = (r, g, b) => '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
    const ppDist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    /* ================= 열기 · 닫기 ================= */
    function tourWarm() {                                                      // 💡 💠 모양 · 🔲 패턴 예시 미리보기 = 하나씩 · 쉬는 틈에만 (보이지 않아요 · 다 하면 예시 창이 처음부터 바로)
        const K = window.ShapeKit, V = window.PT_VIEW; if (!K || !V || !ppP.on) return; const ks = K.REC.map(r => 'shp-' + r.k); let i = 0;
        const ric = window.requestIdleCallback || (f => setTimeout(() => f({ timeRemaining: () => 10 }), 120));
        const step = d => { if (!ppP.on) return; while (d.timeRemaining() > 8) { if (i < ks.length) V.get(ks[i++]); else return; } ric(step, { timeout: 5000 }); };
        ric(step, { timeout: 5000 });
    }
    function ppOpenNow(o) {
        if (ppP.on) ppClose();                                                  // 🐞 두 번 열려도 막대 · 단축키가 겹치지 않게 (도련 11-14 : 위 막대가 두 벌 → 끼워 보기가 열리자마자 닫혔어요)
        const TPD = o.kind === 'tape', TKD = o.kind === 'tk' || TPD, PX = TPD ? PXMM_T : PXMM;   // 🧻 떡메 · 🎀 테이프 = 실제 크기(mm)로 (도련 11-14 · 테이프 tkmm = [한 칸 길이, 폭])
        const tkmm = (o.draft && Array.isArray(o.draft.tkmm) && o.draft.tkmm) || o.tkmm || (TPD ? TAPE_MM0 : TK_MM0);
        const SZ = o.kind === 'seal' ? SEAL_SZ[(o.draft && o.draft.sz) || o.sz || 'tall'] || SEAL_SZ.tall : o.kind === 'paper' ? PAPER_SZ[(o.draft && o.draft.sz) || o.sz || 'tall'] || PAPER_SZ.tall : o.kind === 'piece' ? ['조각', PIECE_PX, PIECE_PX] : null;   // 🏷️ 씰 시트 규격
        const W = (o.draft && +o.draft.W) || (SZ ? SZ[1] : TKD ? Math.round(tkmm[0] * PX) : o.W || 900), H = (o.draft && +o.draft.H) || (SZ ? SZ[2] : TKD ? Math.round(tkmm[1] * PX) : o.H || 1395);   // 💾 이어서 = 저장할 때 종이 크기 그대로 (📐 규격)
        Object.assign(ppP, { on: true, savedAt: 0, o, kind: o.kind || 'leaf', /* 🎬 6개 종류 모두 움직일 수 있어요 (도련 12-17 · 예전 P.still 로 막던 것 모두 없앰) */ pcs: ((o.draft && o.draft.pcs) || []).slice(0, 4), sz: (o.draft && o.draft.sz) || o.sz || 'tall', W, H, spec: (o.draft && o.draft.spec) || specNow(), tkmm: tkmm.slice(), glue: (o.draft && o.draft.glue) || '', wrap: TPD, layers: [], cur: null, mode: 'px', tool: 'brush', brush: 'round', size: 8, op: .9, soft: .45, stab: .6,
            vsw: 6, color: '#ff5d8f', hsv: [340, .64, 1], gradB: '#a8d8ff', gradOA: 1, gradOB: 1, gradP: 'a', z: 1, px: 0, py: 0, base: 1, grid: false, sym: false,
            hist: [], redo: [], sel: null, many: [], addSel: false, cut: null, cutImg: null, flds: [], symN: 0, adj: null, pt: null, pen: null, lasso: null, fl: null, drag: null, dirty: false, keyOn: true });
        lagWatch(true);   // 🌡 ⚡ 모양 버벅 기록 (gsPaint 위 · ⚡ 모양을 쓸 때만 적어요)
        setTimeout(tourWarm, 1500);   /* 💡 예시 미리보기 = 화면을 다 보여 준 뒤 쉬는 틈에 미리 계산 (도련 12-25 '창이 처음에 늦게 떠요') */
        ppP.two = !!(o.draft && o.draft.two); ppP.shm = (o.draft && +o.draft.shm) || 148;
        if (!o.draft && ppP.kind === 'leaf' && ppP.spec && ppP.spec.r > 0) ppP.H = Math.round(ppP.W * leafR(ppP.spec.r));   // 📐 새 종이 = 지금 펼친 다이어리 한 쪽 규격 (📖 양쪽 = 펼친 두 쪽)
        if (o.draft) { buildUI(); ppFit(); restoreDraft(o.draft); ppP.savedAt = +o.draft.at || 0; tmpShow(); }
        else {
            const paper = addLayer('paper', '종이', { lock: true, mk: ppP.kind !== 'tape' || !(o.bg || o.mk) ? paperMk('diary') : Object.assign({ bg: o.bg || '#ffffff' }, o.mk || {}) });   // 🧵 새 종이 기본 = 📒 다이어리 페이지 (도련 12-14 '새 종이 = 기본 종이를 다이어리로' · 속지 · 씰 · 떡메 · 모조지 모두) · 🎀 테이프만 예전 그대로 (띠 색)
            ppP.cur = paper;   // 처음 = 종이만 (도련 12-15 '쓸지 안 쓸지 모르는 레이어가 미리 채워져 있는 건 별로') · 그리기 시작하면 그 레이어가 생겨요
            buildUI(); paperPaint(paper); ppFit(); uiPaintAll('새로');
        }
        requestAnimationFrame(() => realSize(true)); setTimeout(uiHeal, 450); setTimeout(uiHeal, 1500);   // 🛟 칸이 비어 있으면 다시 그려요                         // 🧻 떡메 · 📃 속지 = 처음엔 실제 크기(100%)로 보여요 (화면에 다 들어가면 · 아니면 맞춤)
        window.addEventListener('resize', rszOn);   /* 창 크기 = P.ro (js/paperview.js watch) 가 종이 크기 그대로 */ document.addEventListener('keydown', ppOnKey);   // 🐞 단축키가 주석 안에 들어가 안 되던 것 (12-25)
    }
    const rszOn = () => { if (ppP.rszPlace) ppP.rszPlace(); };
    /* 🛟 화면 칸 한꺼번에 (도련 12-20 '도안앱에 들어갔을 때 메뉴 · 종이가 안 보여요 · 나갔다 들어오면 보여요') : 하나씩 따로 (하나가 실패해도 나머지는 그려요) · 💠 모양 엔진이 없으면 ✒️ 곡선으로 */
    function uiPaintAll(tag) {
        if ((isShp() && !window.ShapeKit) || !SLOT.some(q => q[0] === ppP.mode) && !['css', 'svg'].includes(ppP.mode)) { ppP.mode = 'px'; ppP.tool = 'brush'; }   // ✒️ 곡선 카테고리 없음 (도련 12-26) · 모양 엔진이 없으면 = 그림
        [modeBtns, paintTools, () => setColor(ppP.color), renderAll, paintLayers, paintProps].forEach(f => { try { f(); } catch (e) { console.error('🛟 그림판 화면', tag, e); } });
    }
    function uiHeal() {                                                         // 🛟 열고 잠시 뒤 = 도구 · 레이어 칸이 비었으면 다시 (한 번 더 맞추기도)
        if (!ppP.on) return; const T = ppQ('ppTools'), Ly = ppQ('ppLy'); if (!T || !Ly) return;
        if (!T.children.length || !Ly.children.length || !ppQ('ppToolT').textContent) { console.warn('🛟 그림판 칸이 비어서 다시 그려요'); try { ppFit(); } catch (e) { console.error(e); } uiPaintAll('다시'); }
    }
    function ppClose() {
        if (!ppP.on) return; ppP.on = false; lagWatch(false); if (window.dzSetPush) dzSetPush();   // ⚙ 도안앱 설정 (바뀐 게 있을 때만 · 그리던 도안은 이 기기에만)
       
        window.removeEventListener('resize', rszOn); if (ppP.ro) { ppP.ro.disconnect(); ppP.ro = null; } document.removeEventListener('keydown', ppOnKey);
        document.querySelectorAll('.pp-rsz').forEach(x => x.remove()); ppP.rszPlace = null;
        const x = ppQ('ppBarX'); if (x) x.remove();
        const pop = ppQ('ppPop'); if (pop) pop.remove();
    }
    const ppDirty = () => !!(ppP.on && ppP.dirty);
    async function ppDiscard() {                                              // 🗑 나갈 때 '지우기' : 자동 임시보관을 멈추고 (저장 중이면 끝날 때까지 기다려요 · 그다음 지워야 다시 안 생겨요)
        ppP.dirty = false;
        for (let i = 0; i < 60 && ppP.saving; i++) await waitMs(50);
        ppP.dirty = false;
    }
    /* 🫙 빈 도안 = 사용자가 그린 게 없어요 (도련 12-18 '사용자의 노력이 없으면 빈 것으로 · 빈 레이어만 있거나 그렸다 지워서 겉으로 비었으면 임시보관 창 · 파일 없이')
       종이 (색 · 줄 · 격자) = 노력 아님 · 그림 = 칠한 점 하나도 없음 · 곡선 = 모양 없음 · SVG = 모양 없음 · CSS = 블록 없음 · 모션 = 내용 없음 · 사진 · 떠 있는 조각 · 담은 조각 = 노력 있음 */
    const cvBlank = cv => { try { const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; for (let i = 3; i < d.length; i += 4) if (d[i]) return false; return true; } catch (e) { return false; } };
    function ppEmpty() {
        if (!ppP.on || ppP.fl) return false;
        if (ppP.pcs && ppP.pcs.length) return false;
        return ppP.layers.every(L => L.type === 'paper' ? true : L.type === 'px' ? cvBlank(L.cv) : L.type === 'vec' ? !(L.shapes && L.shapes.length) : L.type === 'svg' ? !(L.els && L.els.length)
            : L.type === 'css' ? !((L.blocks || []).length || (L.kids || []).length) : false);
    }

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['padpaint'] = true;
