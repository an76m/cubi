'use strict';
/* 말랑달콤 다이어리 - js/ppcolor.js
   🎨 그림판 색 칸 · 내 색 모음
   쓰는 부품 : padpaint · draft · ppprops · ppui */

    /* ================= 💠 모양 (도련 12-20 '곡선 · 모션 사이 · 완성 모양 말고 원리 부품을 쌓아서 · 초등부터 대학 수학까지 · 사람이 쓰기 좋게 · 재미있게') =================
       - 계산 = js/shapekit.js (ShapeKit) : 쌓은 차례 → 거리장 → 경계 고리 · 여기 = 화면 · 손길 · ✒️ 곡선 모양으로 굳히기 (trFaces = 구멍은 빼기 그룹)
       - 💠 모양 레이어 = 곡선 레이어 + L.shp (＋ 모양 단추 · 이름 '모양 N' · 그리기 · 저장 · 도안완료는 곡선 그대로)
       - 모양 = 그 레이어의 모양 하나 (여러 조각 = 묶음 그룹) + s.sh = { steps, ox, oy, s = 전체 크기, r = 전체 돌리기, c, line } (차례를 늘 같이 저장 · 💠 에서 다시 고쳐요)
       - 종이 위 손잡이 = 펼친 단계의 점 (🟡 자리 · 🟢 크기 · 🔵 각도 · 🩷 그 밖 · ShapeKit hd) + 모양 전체 (↘ 크기 · ⟳ 돌리기) · 모션 알갱이처럼 끌어서
       - 좌표 = 종이 짧은 쪽 = 300 칸 (shpU) · 가운데 = 종이 가운데 + ox · oy
       - ✒️ 곡선 모드에서 점을 고쳐도 되지만 💠 에서 차례를 다시 바꾸면 차례대로 새로 그려요 (점 고친 것은 사라져요)
       - 💡 예시 = 위 막대 예시 보기 (js/padtour.js · ShapeKit.REC) · 시험 tests/t_shape.py */
    const COL_BASE = ['#ff8fc2', '#ffd23f', '#3dbb7a', '#4a7cf0', '#9b7cf2', '#ff8a3d', '#ff6f7d', '#a8d8ff', '#ffffff', '#6b4438'];   // 🎨 기본 색 열 + 🎨 마음대로 (도련 12-21 '나열된 색이 너무 많아')
    /* ⭐ 내 색 모음 (도련 12-25) = 그림 · 곡선 · 모양 어디서나 같이 · 도안 / 설정.json (js/drive.js dzSet · 도안마다 아님) · 두 번 누르면 빼요 · #rrggbb 만 */
    const ppMYK = 'malang_pp_mycols', ppMyCols = () => { try { const a = JSON.parse(localStorage.getItem(ppMYK) || '[]'); return Array.isArray(a) ? a.filter(c => /^#[0-9a-f]{6}$/.test(c)).slice(0, 12) : []; } catch (e) { return []; } };
    const ppMySet = a => { try { localStorage.setItem(ppMYK, JSON.stringify(a.slice(0, 12))); if (window.dzSetTouch) dzSetTouch(); } catch (e) { } };
    function myPaint() { const b = ppQ('ppMy'); if (!b) return; const A = ppMyCols(), I = b.children; if (A.length && A.join() === [...I].map(i => i.dataset.myc).join()) { [...I].forEach(i => i.classList.toggle('on', i.dataset.myc === colNow().toLowerCase())); return; } /* 같은 목록 = 칸을 새로 만들지 않아요 (두 번 누르기가 끊겨요) */ b.innerHTML = A.map(c => `<i style="background:${c}" data-myc="${c}" title="두 번 누르면 빼요" class="${c === colNow().toLowerCase() ? 'on' : ''}"></i>`).join(''); b.nextElementSibling.style.display = A.length < 12 ? '' : 'none'; }
    function myAct(e) { const t = e.target; if (!t.closest) return false; const a = t.closest('[data-myadd]'), d = t.closest('[data-myc]');
        if (a && e.type === 'click') { const c = String(a.dataset.myadd === 'now' ? colNow() : a.dataset.myadd).toLowerCase(); if (!/^#[0-9a-f]{6}$/.test(c)) return true; ppMySet([c].concat(ppMyCols().filter(q => q !== c))); myPaint(); paintProps(); ppSay('⭐ 내 색에 넣었어요', 900); return true; }
        if (d && e.type === 'dblclick') { ppMySet(ppMyCols().filter(q => q !== d.dataset.myc)); myPaint(); paintProps(); return true; }
        if (d && e.type === 'click' && d.closest('#ppMy')) { colPut(d.dataset.myc); return true; }
        return false; }

    /* ---------- 🎨 색 ---------- */
    function ppRgbHsv(r, g, b) { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let h = 0; if (d) { h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; if (h < 0) h += 360; } return [h, mx ? d / mx : 0, mx]; }
    const ppHsvRgb = (h, s, v) => { const f = n => { const k = (n + h / 60) % 6; return v * (1 - s * Math.max(0, Math.min(k, 4 - k, 1))) * 255; }; return [f(5), f(3), f(1)]; };   // 🎨 색 고르기 판 (rgbHsv 반대 · 12-24 빠져 있던 것)
    /* 🎨 색 칸 (도련 12-28 시안 75) : 큰 동그라미 = 지금 색 + 내 색 (시안 77 가) · 네모 판 = 진하기 · 밝기 · 무지개 줄 = 색 · 그림자 ~ 빛 다섯 칸 · 🌈 그라데이션 도구 = 고른 동그라미 (시작 · 끝) 의 색을 바꿔요 */
    const HEX6 = /^#[0-9a-f]{6}$/i, gradOn = () => ppP.mode === 'px' && ppP.tool === 'grad';
    const gradK = () => ppP.gradP === 'b' ? 'b' : 'a', gradO = k => ppP[k] != null && Number.isFinite(+ppP[k]) ? Math.max(0, Math.min(1, +ppP[k])) : 1;   // 고른 쪽 · 그쪽 투명도
    const gradHex = k => k === 'b' ? (HEX6.test(ppP.gradB || '') ? ppP.gradB : '#a8d8ff') : ppP.color;
    function gradCols() { return ['a', 'b'].map(k => { const [R, G, B] = ppHexRgb(gradHex(k)); return `rgba(${R},${G},${B},${gradO(k === 'b' ? 'gradOB' : 'gradOA')})`; }); }   // [시작, 끝] = 색 + 투명도
    const gradDot = c => `background:linear-gradient(${c},${c}),repeating-conic-gradient(#e9dfe4 0 25%,#fff 0 50%) 0 0/12px 12px`;   // 투명한 만큼 바둑판이 비쳐요
    function colNow() { return gradOn() ? gradHex(gradK()) : ppP.color; }
    function colPut(c, hold) { ppP.colH = hold ? { b: hold, c: c.toLowerCase() } : null; if (!gradOn()) { setColor(c); return; } if (gradK() === 'b') ppP.gradB = c; else ppP.color = c; ppP.dirty = true; paintTools(); }
    /* 도우미 색 = 사람 눈에 고른 밝기로 (OKLCH) : 그림자 = 보라 쪽으로 · 빛 = 노랑 쪽으로 조금 돌려요 (검정 · 하양만 섞으면 탁해서) */
    const ppOkRaw = (L, C, h) => { const a = C * Math.cos(h * Math.PI / 180), b = C * Math.sin(h * Math.PI / 180), l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, q = (L - .0894841775 * a - 1.291485548 * b) ** 3; return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * q, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * q, -.0041960863 * l - .7034186147 * m + 1.707614701 * q]; };
    const ppOkHex = (L, C, h) => { L = Math.max(.12, Math.min(.985, L)); let v = ppOkRaw(L, C, h); for (let n = 0; n < 30 && v.some(z => z < -.002 || z > 1.002); n++) { C *= .93; v = ppOkRaw(L, C, h); } return ppRgbHex(...v.map(z => { z = Math.max(0, Math.min(1, z)); return Math.round((z <= .0031308 ? 12.92 * z : 1.055 * z ** (1 / 2.4) - .055) * 255); })); };   // 화면에 없는 색 = 진하기를 줄여요
    const ppOkOf = c => { const [R, G, B] = ppHexRgb(c).map(z => { z /= 255; return z <= .04045 ? z / 12.92 : ((z + .055) / 1.055) ** 2.4; }), l = Math.cbrt(.4122214708 * R + .5363325363 * G + .0514459929 * B), m = Math.cbrt(.2119034982 * R + .6806995451 * G + .1073969566 * B), q = Math.cbrt(.0883024619 * R + .2817188376 * G + .6299787005 * B), a = 1.9779984951 * l - 2.428592205 * m + .4505937099 * q, b = .0259040371 * l + .7827717662 * m - .808675766 * q; return [.2104542553 * l + .793617785 * m - .0040720468 * q, Math.hypot(a, b), (Math.atan2(b, a) * 180 / Math.PI + 360) % 360]; };
    const ppOkTurn = (h, t, d) => { const q = ((t - h + 540) % 360) - 180; return h + Math.sign(q) * Math.min(Math.abs(q), d); };
    function colShades(c) { const [L, C0, h] = ppOkOf(c), C = C0 < .03 ? .02 : C0; return [ppOkHex(L - .24, C * 1.05, ppOkTurn(h, 300, 42)), ppOkHex(L - .12, C * 1.08, ppOkTurn(h, 300, 22)), c, ppOkHex(L + (1 - L) * .42, C0 * .75, ppOkTurn(h, 100, 12)), ppOkHex(L + (1 - L) * .75, C0 * .42, ppOkTurn(h, 100, 20))]; }
    function ppColPaint() {                                                      // 지금 색 → 큰 동그라미 · 내 색 · 판 · 도우미
        const W = ppQ('ppPick'); if (!W) return; const c = colNow(), cl = (v, a) => Math.max(a, Math.min(1 - a, v)) * 100 + '%';
        if (ppRgbHex(...ppHsvRgb(...ppP.hsv)).toLowerCase() !== c.toLowerCase()) { const q = ppRgbHsv(...ppHexRgb(c)); ppP.hsv = [q[1] && q[2] ? q[0] : ppP.hsv[0], q[2] ? q[1] : ppP.hsv[1], q[2]]; }   // 하양 · 검정 = 무지개 줄 자리는 그대로
        const hu = W.firstElementChild, sv = W.lastElementChild, a = sv.firstElementChild, b = hu.firstElementChild, pure = ppRgbHex(...ppHsvRgb(ppP.hsv[0], 1, 1));
        sv.style.background = `linear-gradient(0deg,#000,rgba(0,0,0,0)),linear-gradient(90deg,#fff,rgba(255,255,255,0)),${pure}`; a.style.left = cl(ppP.hsv[1], .04); a.style.top = cl(1 - ppP.hsv[2], .08); a.style.background = c; b.style.left = cl(ppP.hsv[0] / 360, .04); b.style.background = pure;
        const H = ppP.colH && ppP.colH.c === c.toLowerCase() ? ppP.colH : null, base = H ? H.b : c, on = q => q.toLowerCase() === c.toLowerCase(), box = q => `<i data-hc="${q}" class="${on(q) ? 'on' : ''}" style="background:${q}"></i>`;   // 도우미 색을 눌러도 줄은 그대로 (처음 색 기준)
        ppQ('ppShd').innerHTML = colShades(base).map(box).join(''); W._b = base;
        const n = ppQ('ppNow'); n.style.color = ppP.color; n.style.background = gradOn() ? `linear-gradient(90deg,${gradCols().join(',')}),repeating-conic-gradient(#e9dfe4 0 25%,#fff 0 50%) 0 0/12px 12px` : ppP.color;   // 큰 동그라미 = 지금 색 (휴대폰 색 점은 style.color 를 봐요) · 🌈 = 두 색
        myPaint();
    }
    function colorWire() {
        const W = ppQ('ppPick');
        W.addEventListener('pointerdown', e => { const T = e.target.closest('.sv, .hu'); if (!T) return; e.preventDefault(); try { W.setPointerCapture(e.pointerId); } catch (er) {} const r = T.getBoundingClientRect(), sv = T.classList.contains('sv');
            const mv = ev => { const X = Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)), Y = Math.max(0, Math.min(1, (ev.clientY - r.top) / r.height)); ppP.hsv = sv ? [ppP.hsv[0], X, 1 - Y] : [X * 359.9, Math.max(ppP.hsv[1], .35), Math.max(ppP.hsv[2], .6)]; colPut(ppRgbHex(...ppHsvRgb(...ppP.hsv))); };
            mv(e); W.onpointermove = mv; W.onpointerup = W.onpointercancel = () => { W.onpointermove = null; }; });
        W.addEventListener('input', () => { if (HEX6.test(W.value || '')) colPut(W.value); });   // 💡 예시 보기가 색을 골라요 (js/padtour.js)
        ppQ('ppShd').onclick = e => { const i = e.target.closest('[data-hc]'); if (i) colPut(i.dataset.hc, W._b); };
        setColor(ppP.color);
    }
    function setColor(c) { ppP.color = c; ppColPaint(); }

        window.ppColBase = COL_BASE;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['ppcolor'] = true;
