/* 말랑달콤 다이어리 - js/pencup.js
   ✏️ 펜꽂이 : 뽑기 · 꽂기 · 손에 든 필기구 · 책상에 여러 개 꺼내기
   쓰는 부품 : draw · penmemo · space · deskgd · dyturn · pencase · gdhand */

        /* ---------- ✏️ 펜꽂이 (모든 기기 · 수첩 · 고르는 창 모드 공통 · 아래 펜 창은 10-22 없앰 · 도련)
           - 예쁜 펜꽂이에 색연필 · 형광펜 · 지우개가 섞여 꽂혀 있어요 → 옆으로 끌면 비켜나고, 위로 쭉 끌면 쏙 뽑혀요
           - 뽑으면 펜꽂이는 오른쪽 아래 구석의 작은 펜꽂이가 되고, 뽑은 필기구만 손에 들려요
           - 쓰면 연필심(지우개는 바닥)이 손가락 · 마우스가 닿은 바로 그 자리를 따라가요
           - 필기구를 꾹 누르면 집어 들어 옮겨요 → 작은 펜꽂이에 꽂으면 ✓ 완료 · 화면 밖으로 던지면 '지울까요?'
           - 작은 펜꽂이를 톡 눌러도 꽂혀요 ---------- */
        const PC_ANG = -145;                               // 들고 있는 필기구 기울기 (연필심이 왼쪽 아래 · 몸통은 오른쪽 위)
        const pcS = { tools: [], held: null, tip: null, carry: null, press: null, drag: null, z: 10 };
        const pcSvg = o => o.id && window.gdPicSvg ? gdPicSvg(o.id) : '';
        const pcTipOf = o => o.tip;                                             // 그림 안 닿는 점 = 쓰는끝 (크기 상자 안 · js/gdpic.js gdPicTip)
        const pcList = () => spCup() || (window.pkCupList ? pkCupList() : []);          // 👝 보관함에서 고른 것만 (js/pencase.js · 🧁 상품 필기구 · 색 = 그 상품 색)
        function pcBuild() {
            let r = drq('pcRoom'); if (r) return r;
            r = document.createElement('div'); r.id = 'pcRoom'; r.className = 'pc-room'; r.hidden = true;
            r.innerHTML = `<div class="pc-cup" id="pcCup"><p class="pc-hint">도구를 골라 <b>위로 쏙</b> 뽑아요 · 옆으로 밀면 비켜나요</p>`
                + `<button type="button" class="pc-x win-x" aria-label="닫기">✕</button>`
                + `<div class="pc-back"></div><div class="pc-tools" id="pcTools"></div><div class="pc-front"><i></i><button type="button" class="pc-box" aria-label="보관함 열기 (꽂을 필기구 고르기)"><small>색연필 · 형광펜 · 지우개</small><b>♡ 필기구 보관함</b><em>👆 눌러서 열기 ›</em></button></div></div>`
                + `<div class="pc-held" id="pcHeld" hidden></div><p class="pc-tipnote" id="pcTipNote" hidden>다 쓰면 손에 든 것을 꾹 집어 <b>구석 펜꽂이</b>에 꽂아요 ✏️</p>`
                + `<button type="button" class="pc-mini" id="pcMini" hidden aria-label="펜꽂이 (꽂으면 완성)"><span class="pc-mini-tops">${pcList().slice(0, 3).map(o => `<i>${pcSvg(o)}</i>`).join('')}</span><span class="pc-mini-cup"></span></button>`;
            document.body.appendChild(r);
            r.querySelector('.pc-box').onclick = () => { if (pcS.held || !spKeep()) return; if (UI.desk() && window.dkwTrayOpen) { dkwTrayOpen(); return; } if (window.openPencase) openPencase(); };   // 🪑 책상 = 서랍장 문구함 서랍 (js/deskgd.js)   // 👝 보관함 : 꽂을 필기구 고르기 (js/pencase.js · 닫으면 다시 꽂아요)
            r.querySelector('.pc-x').onclick = () => { if (pcS.memo) pcMemoSkip(); else penClose(); };
            drq('pcHeld').addEventListener('pointerdown', e => {               // ✏️ 내려놓은 필기구를 톡 = 다시 들기 (다른 문구는 내려놔요 · 끌면 그대로 따라와요)
                const o = pcS.laid; if (!o || e.button > 0) return;
                e.preventDefault(); e.stopPropagation();
                const h = drq('pcHeld'); pcS.laid = null; h.classList.remove('laid');
                penWake(false);
                pcS.held = o; dw.tool = o.tool; if (o.tool !== 'erase') dw.color[o.tool] = o.color; dw.w[o.tool] = o.w; penSetTool(o.tool);
                pcS.carry = { id: e.pointerId, off: [0, 0] }; h.classList.add('carry'); pcHeldAt(e.clientX, e.clientY);   // 집은 자리에 연필심 (다시 바로 든 모양으로)
                window.toolGlow && toolGlow(h);
                buzz(10);
            });
            const mini = drq('pcMini');
            mini.onclick = () => { if (pcS.mini && pcS.mini.up) { pcS.mini = null; return; } if (pcS.held) pcPutBack(); else if (pcS.laid) { pcS.laid = null; drq('pcHeld').classList.remove('laid'); pcPutBack(); } else if (pcS.memo) pcMemoEnd(); else penDone(); };   // ✏️ 내려놓은 필기구도 쏙 빨려 들어가며 끝 (도련 10-21)   // 손이 비어 있으면 톡 = 끝
            mini.addEventListener('pointerdown', e => { pcS.mini = null; if (pcS.held || pcS.memo || e.button > 0) return; pcS.mini = { id: e.pointerId, y: e.clientY, up: false }; });
            mini.addEventListener('pointermove', e => { const m = pcS.mini; if (m && m.id === e.pointerId && !m.up && m.y - e.clientY > 30) { m.up = true; pcReopen(); } });
            return r;
        }
        /* 페이지 가운데 길쭉한 펜꽂이 · 작은 펜꽂이는 페이지 오른쪽 아래 (하단 메뉴 밖으로 안 나가게) */
        function pcLayout() {
            const pg = spPage(), cup = drq('pcCup'), mini = drq('pcMini'), note = drq('pcTipNote'); if (!pg || !cup) return;
            const r = spRect(), cw = cup.offsetWidth, ch = cup.offsetHeight;   // 📱 폰 = 보이는 오른쪽 쪽 가운데
            cup.style.left = Math.round(r.left + r.width / 2 - cw / 2) + 'px';
            cup.style.top = Math.round(Math.max(8, r.top + r.height / 2 - ch / 2 + 10)) + 'px';
            const vv = window.visualViewport, bot = Math.min(r.bottom, vv ? vv.offsetTop + vv.height : innerHeight);   // 📱 자판이 올라오면 그 위로
            if (mini) { mini.style.left = Math.round(r.right - (mini.offsetWidth || 62) - 12) + 'px'; mini.style.top = Math.round(bot - (mini.offsetHeight || 84) - 12) + 'px'; }   // 🪑 책상 펜꽂이 모양이면 그 크기
            if (note) { note.style.right = Math.round(innerWidth - r.right + 10) + 'px'; note.style.top = Math.round(bot - 84 - 22) + 'px'; }
        }
        addEventListener('resize', () => { const r = drq('pcRoom'); if (r && !r.hidden) pcLayout(); });
        if (window.visualViewport) visualViewport.addEventListener('resize', () => { const r = drq('pcRoom'); if (r && !r.hidden) { pcLayout(); if (pcS.memo) mfAim(); } });
        function pcPlace(o) {
            const lift = o.lift || 0, a = o.a * (1 - Math.min(1, lift / 90));
            o.el.style.transform = `translate(${o.x}px, ${o.y - lift}px) rotate(${a}deg)`;   // 펜꽂이 바닥이 돌아가는 점
        }
        function pcOpen(memo) {
            const r = pcBuild(); r.hidden = false;
            requestAnimationFrame(pcLayout);
            Object.assign(pcS, { held: null, tip: null, carry: null, press: null, drag: null, memo: memo || null });
            r.querySelector('.pc-hint').innerHTML = '도구를 골라 <b>위로 쏙</b> 뽑아요 · 옆으로 밀면 비켜나요';
            const cup = drq('pcCup'); cup.classList.remove('gone'); cup.style.transform = '';
            drq('pcHeld').hidden = true; drq('pcMini').hidden = true; drq('pcTipNote').hidden = true;
            pcFill();
        }
        window.pcRefill = () => {                          // 👝 보관함에서 바꾸면 다시 꽂아요
            const r = drq('pcRoom');
            if (r && !r.hidden && !pcS.held) pcFill();
        };
        function pcFill() {                                // 펜꽂이에 필기구 꽂기 (👝 보관함에서 바꾸면 다시 꽂아요)
            const box = drq('pcTools'); box.textContent = '';
            const L = pcList().slice();                       // 👝 보관함에서 고른 것 (색연필 · 형광펜 · 지우개 · ✂️ 칼 · 📏 자는 🗄️ 문구함에서)
            const n = L.length;
            pcS.tools = L.map((o, i) => {
                const el = document.createElement('div'); el.className = 'pc-tool' + (o.tool === 'erase' ? ' er' : ''); el.innerHTML = pcSvg(o);
                const sv = el.querySelector('svg'); if (sv && o.tool !== 'erase') sv.setAttribute('preserveAspectRatio', 'none');   // 실제처럼 길쭉하게
                o.el = el; o.x = Math.round(-76 + i * 152 / Math.max(1, n - 1)); o.a = o.x * .17 + (i % 3 - 1) * 1.5; o.y = -((i * 7) % 3 * 14) + (o.tool === 'hi' ? 12 : 0); o.lift = 0;   // 넓은 통에 부채꼴로 기대어요 (윗부분이 넉넉히 벌어져 고르기 쉬워요)
                el.style.zIndex = o.tool === 'erase' ? 3 : i % 2 ? 2 : 1;   // 짧은 지우개는 앞쪽에
                pcPlace(o); box.appendChild(el); pcBindTool(o);
                return o;
            });
        }
        function pcBindTool(o) {
            const el = o.el;
            el.addEventListener('pointerdown', e => {
                if (pcS.held || e.button > 0) return;
                e.preventDefault(); e.stopPropagation();
                try { el.setPointerCapture(e.pointerId); } catch (er) {}
                pcS.drag = { o, id: e.pointerId, x: e.clientX, y: e.clientY, x0: o.x, a0: o.a };
                el.classList.add('grab'); el.style.zIndex = ++pcS.z;
            });
            el.addEventListener('pointermove', e => {
                const d = pcS.drag;
                if (pcS.carry && pcS.carry.id === e.pointerId) { pcCarryMove(e); return; }   // 뽑은 채 그대로 끌고 있어요
                if (!d || d.o !== o || d.id !== e.pointerId) return;
                const dx = e.clientX - d.x, dy = e.clientY - d.y;
                o.x = Math.max(-90, Math.min(90, d.x0 + dx)); o.a = Math.max(-16, Math.min(16, d.a0 + dx * .15));   // 옆으로 밀면 비켜나요
                o.lift = Math.max(0, -dy);
                pcPlace(o);
                if (o.lift > 110) pcPick(o, e);                                  // 위로 쭉 → 쏙 뽑혀요
            });
            const up = e => {
                if (pcS.carry && pcS.carry.id === e.pointerId) { pcCarryEnd(e); return; }
                const d = pcS.drag; if (!d || d.o !== o || d.id !== e.pointerId) return;
                pcS.drag = null; el.classList.remove('grab'); o.lift = 0; pcPlace(o);   // 덜 뽑으면 다시 쏙 들어가요
            };
            el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
        }
        /* 뽑기 : 펜꽂이는 구석의 작은 펜꽂이로 · 뽑은 필기구만 손에 */
        function pcPick(o, e) {
            if (dw.on) penWake(false);                                         // ✏️ 쉬다가 다시 뽑으면 다른 문구는 내려놔요
            pcS.drag = null; o.el.classList.remove('grab'); o.el.style.visibility = 'hidden';
            pcS.held = o;
            pcShrink();
            if (pcS.memo) mhlApply(pcS.memo, o);                                 // 📝 메모 : 고른 필기구로 글씨 모양이 바로 바뀌어요
            else { dw.tool = o.tool; if (o.tool !== 'erase') dw.color[o.tool] = o.color; dw.w[o.tool] = o.w; penSetTool(o.tool); }
            const h = drq('pcHeld'); h.innerHTML = pcSvg(o); h.style.width = o.box[0] + 'px'; h.style.height = o.box[1] + 'px'; h.hidden = false; h.classList.add('carry');   // 📐 상품 크기
            pcS.carry = { id: e.pointerId, off: [0, 0] };                         // 뽑은 손 그대로 들고 있어요 (연필심 = 손가락)
            pcHeldAt(e.clientX, e.clientY);
            if (window.toolGlow) toolGlow(h);                                  // ✨ 뽑는 순간 한 번 반짝
            buzz(12);
            const note = drq('pcTipNote'); note.hidden = false; clearTimeout(pcS.noteTm);
            note.innerHTML = pcS.memo ? '이제 글을 써요 · 다 쓰면 <b>구석 펜꽂이</b>을 톡 ✏️' : '다 쓰면 손에 든 것을 꾹 집어 <b>구석 펜꽂이</b>에 꽂아요 ✏️'; pcS.noteTm = setTimeout(() => { note.hidden = true; }, 4200);
        }
        /* 펜꽂이가 구석 작은 펜꽂이 자리로 쏙 줄어요 (손이 차면) */
        function pcShrink() {
            const cup = drq('pcCup'); if (!cup || cup.classList.contains('gone')) return;
            drq('pcMini').hidden = false; pcLayout();
            const cr = cup.getBoundingClientRect(), mr = drq('pcMini').getBoundingClientRect();
            cup.style.transform = `translate(${mr.left + mr.width / 2 - (cr.left + cr.width / 2)}px, ${mr.bottom - cr.bottom}px) scale(.22)`;
            cup.classList.add('gone');
        }
        /* 구석 펜꽂이를 위로 밀면 다시 커져요 (손이 비어 있을 때 · 필기구를 더 뽑으려고) */
        function pcReopen() {
            const cup = drq('pcCup'); if (!cup || pcS.held) return;
            if (dw.rest) penWake(false);
            if (pcS.laid) pcStow();                                            // 내려놓은 필기구는 펜꽂이에 다시 꽂아요
            drq('pcMini').hidden = true; drq('pcTipNote').hidden = true;
            cup.classList.remove('gone'); cup.style.transform = '';
        }
        function pcHeldAt(x, y, da) {
            const h = drq('pcHeld'); if (!h || !pcS.held) return;
            const t = pcTipOf(pcS.held); pcS.tip = [x, y];
            h.style.transform = `translate(${x}px, ${y}px)${handFlip()} rotate(${PC_ANG + (da || 0)}deg) translate(${-t[0]}px, ${-t[1]}px)`;
        }
        /* 필기구 몸통 위인지 (연필심 쪽 20px 은 빼요 → 쓰기) */
        function pcOnBody(x, y) {
            if (!pcS.held || !pcS.tip) return false;
            const a = PC_ANG * Math.PI / 180, ux = -Math.sin(a) * (handLeft() ? -1 : 1), uy = Math.cos(a), t = pcTipOf(pcS.held);
            const px = x - pcS.tip[0], py = y - pcS.tip[1], along = px * ux + py * uy, across = Math.abs(px * uy - py * ux);
            return along > 22 + (t[1] - 2) && along < pcS.held.box[1] - t[1] && across < pcS.held.box[0] / 2 + 3;
        }
        const pcOverMini = (x, y) => { const m = drq('pcMini'); if (!m || m.hidden) return false; const r = m.getBoundingClientRect(); return x > r.left - 16 && x < r.right + 16 && y > r.top - 24 && y < r.bottom + 16; };
        function pcCarryMove(e) {
            const c = pcS.carry; pcHeldAt(e.clientX + c.off[0], e.clientY + c.off[1]);
            drq('pcMini').classList.toggle('over', pcOverMini(e.clientX, e.clientY));
        }
        function pcCarryEnd(e) {
            const x = e.clientX, y = e.clientY;
            pcS.carry = null; drq('pcHeld').classList.remove('carry'); drq('pcMini').classList.remove('over');
            if (e.type !== 'pointercancel' && pcOverMini(x, y)) { pcPutBack(); return; }                 // 🖊️ 꽂으면 완료
            if (x < 6 || y < 6 || x > innerWidth - 6 || y > innerHeight - 6) { pcThrow(); return; }        // 화면 밖으로 휙
            if (pcS.memo) mfWrite();                                                                        // 📝 메모 : 손을 떼면 바로 써요 (자판이 올라와요)
            else if (pcDesk()) penRest();                                                                   // 🪑 책상 = 꾹 집어 옮겨 놓으면 그 자리에 내려놔요 (도련 11-03)
        }
        /* 꾹 누르면 집어 들기 (그냥 쓰려고 누른 건 그대로 써져요) */
        document.addEventListener('pointerdown', e => {
            if (!(dw.on || pcS.memo) || !pcS.held || pcS.carry || !pcOnBody(e.clientX, e.clientY)) return;
            const p = pcS.press = { id: e.pointerId, x: e.clientX, y: e.clientY };
            p.tm = setTimeout(() => {
                if (pcS.press !== p) return;
                pcS.press = null;
                if (dw.cur) { dw.cur = null; penRender(); }                       // 누르는 사이 찍힌 점은 지워요
                if (dw.erasing) { dw.erasing = false; if (!dw.erased) dw.hist.pop(); penRing(null); }
                pcS.carry = { id: p.id, off: [pcS.tip[0] - p.x, pcS.tip[1] - p.y] };
                drq('pcHeld').classList.add('carry');
                buzz(10);
            }, 320);
        }, true);
        document.addEventListener('pointermove', e => {
            const p = pcS.press; if (p && p.id === e.pointerId && Math.hypot(e.clientX - p.x, e.clientY - p.y) > 8) { clearTimeout(p.tm); pcS.press = null; }
            if (pcS.carry && pcS.carry.id === e.pointerId) { e.preventDefault(); pcCarryMove(e); }
        }, true);
        const pcDocUp = e => {
            const p = pcS.press; if (p && p.id === e.pointerId) { clearTimeout(p.tm); pcS.press = null; }
            if (pcS.carry && pcS.carry.id === e.pointerId) pcCarryEnd(e);
        };
        document.addEventListener('pointerup', pcDocUp, true); document.addEventListener('pointercancel', pcDocUp, true);
        /* 작은 펜꽂이에 쏙 꽂고 ✓ 완료 */
        function pcPutBack() {
            const h = drq('pcHeld'), m = drq('pcMini').getBoundingClientRect();
            pcS.held = null; pcS.press = null; pcS.carry = null;
            h.classList.add('in'); h.style.transform = `translate(${m.left + m.width / 2}px, ${m.top + 6}px) rotate(-180deg) translate(-15px, -2px) scale(.35)`;
            buzz(8);
            setTimeout(() => { h.classList.remove('in'); if (pcS.memo) pcMemoEnd(); else penDone(); }, 280);
        }
        function pcThrow() {
            if (pcS.memo) { pcMemoEnd(); return; }                               // 📝 메모 : 쓴 글은 그대로
            if (!dw.strokes.length) { penClose(); return; }
            showMsg('쓴 것을 모두 지울까요?', true).then(ok => { if (ok) penClose(); else pcHeldAt(innerWidth / 2, innerHeight / 2); });
        }
        function pcClose() {
            const r = drq('pcRoom'); if (r) r.hidden = true;
            pcS.held = null; pcS.laid = null; pcS.carry = null; pcS.press = null; pcS.drag = null;
            const h = drq('pcHeld'); if (h) h.classList.remove('laid', 'carry');
        }

        /* ---------- ✏️ 🪑 책상 : 필기구 여러 개 꺼내기 (도련 11-03 · 현실처럼) ----------
           손에는 하나 · 다른 필기구를 뽑거나 다른 문구를 들거나 꾹 집어 옮겨 놓으면 = 그 자리(페이지)에 놓여요 · 놓인 필기구 톡 = 다시 들기
           치우기 = 다이어리 아래 '↩ 꺼낸 문구 정리' (js/deskgd.js) · 앱을 다시 켜면 없어요 (저장하지 않아요) · 📱 폰은 예전 그대로 */
        const pcDesk = () => UI.desk() && spKeep();                         // 🏠 연습장에서는 책상에 놓지 않아요
        pcS.lay = [];                                                         // [{ id, el }] 페이지에 놓인 필기구
        function pcLayDown() {
            const o = pcS.held, h = drq('pcHeld'), ip = drq('innerPage'); if (!o || !h || !ip) return;
            const r = h.getBoundingClientRect(), ir = window.dyRect ? dyRect(ip) : ip.getBoundingClientRect(), k = ir.width / (ip.offsetWidth || 1) || 1;   // 🔄 돌린 다이어리 (js/page.js)
            const c0 = window.dyIn ? dyIn(r.left + r.width / 2, r.top + r.height / 2) : [r.left + r.width / 2, r.top + r.height / 2];
            const cx = (c0[0] - ir.left) / k, cy = (c0[1] - ir.top) / k, W = o.box[0], H = o.box[1];
            const el = document.createElement('div'); el.className = 'pc-lay'; el.dataset.id = o.id; el.innerHTML = pcSvg(o);
            Object.assign(el.style, { left: (cx - W / 2) + 'px', top: (cy - H / 2) + 'px', width: W + 'px', height: H + 'px', transform: `rotate(${(handLeft() ? 28 : -28) - (window.dyRot ? dyRot() : 0)}deg)` });
            ip.appendChild(el); pcS.lay.push({ id: o.id, el });
            pcS.held = null; pcS.laid = null; pcS.press = null; pcS.carry = null;
            h.hidden = true; h.classList.remove('carry', 'in', 'laid');
            if (window.dkwDeskSoon) dkwDeskSoon();
        }
        window.addEventListener('pointerdown', e => {                         // 놓인 필기구 톡 = 다시 들기 (그 자리에서)
            const el = e.target && e.target.closest && e.target.closest('#innerPage > .pc-lay'); if (!el || e.button > 0) return;
            e.preventDefault(); e.stopPropagation();
            const id = el.dataset.id; pcS.lay = pcS.lay.filter(x => x.el !== el); el.remove();
            if (window.gdLetGo) gdLetGo(); if (window.skLetGo) skLetGo();
            drawWith(id, e.clientX, e.clientY);
        }, true);
        /* ✋ 📔 다이어리모드 🖱 : 손에 든 필기구가 페이지 밖으로 = 공중에 떠서 마우스를 따라와요 (도련 11-12 · js/deskgd.js dkwAirOut) · 쓰는 중 · 꾹 집어 옮기는 중 · 구석 펜꽂이 위는 그대로 */
        addEventListener('pointermove', e => {
            if (document.body.classList.contains('pc-follow') && (e.pointerType !== 'mouse' || !pcS.held || pcS.carry || dw.rest || !(dw.svg && dw.svg.contains(e.target)))) document.body.classList.remove('pc-follow');   // 🖱 필기구가 안 따라오는 곳 = 화살표 다시
            if (e.pointerType !== 'mouse' || e.buttons || !pcS.held || pcS.carry || pcS.press || pcS.memo || dw.cur || dw.erasing || !pcDesk() || !window.dkwAirOut) return;
            const r = spRect(); if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) return;
            if (pcOverMini(e.clientX, e.clientY)) return;
            dkwAirOut(pcS.held.id, drq('pcHeld'));
        }, true);
        window.pcRectOf = id => { const h = drq('pcHeld'); if (pcS.held && pcS.held.id === id && h && !h.hidden) return h.getBoundingClientRect(); const L = pcS.lay.find(x => x.id === id && x.el.isConnected); return L ? L.el.getBoundingClientRect() : null; };   // ✋ 책상 = 다이어리를 접을 때 그 자리에서 떠요 (js/deskgd.js dkwFloatAll)
        window.pcOutIds = () => pcDesk() ? pcS.lay.filter(x => x.el.isConnected).map(x => x.id).concat(pcS.held && !pcS.memo ? [pcS.held.id] : []) : [];
        window.pcReturn = id => {                                              // ↩ 제자리로 (js/deskgd.js 꺼낸 문구 정리)
            pcS.lay.filter(x => x.id === id).forEach(x => x.el.remove()); pcS.lay = pcS.lay.filter(x => x.id !== id);
            if (pcS.held && pcS.held.id === id) { penFlush(); pcStow(); if (dw.on) penRest(); }
            if (window.dkwDeskSoon) dkwDeskSoon();
        };
        window.openDraw = openDraw; window.drawWith = drawWith; window.penClose = penClose; window.penDone = penDone; window.penOn = () => dw.on; window.penAttach = penAttach;
        document.addEventListener('pointerdown', e => { if (dw.on && e.target.closest && e.target.closest('.toolbar')) { penFlush(); } }, true);   // 🧭 하단 메뉴를 누르면 : 쓴 것만 페이지에 붙여요 · 필기구는 손에 그대로 (도련 10-21 · 🪟 고르는 창 모드는 ✓ 완료)

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['pencup'] = true;
