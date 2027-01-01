'use strict';
/* 말랑달콤 다이어리 - js/ppprops.js
   ⚙ 고른 것 설정 칸 · 끌어서 차례 바꾸기
   쓰는 부품 : padpaint · pplayer · ppshape · pphist · ppblock · ppstack · ppui */

    /* ---------- 오른쪽 아래 : 고른 것 설정 ---------- */
    const ppChip = (k, v, n, on) => `<button type="button" data-${k}="${v}" class="${on ? 'on' : ''}">${n}</button>`;
    function rTab() {                                                          // 🗂️ 오른쪽 카테고리 : 그림 · 곡선 = 탭 없음 · 💠 모양 · 🔲 패턴 · 🪄 필터 = 🗂️ 레이어 | 만들기 (도련 12-24 '모션처럼 카테고리') · 🎬 모션 = 모션 칸 위 막대 · 돌려주는 값 = 만들기 탭이 열렸나
        const R = ppP.o && ppP.o.R; if (!R) return false;
        const mk = !!ppP.shpPanel || (ppP.mode === 'flt'); if (!mk) ppP.rTab = 'all'; else if (ppP.rTab === 'all') ppP.rTab = 'ly'; else if (ppP.rTab !== 'ly') ppP.rTab = 'bk';   // 만들기 · 모드 바꾸기 = 레이어 탭 그대로 (메뉴 탭은 종이 · GUI 를 누를 때만 · 도련 12-24)
        const bk = mk && ppP.rTab === 'bk', ly = mk && ppP.rTab === 'ly', shp = ppP.mode === 'vec' && ppP.sel && ppP.cur && ppP.cur.shapes && ppP.cur.shapes.includes(ppP.sel), cut = !!ppP.cur && ppP.cur.type !== 'paper' && !shp;
        R.dataset.rt = ppP.rTab; R.classList.remove('pp-tabon', 'pp-tab-bk'); R.classList.toggle('pp-rt-tabs', mk); R.classList.toggle('pp-rt-bk', bk); R.classList.toggle('pp-rt-ly', ly);
        const c = R.querySelector('#ppCutC'); if (c) c.style.display = cut ? '' : 'none';
        const nm = ppP.mode === 'flt' ? '🪄 필터' : '💠 모양';
        const T = ppQ('ppRTab'); if (T) T.innerHTML = mk ? [['ly', '🗂️ 레이어'], ['bk', nm]].map(([k, n]) => `<button type="button" data-rt="${k}" role="tab" class="${ppP.rTab === k ? 'on' : ''}">${n}</button>`).join('') : '';
        return bk;
    }
    window.ppTabBtn = el => {                                                  // 💡 예시 : 숨은 탭 칸이면 = 그 탭 단추 (예시가 탭을 눌러서 열어요 · 도련 12-24)
        if (!el || !ppP.o || !el.closest || !ppP.o.R.contains(el)) return null; const T = ppQ('ppRTab'); if (!T) return null;
        if (ppP.rTab === 'bk' && el.closest('.pp-lysec, #ppProp2C, #ppCutC')) return T.querySelector('[data-rt="ly"]');
        if (ppP.rTab === 'ly' && el.closest('#ppPropC')) return T.querySelector('[data-rt="bk"]');
        return null;
    };
    window.ppTabOf = el => {                                                   // 💡 예시 · 시험 : 숨은 카테고리 칸이면 그 카테고리를 열어요
        if (!el || !ppP.o) return false;
        if (ppP.rTab === 'bk' && el.closest && el.closest('.pp-lysec, #ppProp2C, #ppCutC') && ppP.o.R.contains(el)) { ppP.rTab = 'ly'; paintProps(); return true; }
        if (ppP.rTab === 'ly' && el.closest && el.closest('#ppPropC') && ppP.o.R.contains(el)) { ppP.rTab = 'bk'; paintProps(); return true; }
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
    function stackDrag() { const box = ppQ('ppProp'); if (!box || box._sd) return; dragSort(box, '.pp-shhd, .pp-sfs > .h', '.pp-shcard, .pp-sfs', (a, b, it) => stackMove(it.classList.contains('pp-sfs') ? '.pp-sfs' : '.pp-shcard', a, b)); }
    function stackMove(sel, from, to) {                                         // ↕ 끈 블록 = 그 자리로
        if (sel === '.pp-sfs') { stkEdit(st => { const x = st.L.splice(from, 1)[0]; st.L.splice(to, 0, x); }); return; }
        const L = ppP.cur, s = shpCur(), K = window.ShapeKit; if (!L || !s || !K) return; histVec(L); const S = s.sh.steps, x = S.splice(from, 1)[0]; S.splice(to, 0, x);
        if (ppP.shpSt === from) ppP.shpSt = to; ppP.shpHd = ppP.shpSt; K.fixModes(S); shpRegen(false); paintProps(); paintTools();
    }
    function paintProps() { if (ppP.cbSw) return; stackDrag();
        if (ppQ('ppPropC')) ppQ('ppPropC').hidden = false; const B2 = ppQ('ppProp2'), T2 = ppQ('ppPropT2'); if (B2) { B2.innerHTML = ''; T2.innerHTML = ''; ppQ('ppProp2C').hidden = true; }
        ppP.shpPanel = isShp() && shpLy(ppP.cur) && !!shpCur(); rTab();   // 💠 모양을 고른 때 = 오른쪽 탭 (🗂️ 레이어 | 💠 모양) · 다른 레이어를 고르면 탭 없이 그 레이어 칸
        if (ppP.shpPanel || ppP.mode === 'flt') { if (ppP.shpPanel) shpProps(); else stkProps(); if (B2) { propsBody(B2, T2); ppQ('ppProp2C').hidden = !B2.innerHTML; } return; }   // 만들기 탭 = 쌓은 차례 · 🗂️ 레이어 탭 = 레이어 · 고른 레이어 · 칼선
        propsBody(ppQ('ppProp'), ppQ('ppPropT'));
    }
    function lySetH(L) {                                                       // ⚙ 레이어 설정 (섞는 법 · 투명도 · 그리는 곳 · 클리핑 …) = 레이어 칸 그 줄 밑에 펼쳐요 (도련 12-24 · 잠금은 줄에)
        const pap = L.type === 'paper'; let h = '';
        if (pap) h = `<label class="pp-sl">투명도<input type="range" data-pk="lop" min="0" max="1" step=".05" value="${L.op}"><b>${Math.round(L.op * 100)}%</b></label><h4 class="pp-pkh">🧵 종이 고르기</h4><div class="pp-pks">${PAPERS.map(([k, n, m]) => `<button type="button" class="pp-pk${(L.mk && L.mk.pk || (L.mk && L.mk.bg === '#ffffff' && (!L.mk.g || L.mk.g === 'plain') ? 'white' : '')) === k ? ' on' : ''}" data-paper="${k}"><i style="background:${m.bg};${m.g === 'line' ? `background-image:repeating-linear-gradient(transparent 0 7px,${m.lc} 7px 8px)` : m.g === 'grid' ? `background-image:linear-gradient(${m.lc} 1px,transparent 1px),linear-gradient(90deg,${m.lc} 1px,transparent 1px);background-size:8px 8px` : m.g === 'dot' ? `background-image:radial-gradient(${m.lc} 1.2px,transparent 1.5px);background-size:8px 8px` : ''}"></i>${n}</button>`).join('')}</div>`;   // 🧵 종이 투명도 (도련 11-20)
        else {
            h = `<div class="r"><span>섞는 법</span><div>${BLEND.map(([v, n]) => ppChip('bl', v, n, L.blend === v)).join('')}</div></div>
                <label class="pp-sl">투명도<input type="range" data-pk="lop" min="0" max="1" step=".05" value="${L.op}"><b>${Math.round(L.op * 100)}%</b></label>
                ${L.type === 'px' ? `<div class="r"><span>칠하기</span><div>${ppChip('al', 1, '🫧 그린 곳만 칠', L.aLock)}</div></div>` : ''}
                <div class="r"><span>클리핑</span><div>${ppChip('clip', 1, '📎 아래 레이어 그림 안에만', !!L.clip)}</div></div>${ppP.flds.length ? `<div class="r"><span>폴더</span><div>${[{ id: 0, name: '밖' }, ...ppP.flds].map(f => ppChip('fto', f.id, f.id ? '📁 ' + ppEsc(f.name) : f.name, (L.grp || 0) === f.id)).join('')}</div></div>` : ''}`;
            if (L.type === 'px') { const A = ppP.adj && ppP.adj.L === L ? ppP.adj : { h: 0, s: 100, b: 100, bl: 0 };
                h += `<h4>🎨 색 조정</h4><label class="pp-sl">색 돌리기<input type="range" data-pk="ah" min="-180" max="180" value="${A.h}"><b>${A.h}°</b></label><label class="pp-sl">채도<input type="range" data-pk="as" min="0" max="200" value="${A.s}"><b>${A.s}%</b></label><label class="pp-sl">밝기<input type="range" data-pk="ab" min="0" max="200" value="${A.b}"><b>${A.b}%</b></label><label class="pp-sl">흐리게<input type="range" data-pk="abl" min="0" max="20" value="${A.bl}"><b>${A.bl}</b></label>
                    <div class="r"><span></span><div><button type="button" data-adj="ok"${ppP.adj && ppP.adj.L === L ? '' : ' disabled'}>✔ 적용</button><button type="button" data-adj="reset"${ppP.adj && ppP.adj.L === L ? '' : ' disabled'}>↺ 처음대로</button></div></div>`; }
        }
        return h;
    }
    function propsBody(box, T) {                                               // 🎚 고른 레이어 · 고른 모양 설정 + ✂️ 칼선 · 완성
        if (!box) return; const L = ppP.cur, s = ppP.sel, cutBox = ppQ('ppCut'); if (cutBox) cutBox.innerHTML = '';
        if (ppP.mode === 'vec' && s && L && L.shapes && L.shapes.includes(s)) {
            T.textContent = '✒️ 고른 모양';
            box.innerHTML = vecSelH(s);
            return;
        }
        box.innerHTML = ''; T.textContent = ''; const C0 = box.closest('.pp-rcard'); if (C0 && box.id === 'ppProp') C0.hidden = true;   // 🗂 레이어 설정 = 레이어 칸 그 줄 ⚙ (도련 12-24) · 고른 레이어 상자 없음
        if (L && L.type === 'paper') { if (C0 && box.id === 'ppProp') C0.hidden = false; T.textContent = '🧵 종이'; box.innerHTML = lySetH(L); return; }   // 🧵 종이 설정 = 밖에 늘 (도련 12-25 '종이 설정 메뉴는 밖으로')
        if (!L) return;
        const C = ppP.cut || { on: false, w: 12, c: '#ffffff' }; let h = '';
        h += `<h4>✂️ 자동 칼선</h4><div class="r"><span>칼선</span><div>${ppChip('cut', 1, C.on ? '켜짐' : '꺼짐', C.on)}${ppChip('cutc', '#ffffff', '하양', C.c === '#ffffff')}${ppChip('cutc', 'cur', `<i style="background:${C.c !== '#ffffff' ? C.c : ppP.color}"></i>지금 색`, C.c !== '#ffffff')}${ppChip('cutsh', 1, '그림자', !!C.sh)}</div></div><label class="pp-sl">두께<input type="range" data-pk="cw" min="2" max="40" value="${C.w}"><b>${C.w}px</b></label>`;
        h += `<div class="r"><span>완성 모양</span><div><span class="pp-done-k" title="✅ 완성하면 이 모양으로 서랍에 들어가요">${ppP.kind === 'tk' ? '🧻 떡메 한 묶음' : ppP.kind === 'tape' ? '🎀 테이프 한 롤' : ppP.kind === 'seal' ? '🏷️ 씰 시트 한 장' : ppP.kind === 'piece' ? '🧩 조각 봉투 (4조각)' : ppP.kind === 'paper' ? '📄 모조지 한 장' : '📃 속지 한 장'}</span></div></div>`;
        if (cutBox) cutBox.innerHTML = h; else box.innerHTML += h;
    }
    function adjSet(L, k, v) {                                                 // 🎨 색 조정 (그림 · 사파리도 같게 = 점마다 계산)
        if (!ppP.adj || ppP.adj.L !== L) { histPx(L); const b = mkCv(ppP.W, ppP.H); b.getContext('2d').drawImage(L.cv, 0, 0); ppP.adj = { L, base: b, h: 0, s: 100, b: 100, bl: 0 }; paintProps(); }
        ppP.adj[{ ah: 'h', as: 's', ab: 'b', abl: 'bl' }[k]] = v; cancelAnimationFrame(ppP.adjR); ppP.adjR = requestAnimationFrame(() => adjRun(L));
    }
    function adjRun(L) {
        const A = ppP.adj; if (!A || A.L !== L) return; const W = ppP.W, H = ppP.H, id = A.base.getContext('2d').getImageData(0, 0, W, H), d = id.data;
        const a = A.h * Math.PI / 180, co = Math.cos(a), si = Math.sin(a), S = A.s / 100, Bk = A.b / 100;
        const m = [.213 + co * .787 - si * .213, .715 - co * .715 - si * .715, .072 - co * .072 + si * .928, .213 - co * .213 + si * .143, .715 + co * .285 + si * .14, .072 - co * .072 - si * .283, .213 - co * .213 - si * .787, .715 - co * .715 + si * .715, .072 + co * .928 + si * .072];
        for (let i = 0; i < d.length; i += 4) { if (!d[i + 3]) continue; let r = d[i], g = d[i + 1], b = d[i + 2];
            if (A.h) { const R = r * m[0] + g * m[1] + b * m[2], G = r * m[3] + g * m[4] + b * m[5], Bb = r * m[6] + g * m[7] + b * m[8]; r = R; g = G; b = Bb; }
            if (S !== 1) { const l = .2126 * r + .7152 * g + .0722 * b; r = l + (r - l) * S; g = l + (g - l) * S; b = l + (b - l) * S; }
            d[i] = r * Bk; d[i + 1] = g * Bk; d[i + 2] = b * Bk; }
        const x = L.cv.getContext('2d'); x.clearRect(0, 0, W, H); x.putImageData(id, 0, 0);
        if (A.bl > 0) { const t = mkCv(W, H), tx = t.getContext('2d'), n = Math.max(6, A.bl * 2); tx.globalAlpha = 1 / n * 2; for (let i = 0; i < n; i++) { const an = i / n * Math.PI * 2; tx.drawImage(L.cv, Math.cos(an) * A.bl * .7, Math.sin(an) * A.bl * .7); } x.clearRect(0, 0, W, H); x.globalAlpha = 1; x.drawImage(t, 0, 0); x.drawImage(t, 0, 0, W, H); }
        ppP.dirty = true; renderAll();
    }
    let propH = 0;
    function onProp(e) {
        const L = ppP.cur, s = ppP.sel;
        const r = e.target.closest('input[type=range]');
        if (r && e.type === 'input') {
            const k = r.dataset.pk, v = +r.value, now = Date.now(); if (now - propH > 800) { if (['r', 'sw', 'op', 'ga'].includes(k)) histVec(L); else if (!['ah', 'as', 'ab', 'abl'].includes(k)) histSt(); } propH = now;
            if (k === 'r') s.r = v; if (k === 'sw') s.sw = v; if (k === 'op') s.op = v; if (k === 'ga' && s.grad) { s.grad.ang = v; L.dirtyV = true; r.nextElementSibling.textContent = v + '°'; ppP.dirty = true; renderAll(); return; } if (['r', 'sw', 'op'].includes(k)) L.dirtyV = true;
            if (k === 'lop') L.op = v;
            if (k === 'cw') { ppP.cut = Object.assign({ on: true, w: 12, c: '#ffffff' }, ppP.cut, { w: v }); r.nextElementSibling.textContent = v + 'px'; ppP.dirty = true; cutSoon(); return; }
            if (['ah', 'as', 'ab', 'abl'].includes(k)) { adjSet(L, k, v); r.nextElementSibling.textContent = v + (k === 'ah' ? '°' : k === 'abl' ? '' : '%'); return; }
            r.nextElementSibling.textContent = k === 'op' || k === 'lop' || k === 'mos' ? Math.round(v * 100) + '%' : k === 'sw' ? v + 'px' : Math.round(v);
            ppP.dirty = true; renderAll(); if (k === 'lop') thumbsSoon(); return;
        }
        if (e.type !== 'click') return;
        const b = e.target.closest('button'); if (!b) return; const ds = b.dataset;
        if (ds.vg) { histVec(L); if (ds.vg === 'on') shapeAct('grad'); else if (s.grad) s.grad.c2 = ppP.color; L.dirtyV = true; }
        if (ds.vf || ds.vs || ds.vd || ds.vc) { histVec(L); const s0c = cbSt() && shpCur(), T0 = s0c && shpColT(s0c.sh), CC = (T0 && T0.g()) || ppP.color; if (ds.vf) s.fill = ds.vf === 'none' ? null : CC; if (ds.vs) { s.stroke = ds.vs === 'none' ? null : CC; if (s.stroke && !s.sw) s.sw = ppP.vsw || 4; } if (ds.vd) s.dash = !s.dash; if (ds.vc) s.cap = ds.vc; L.dirtyV = true; }
        if (ds.bl) { histSt(); L.blend = ds.bl; }
        if (ds.fto != null) fldMove(L, +ds.fto);   // 📁 폴더로 · 밖으로
        if (ds.clip) { histSt(); L.clip = !L.clip; ppSay(L.clip ? '📎 바로 아래 레이어 그림 안에만 보여요' : '📎 클리핑 끔'); }
        if (ds.cut) { ppP.cut = Object.assign({ on: false, w: 12, c: '#ffffff' }, ppP.cut); ppP.cut.on = !ppP.cut.on; cutSoon(); }
        if (ds.cutc) { ppP.cut = Object.assign({ on: true, w: 12, c: '#ffffff' }, ppP.cut); ppP.cut.c = ds.cutc === 'cur' ? ppP.color : ds.cutc; ppP.cut.on = true; cutSoon(); }
        if (ds.paper && L && L.type === 'paper') { L.mk = paperMk(ds.paper); paperPaint(L); renderAll(); paintLayers(); paintProps(); ppP.dirty = true; return; }   // 🧵 종이 고르기 (12-14)
        if (ds.cutsh) { ppP.cut = Object.assign({ on: true, w: 12, c: '#ffffff' }, ppP.cut); ppP.cut.sh = !ppP.cut.sh; cutSoon(); }
        if (ds.adj) { if (ds.adj === 'reset' && ppP.adj && ppP.adj.L === L) { const x = L.cv.getContext('2d'); x.clearRect(0, 0, ppP.W, ppP.H); x.drawImage(ppP.adj.base, 0, 0); } ppP.adj = null; }
        if (ds.al) { histSt(); L.aLock = !L.aLock; }
        ppP.dirty = true; renderAll(); paintLayers(); paintProps();
    }

        window.ppDragSort = dragSort;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['ppprops'] = true;
