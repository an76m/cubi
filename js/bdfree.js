/* 말랑달콤 다이어리 - js/bdfree.js
   📄 링을 연 뒤의 종이 두 장 : 스티커처럼 옮기고 · 돌리고 · 키우고 · 테이프로 잇고 · 다시 끼울 수 있는지 봐요
   쓰는 부품 : 링 js/bdring.js · 구멍 js/punch.js · 권마다 상태 js/dystate.js */

        /* 📄 링을 연 뒤 : 왼쪽 쪽 · 오른쪽 쪽이 스티커처럼 (도련 10-18)
           - 쪽을 누르면 골라져요 (빨간 점선 네모) · 끌면 옮겨지고 · 네 모서리를 잡고 돌리면 돌아가요 · 다른 곳을 누르면 풀려요
           - 위 날짜바를 끌면 다이어리째(js/page.js 페이지 옮기기) → 두 쪽이 같이 따라와요 (날짜바가 부모 · 쪽이 자식)
           - 종이 = .bd-sheet 두 장 (#canvasArea 의 바탕을 그대로 옮겨 그려요) · 붙인 꾸밈도 그 쪽과 같이 옮겨지고 돌아가요 (translate · rotate)
           - 저장 : 링을 연 장만 (설정 'diary_free' { 권 id : { 장 : [왼 x, y, 각도, 오른 x, y, 각도] } } · x · y 는 cqw) · 다른 장에 갔다 오거나 다시 열어도 그대로
             📥 바인더에 끼우면 그 장 기록은 지워요 (평범한 다꾸 · 다른 다이어리엔 아무것도 안 남아요 · 도련 10-18)
           - 📥 바인더 버튼(위 날짜바 오른쪽 끝) : 구멍 12개 · 두 쪽이 떨어져 있고 · 구멍을 가린 것 없고 · 책상에 안 붙어야 끼워져요 (bdBlock) */
        function bdFreeGet() { const m = bsGet('diary_free'), b = m[bdBook()]; return (b && b[bdPg()]) || null; }
        function bdFreePut(v) {
            const m = Object.assign({}, bsGet('diary_free')), id = bdBook(), b = Object.assign({}, m[id] || {}), n = bdPg();
            if (v) b[n] = v; else delete b[n];
            if (Object.keys(b).length) m[id] = b; else delete m[id];
            bsSet('diary_free', m);
        }
        function bdFreeSave() {
            const bk = document.getElementById('diaryBook'); if (!bdFree || !bk) return;
            const cq = bk.offsetWidth / 100, f = v => Math.round(v * 100) / 100;
            bdFreePut(['l', 'r'].flatMap(x => { const h = bdFree.sh[x]; return [f(h.x / cq), f(h.y / cq), f(h.r)]; }));
        }
        const bdHolesAll = () => { const ip = document.getElementById('innerPage'); return !!ip && (ip.classList.contains('dy-bh') || (gdHoleMask() & 4095) === 4095); };
        /* 📥 바인더에 끼울 수 있나 (도련 10-19 · 현실처럼) : 구멍 12개가 다 뚫려 있고 · 두 쪽이 떨어져 있고 · 구멍을 가린 게 없고 · 책상에 붙지 않아야 해요
           - 두 쪽에 걸친 것 = 양면테이프 · 스티커 · 글 메모 무엇이든 (그 꾸밈의 네모가 두 쪽 종이에 다 닿으면)
           - 구멍을 가린 것 = 구멍 자리에 보이는 그림이 있으면 (투명한 곳 · 펀칭기로 같이 뚫은 자리는 괜찮아요) · 책상 = 양면테이프가 종이 밖까지 (bdTapeLinks pin)
           - 버튼은 늘 📥 바인더 · 누르면 걸린 꾸밈이 빨갛게 깜박이고 이유가 화면 가운데 떠요 (도련 10-19) */
        const BD_WHY = { holes: '🕳️ 구멍 12개를 먼저 뚫어 주세요', link: '✂️ 두 페이지에 걸쳐 붙은 걸 떼어 주세요', cover: '🙈 구멍을 가린 스티커는 펀칭기로 뚫어 주세요', desk: '🩹 책상에 붙은 테이프를 떼어 주세요' };
        const bdAlpha = new Map();                                              // 그림 src → 작은 알파 지도 (못 읽으면 null = 네모로 판단)
        function bdAlphaOf(img) {
            const k = img.currentSrc || img.src; if (!k || !img.complete || !img.naturalWidth) return null;
            if (bdAlpha.has(k)) return bdAlpha.get(k);
            let v = null;
            try {
                const s = Math.min(1, 160 / Math.max(img.naturalWidth, img.naturalHeight)), w = Math.max(1, Math.round(img.naturalWidth * s)), h = Math.max(1, Math.round(img.naturalHeight * s));
                const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, w, h);
                v = { w, h, d: g.getImageData(0, 0, w, h).data };
            } catch (e) { v = null; }
            bdAlpha.set(k, v); return v;
        }
        function bdBlock() {
            if (!bdFree) return null;
            if (!bdHolesAll()) return { k: 'holes', els: [] };
            const L = bdFree.sh.l, R = bdFree.sh.r, link = [], desk = [], cover = [];
            const holes = [...document.querySelectorAll('#innerPage .bd-hl .bd-hole')].map(h => { const r = h.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, r: r.width / 2 }; });
            document.querySelectorAll('#canvasArea > .element-box').forEach(el => {
                const side = el.classList.contains('bd-r') ? 'r' : 'l', b = el.getBoundingClientRect(); if (!b.width) return;
                const c = gdTo(b.left + b.width / 2, b.top + b.height / 2), sc = parseFloat(el.dataset.scale) || 1, w = el.offsetWidth * sc / 2, h = el.offsetHeight * sc / 2;
                const a = ((parseFloat(el.dataset.rotation) || 0) + bdFree.sh[side].r) * Math.PI / 180, cs = Math.cos(a), sn = Math.sin(a);
                const at = (u, v) => ({ x: c.x + u * cs - v * sn, y: c.y + u * sn + v * cs });
                const img = el.querySelector(':scope > img'), al = img && bdAlphaOf(img);
                const solid = (u, v) => {                                       // 꾸밈 안 (u, v) 자리가 보이는 그림인가
                    if (Math.abs(u) > w + .01 || Math.abs(v) > h + .01) return false;
                    if (!al) return true;
                    const x = u / sc + el.offsetWidth / 2 - img.offsetLeft, y = v / sc + el.offsetHeight / 2 - img.offsetTop;
                    const iw = img.offsetWidth, ih = img.offsetHeight; if (x < -.5 || y < -.5 || x > iw + .5 || y > ih + .5) return false;
                    const ax = Math.min(al.w - 1, Math.max(0, Math.floor(x / iw * al.w))), ay = Math.min(al.h - 1, Math.max(0, Math.floor(y / ih * al.h)));
                    return al.d[(ay * al.w + ax) * 4 + 3] > 60;
                };
                let nL = 0, nR = 0;                                             // 두 쪽에 걸쳤나 (보이는 그림만 · 투명한 곳은 빼고)
                for (let i = 0; i <= 10; i++) for (let j = 0; j <= 10; j++) { const u = -w + 2 * w * i / 10, v = -h + 2 * h * j / 10; if (!solid(u, v)) continue; const p = at(u, v); if (bdSheetHas(L, p)) nL++; if (bdSheetHas(R, p)) nR++; }
                const isTape = img && String(img.dataset.src || '').includes('gd-tape');   // 🩹 테이프는 조금만 걸쳐도 붙어요 · ✂️ 손으로 조금 삐뚤게 자른 조각이 살짝 넘어간 건 괜찮아요 (도련 10-19)
                if (nL && nR && (isTape || Math.min(nL, nR) >= Math.max(4, (nL + nR) * .15))) link.push(el);
                if (holes.some(o => [[0, 0], ...[...Array(8)].map((_, i) => [Math.cos(i * Math.PI / 4) * .85, Math.sin(i * Math.PI / 4) * .85])].some(([a, b]) => { const p = bdLocal(el, o.x + a * o.r, o.y + b * o.r); return p && bdSolid(el, p); }))) cover.push(el);
                if (isTape) {   // 🩹 테이프 끝이 종이 밖(책상)으로 (두 쪽 사이 틈은 책상이 아니에요 · bdTapeLinks 와 같게)
                    const hit = []; for (let i = 0; i <= 16; i++) { const p = at(-w + 2 * w * i / 16, 0); hit.push(bdSheetHas(L, p) || bdSheetHas(R, p)); }
                    const f = hit.indexOf(true), z = hit.lastIndexOf(true); if (f > 0 || (z >= 0 && z < 16)) desk.push(el);
                }
            });
            if (link.length) return { k: 'link', els: link };
            if (cover.length) return { k: 'cover', els: cover };
            if (desk.length) return { k: 'desk', els: desk };
            return null;
        }
        let bdWhyT = 0;
        function bdWhySay(t) {                                                  // 📥 못 끼우는 이유 · 화면 가운데
            let m = document.getElementById('bdWhy'); if (!m) { m = document.createElement('div'); m.id = 'bdWhy'; m.className = 'bd-why'; document.body.appendChild(m); }
            m.textContent = t; rePop(m, 'on');
            clearTimeout(bdWhyT); bdWhyT = setTimeout(() => m.classList.remove('on'), 2200);
        }
        function bdBack() {                                                     // 📥 두 쪽이 제자리로 돌아가 링에 끼워지고 표지 · 링 · 집게가 다시
            const ip = document.getElementById('innerPage'); if (!bdFree || bdBusy || !ip) return;
            const why = bdBlock();
            if (why) {                                                          // 걸린 꾸밈이 빨갛게 깜박이고 이유가 가운데
                why.els.forEach(el => { rePop(el, 'bd-bad'); setTimeout(() => el.classList.remove('bd-bad'), 1300); });
                bdWhySay(BD_WHY[why.k]); return;
            }
            bdBusy = true; bdFreeSel(null);
            const st = ['l', 'r'].map(x => { const h = bdFree.sh[x]; return { h, x: h.x, y: h.y, r: h.r }; }), t0 = performance.now();
            const step = now => {
                const k = Math.min(1, (now - t0) / 600), e = 1 - Math.pow(1 - k, 3);
                if (bdFree) { st.forEach(o => { o.h.x = o.x * (1 - e); o.h.y = o.y * (1 - e); o.h.r = o.r * (1 - e); }); bdFreeApply(); }
                if (k < 1) { requestAnimationFrame(step); return; }
                bdFreePut(null); bdPut(2); bdBusy = false; bdStepEnd(); bdSync();
            };
            requestAnimationFrame(step);
        }
        let bdFree = null;                                                      // { k : 배율, sh : { l, r }, sel, d : 끄는 중 }
        function bdFreeOn(fs) {
            const ip = document.getElementById('innerPage'), cv = document.getElementById('canvasArea'), bk = document.getElementById('diaryBook'); if (!ip || !cv || !bk || bdFree) return;
            const ir = (window.dyRect ? dyRect(ip) : ip.getBoundingClientRect()), k = ir.width / (ip.offsetWidth || ir.width) || 1, cr = (window.dyRect ? dyRect(cv) : cv.getBoundingClientRect());   // 🔄 돌린 다이어리 (js/page.js)
            const ox = (cr.left - ir.left) / k, oy = (cr.top - ir.top) / k, W = cv.offsetWidth, H = cv.offsetHeight, cqw = bk.offsetWidth / 100, gh = bdGh(), mk = H / ((dyMmOf() || [0, 148])[1]), sw = W / 2 - gh;   // mk = 화면 1mm
            const cs = getComputedStyle(cv);
            const bgPos = off => cs.backgroundPosition.split(',').map(p => { const [x, y] = p.trim().split(/\s+/); return `calc(${x} - ${off}px) ${y || '0px'}`; }).join(', ');
            bdFree = { k, sh: {}, sel: null, d: null };
            ['l', 'r'].forEach(side => {
                const x = side === 'l' ? 0 : W - sw, el = document.createElement('div');
                el.className = 'bd-sheet ' + side;
                Object.assign(el.style, { left: (ox + x) + 'px', top: oy + 'px', width: sw + 'px', height: H + 'px', backgroundColor: cs.backgroundColor, backgroundImage: cs.backgroundImage, backgroundSize: cs.backgroundSize, backgroundRepeat: cs.backgroundRepeat, backgroundPosition: bgPos(x) });
                el.innerHTML = '<b class="bd-rot tl"></b><b class="bd-rot tr"></b><b class="bd-rot bl"></b><b class="bd-rot br"></b>';
                ip.insertBefore(el, cv);
                const hl = document.createElement('div'); hl.className = 'bd-hl ' + side;   // 🕳️ 구멍만 꾸밈 위에 (스티커째 뚫린 것처럼 · 종이와 같이 옮겨지고 돌아가요)
                Object.assign(hl.style, { left: el.style.left, top: el.style.top, width: el.style.width, height: el.style.height });
                ip.insertBefore(hl, cv.nextSibling);
                bdFree.sh[side] = { el, hl, x: 0, y: 0, r: 0, cx: ox + x + sw / 2, cy: oy + H / 2 };
            });
            const hm = ip.classList.contains('dy-bh') ? 4095 : gdHoleMask();        // 6공 자리 (뚫은 구멍은 보이고 · 안 뚫은 자리는 🕳️ 펀칭기가 찾아요)
            const hy = window.bookHoles ? bookHoles((dyMmOf() || [0, 148])[1], 'ring') : null;   // 🕳️ 구멍 자리 = 실제 규격 (js/book.js · .dy-holes 와 같아요)
            ['l', 'r'].forEach(side => [7.5, 16.5, 25.5, -24.9, -15.9, -6.9].forEach((t, j) => {
                const i = (side === 'l' ? 0 : 6) + j, d = document.createElement('i'), s2 = 2.4 * cqw;
                d.className = 'bd-hole' + ((hm >> i & 1) ? ' on' : ''); d.dataset.i = i;
                Object.assign(d.style, { left: ((side === 'l' ? sw - 4.5 * mk : 4.5 * mk) - s2 / 2) + 'px', top: ((hy ? hy[j] * mk : t > 0 ? t * cqw : H + t * cqw) - s2 / 2) + 'px', width: s2 + 'px', height: s2 + 'px' });
                bdFree.sh[side].hl.appendChild(d);
            }));
            if (fs) ['l', 'r'].forEach((x, j) => { const h = bdFree.sh[x]; h.x = (+fs[j * 3] || 0) * cqw; h.y = (+fs[j * 3 + 1] || 0) * cqw; h.r = +fs[j * 3 + 2] || 0; });
            const bb = document.createElement('button'); bb.type = 'button'; bb.className = 'bd-back'; bb.tabIndex = -1; bb.innerHTML = '📥<small>바인더</small>';
            (ip.querySelector('.page-header') || ip).appendChild(bb);           // 위 날짜바 오른쪽 끝 (도련 10-19)
            ip.classList.add('dy-free'); bdFreeApply();
        }
        function bdFreeOff() {
            const ip = document.getElementById('innerPage'); if (!bdFree) return;
            bdFree = null;
            if (!ip) return;
            ip.classList.remove('dy-free');
            ip.querySelectorAll('.bd-sheet, .bd-hl, .bd-back, .gd-slot').forEach(x => x.remove());
            ip.querySelectorAll('#canvasArea > .element-box, .page-dday').forEach(x => { x.style.removeProperty('translate'); x.style.removeProperty('rotate'); });
        }
        function bdFreeApply() {                                                // 그 쪽에 붙은 것들도 같이 (쪽 가운데를 축으로)
            const ip = document.getElementById('innerPage'), cv = document.getElementById('canvasArea'), bk = document.getElementById('diaryBook'); if (!bdFree || !ip || !cv || !bk) return;
            const cqw = bk.offsetWidth / 100, L = bdFree.sh.l, Rr = bdFree.sh.r;
            [L, Rr].forEach(sh => [sh.el, sh.hl].forEach(x => { x.style.translate = `${sh.x}px ${sh.y}px`; x.style.rotate = sh.r + 'deg'; }));
            const ox = cv.offsetLeft, oy = cv.offsetTop, gh = bdGh();          // #canvasArea 는 innerPage 안에 바로 · gh = 링 틈의 반 (도련 11-30 : 빠져 있어서 꺼낸 바인더 쪽을 옮기면 멈췄어요)
            const move = (el, sh, shift, bx, by) => {                         // bx · by : 그 꾸밈의 바탕 자리 (innerPage 기준)
                const o = getComputedStyle(el).transformOrigin.split(' ').map(parseFloat);
                const Ox = bx + el.offsetLeft + o[0], Oy = by + el.offsetTop + o[1];
                const a = sh.r * Math.PI / 180, c = Math.cos(a), sn = Math.sin(a), vx = Ox + shift - sh.cx, vy = Oy - sh.cy;
                const tx = vx * c - vy * sn + sh.cx - Ox + sh.x, ty = vx * sn + vy * c + sh.cy - Oy + sh.y;
                el.style.translate = `${tx}px ${ty}px`; el.style.rotate = sh.r + 'deg';
            };
            cv.querySelectorAll(':scope > .element-box').forEach(el => {
                const r = el.classList.contains('bd-r'); move(el, r ? Rr : L, (r ? 1 : -1) * gh, ox, oy);
            });
            ip.querySelectorAll(':scope > .page-dday').forEach(el => move(el, L, 0, 0, 0));
        }
        function bdFreeSel(side) {
            if (!bdFree) return; bdFree.sel = side;
            ['l', 'r'].forEach(x => bdFree.sh[x].el.classList.toggle('sel', x === side));
        }
        function bdFreeBox(x, y) {                                              // 그 자리의 꾸밈 (스티커 · 🩹 바른 테이프 · 평소엔 종이처럼 못 눌러요)
            const cv = document.getElementById('canvasArea'); if (!cv) return null;
            cv.classList.add('bd-pick');
            try { const n = document.elementsFromPoint(x, y).find(n => n.closest && n.closest('#canvasArea > .element-box')); return n ? { box: n.closest('#canvasArea > .element-box'), rot: !!n.closest('.rot-zone') } : null; } finally { cv.classList.remove('bd-pick'); }
        }
        /* 🪡 링을 연 뒤에도 핀셋으로 꾸밈(스티커 · 🩹 테이프)을 (도련 10-18)
           - 톡 = 그 꾸밈 메뉴 (순서 · 삭제) · 끌기 = 옮기기 · 고른 꾸밈의 모서리(rot-zone)를 끌기 = 돌리기
           - 옮기고 돌린 쪽 위에서도 손가락 · 마우스를 그대로 따라와요 · 다른 쪽으로 넘어가면 그 쪽 것이 돼요 (보이는 자리 · 각도 그대로) */
        let bdBoxTap = null;
        const bdBoxC = el => { const b = el.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; };
        function bdPin(el, sd) {                                                // 📌 가운데 틈 근처(보이는 자리)에 놓이면 저장 자리로는 반대쪽 반이라 쪽이 바뀌어 튀어요 → 놓인 쪽을 기억 (그때만 · 저장 'bs')
            const cv = document.getElementById('canvasArea'); if (!cv || !el) return;
            const c = (parseFloat(el.dataset.posX) || 0) + el.offsetLeft + el.offsetWidth / 2;
            if ((c >= cv.offsetWidth / 2) !== (sd === 'r')) el.dataset.bs = sd; else delete el.dataset.bs;
        }
        window.bdPin = bdPin;
        window.bdAfterLoad = () => { const ip = document.getElementById('innerPage'); if (!ip || !ip.classList.contains('dy-bdl')) return; bdSides(); if (bdFree) bdFreeApply(); };   // 📄 장을 넘겨 불러온 꾸밈 (링을 연 채 저장된 장도 쪽 따라)
        function bdBoxPut(el, C, vis) {                                          // 화면 가운데 C · 보이는 각도 vis 로
            const sd = gdSide(C.x, C.y), m = gdCv(C.x, C.y, sd), x = m.x - el.offsetLeft - el.offsetWidth / 2, y = m.y - el.offsetTop - el.offsetHeight / 2, r = Math.round((vis - bdFree.sh[sd].r) * 10) / 10;
            el.dataset.posX = x; el.dataset.posY = y; el.dataset.rotation = r;
            el.style.transform = `translate(${x}px, ${y}px) scale(${el.dataset.scale || 1}) rotate(${r}deg)`;
            bdPin(el, sd); bdSides(); bdFreeApply();
        }
        window.addEventListener('pointermove', e => {
            const t = bdBoxTap; if (!t || t.id !== e.pointerId || !bdFree) return;
            if (!t.moved && !t.rot && Math.hypot(e.clientX - t.x, e.clientY - t.y) < 8) return;
            t.moved = true; t.box.classList.add('lifting');
            if (t.rot) bdBoxPut(t.box, t.c0, t.vis + (Math.atan2(e.clientY - t.c0.y, e.clientX - t.c0.x) - t.a0) * 180 / Math.PI);
            else bdBoxPut(t.box, { x: t.c0.x + e.clientX - t.x, y: t.c0.y + e.clientY - t.y }, t.vis);
        }, true);
        ['pointerup', 'pointercancel'].forEach(k => window.addEventListener(k, e => {
            const t = bdBoxTap; if (!t || t.id !== e.pointerId) return; bdBoxTap = null; bdEat = Date.now(); t.box.classList.remove('lifting');
            if (t.moved) { if (typeof saveData === 'function') saveData(false); return; }
            if (k === 'pointerup' && !t.rot && t.box.isConnected) { if (typeof selectElement === 'function') selectElement(t.box); if (window.tmOpenElem) tmOpenElem(t.box, e.clientX, e.clientY, e.pointerType !== 'mouse'); }
        }, true));
        function bdFreeDown(e) {
            if (!e.target.closest || !e.target.closest('#innerPage')) { bdFreeSel(null); return; }   // 창 · 메뉴 · 🗑 핀셋 뜯기 화면은 그대로
            const hb = window.gdTwz && gdTwz() && bdFreeBox(e.clientX, e.clientY);
            if (hb) {
                if (window.pinCome) pinCome(e.clientX, e.clientY);              // 🪡 저절로 (js/elements.js)
                e.preventDefault(); e.stopPropagation(); bdEat = Date.now();
                const box = hb.box, c0 = bdBoxC(box), sd = box.classList.contains('bd-r') ? 'r' : 'l';
                bdBoxTap = { id: e.pointerId, box, rot: hb.rot, x: e.clientX, y: e.clientY, c0, vis: (parseFloat(box.dataset.rotation) || 0) + bdFree.sh[sd].r, a0: Math.atan2(e.clientY - c0.y, e.clientX - c0.x), moved: false };
                return;
            }
            const sheet = e.target.closest && e.target.closest('.bd-sheet');
            if (!sheet) { bdFreeSel(null); return; }                          // 다른 곳 = 풀기 (날짜바 끌기 · 넘기기는 그대로)
            e.preventDefault(); e.stopPropagation(); bdEat = Date.now();
            const side = sheet.classList.contains('l') ? 'l' : 'r', sh = bdFree.sh[side];
            const tp = bdTapeLinks(), grp = tp.link ? ['l', 'r'] : [side], pins = [];   // 🩹 양면테이프 : 두 쪽에 걸치면 한 장처럼 · 종이 밖(책상)에 걸치면 그 자리가 축
            grp.forEach(x => tp.pin[x].forEach(p => { if (!pins.some(q => Math.hypot(q.x - p.x, q.y - p.y) < 6)) pins.push(p); }));
            bdFreeSel(side); if (tp.link) ['l', 'r'].forEach(x => bdFree.sh[x].el.classList.add('sel'));
            const rot = e.target.classList.contains('bd-rot'), S = gdTo(e.clientX, e.clientY);
            const st = grp.map(x => ({ sh: bdFree.sh[x], x: bdFree.sh[x].x, y: bdFree.sh[x].y, r: bdFree.sh[x].r }));
            const P = pins.length === 1 ? pins[0] : { x: st.reduce((a, o) => a + o.sh.cx + o.x, 0) / st.length, y: st.reduce((a, o) => a + o.sh.cy + o.y, 0) / st.length };   // 돌리는 축 : 테이프 축 · 없으면 (묶인) 종이 가운데
            bdFree.d = { id: e.pointerId, sh, side, rot, x: e.clientX, y: e.clientY, S, st, P, pin: pins.length, a0: Math.atan2(S.y - P.y, S.x - P.x), moved: false };
            st.forEach(o => o.sh.el.classList.add('lift'));
        }
        /* 🩹 양면테이프가 실제처럼 (도련 10-18 · ✋ 수동 링을 연 뒤) : 테이프가 어디에 걸쳤는지를 누르는 순간 봐요
           - 두 쪽에 걸침 = 두 쪽이 한 장처럼 (어느 쪽을 잡아도 같이 옮겨지고 같이 돌아요)
           - 종이와 종이 밖(책상)에 걸침 = 그 테이프 가운데가 축 → 끌면 축을 중심으로 끄는 쪽으로 돌기만 해요 · 축이 두 곳 이상이면 꽉 잡혀서 안 움직여요
           - 핀셋으로 테이프를 떼면 다시 자유롭게 */
        function bdSheetHas(sh, p) {                                            // 그 자리가 이 쪽 종이 위인지 (다이어리 자리)
            const el = sh.el, l = parseFloat(el.style.left), t = parseFloat(el.style.top), w = el.offsetWidth, h = el.offsetHeight;
            const a = -sh.r * Math.PI / 180, vx = p.x - sh.cx - sh.x, vy = p.y - sh.cy - sh.y;
            const bx = vx * Math.cos(a) - vy * Math.sin(a) + sh.cx, by = vx * Math.sin(a) + vy * Math.cos(a) + sh.cy;
            return bx >= l && bx <= l + w && by >= t && by <= t + h;
        }
        function bdTapeLinks() {
            const out = { link: false, pin: { l: [], r: [] } }; if (!bdFree) return out;
            document.querySelectorAll('#canvasArea > .element-box').forEach(el => {
                const img = el.querySelector(':scope > img'); if (!img || !String(img.dataset.src || '').includes('gd-tape')) return;
                const side = el.classList.contains('bd-r') ? 'r' : 'l', b = el.getBoundingClientRect(), c = gdTo(b.left + b.width / 2, b.top + b.height / 2);
                const a = ((parseFloat(el.dataset.rotation) || 0) + bdFree.sh[side].r) * Math.PI / 180, hl = img.offsetWidth * (parseFloat(el.dataset.scale) || 1) / 2;
                const on = { l: false, r: false, out: false }, hit = [], N = 16;
                for (let i = 0; i <= N; i++) {
                    const t = -hl + 2 * hl * i / N, p = { x: c.x + Math.cos(a) * t, y: c.y + Math.sin(a) * t }, L = bdSheetHas(bdFree.sh.l, p), R = bdSheetHas(bdFree.sh.r, p);
                    if (L) on.l = true; if (R) on.r = true; hit.push(L || R);
                }
                const f = hit.indexOf(true), z = hit.lastIndexOf(true);
                on.out = f > 0 || (z >= 0 && z < N);                             // 종이 밖(책상) = 테이프 끝이 종이를 벗어난 곳만 (두 쪽 사이 틈은 책상이 아니에요)
                if (on.l && on.r) out.link = true;
                if (on.out) ['l', 'r'].forEach(x => { if (on[x]) out.pin[x].push(c); });
            });
            return out;
        }
        window.addEventListener('pointermove', e => {
            const d = bdFree && bdFree.d; if (!d || d.id !== e.pointerId) return;
            if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 6) return;   // 살짝 톡 = 메뉴
            d.moved = true;
            if (d.pin > 1) { if (!d.stuck) { d.stuck = 1; d.st.forEach(o => { rePop(o.sh.el, 'stuck'); }); } return; }   // 🩹 축이 두 곳 이상 = 꽉 잡혀서 안 움직여요 (살짝 버티기만)
            const Q = gdTo(e.clientX, e.clientY);
            if (d.rot || d.pin) {                                               // 돌리기 (축 = 테이프 · 없으면 종이 가운데)
                let da = Math.atan2(Q.y - d.P.y, Q.x - d.P.x) - d.a0; const c = Math.cos(da), sn = Math.sin(da);
                d.st.forEach(o => {
                    const vx = o.sh.cx + o.x - d.P.x, vy = o.sh.cy + o.y - d.P.y;
                    o.sh.x = d.P.x + vx * c - vy * sn - o.sh.cx; o.sh.y = d.P.y + vx * sn + vy * c - o.sh.cy; o.sh.r = o.r + da * 180 / Math.PI;
                });
            } else d.st.forEach(o => { o.sh.x = o.x + Q.x - d.S.x; o.sh.y = o.y + Q.y - d.S.y; });
            bdFreeApply();
        }, true);
        ['pointerup', 'pointercancel'].forEach(t => window.addEventListener(t, e => {
            const d = bdFree && bdFree.d; if (!d || d.id !== e.pointerId) return;
            bdFree.d = null; d.st.forEach(o => o.sh.el.classList.remove('lift'));
            if (d.moved) bdFreeSave();
            if (!d.moved && !d.rot && e.type === 'pointerup') bdFreeMenu(e, d.side);   // 쪽을 톡 = 그 쪽에 빈 곳 메뉴 (펜꽂이 · 필통 … · 도련 10-18)
        }, true));
        function bdFreeMenu(e, side) {
            if (!window.tmOpen) return;
            tmOpen({ clientX: e.clientX, clientY: e.clientY });
            const ip = document.getElementById('innerPage'), cv = document.getElementById('canvasArea'), bk = document.getElementById('diaryBook');
            if (!bdFree || typeof tmAnchor === 'undefined' || !tmAnchor || !ip || !cv || !bk) return;
            const sh = bdFree.sh[side], ir = (window.dyRect ? dyRect(ip) : ip.getBoundingClientRect()), k = bdFree.k, [ex, ey] = window.dyIn ? dyIn(e.clientX, e.clientY) : [e.clientX, e.clientY];   // 🔄   // 옮기고 돌린 쪽 위 자리 → 그 쪽의 원래 자리 (고른 게 그 쪽 눌린 자리에 놓이게)
            const vx = (ex - ir.left) / k - sh.cx - sh.x, vy = (ey - ir.top) / k - sh.cy - sh.y, a = -sh.r * Math.PI / 180;
            const px = vx * Math.cos(a) - vy * Math.sin(a) + sh.cx, py = vx * Math.sin(a) + vy * Math.cos(a) + sh.cy;
            tmAnchor.x = px - cv.offsetLeft - (side === 'r' ? 1 : -1) * bdGh(); tmAnchor.y = py - cv.offsetTop;
        }

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['bdfree'] = true;
