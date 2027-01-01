/* 말랑달콤 다이어리 - js/desktry.js
   🏪 적용해보기 : 가짜 빈 방에서 소품 써 보기
   쓰는 부품 : deskitem · deskcustom · desklights · deskskin · desk · desktape · deskview */

        /* 🏪 적용해보기 = 가상 빈 방 (도련 11-12 · 11-27 '가상틀에 책상만 가지고 오면 백업 · 저장 막기 · 되돌리기 안 해도 되잖아') : 샵에서 '쓰는 법 + 실제 크기'를 알고 받아요
             - 방 = 벽지 적용해보기와 같은 빈 방 하나 (js/deskskin.js dsRoom · 1920×1080 = 책상과 같은 크기 · 같은 맞춤) · 그 소품만 (📷 집게 사진 = 💡 전구줄과 함께)
             - 그림 = 책상과 같은 deskItemHtml · 기능 = 원래 함수 그대로 (dkItem 이 가상 소품도 찾아요 · 💡 불빛 · 🕰 시계 · 🎐 줄 · 🎀 테이프 칸 · 기계 창)
             - 가상 소품은 저장할 곳이 없어요 (dkPersist 가 건너뛰어요) · 내 책상 · 소품 목록은 그대로 · 닫으면 다 사라져요 */
        const DK_TRY_TIP = {
            app: '💿 컴퓨터에 끌어다 놓으면 설치돼요', computer: '💻 앱 카드를 설치하면 만들 수 있어요',
            tape: '🎀 테이프를 톡 하거나 끌어서 칸에 꽂아 보세요',
            machine: '✨ 기계를 톡 해서 만들어 보세요 (저장은 안 돼요)',
            peg: '📷 사진을 끌어 전구줄에 걸어 보세요',
            drawer: '🗄 서랍 · 문을 톡 해서 열어 보세요',
            view: '🧊 톡 해서 크게 보세요',                         // 한 줄 (도련 11-12 : 길면 안 읽어요)
            lights: '💡 줄 끝을 끌어 걸어 보세요',
            wall: '🧱 끌어서 벽에 걸어 보세요',
            flat: '🍭 책상 가운데 아래에 늘 깔려 있어요 (옮길 수 없어요)',
            desk: '🪑 끌어서 책상에 놓아 보세요'
        };
        const DT = { L: null };
        const dkTryItem = u => (DT.L && DT.L.find(o => o.u === u)) || null;
        const dkItem = u => DK.items.find(x => x.u === u) || dkTryItem(u);      // 🔎 소품 찾기 = 내 책상 + 가상 빈 방 (같은 기능이 둘 다에서 일해요)
        function deskTrial(id) {
            const c = dkCat(id); if (!c || !window.dsRoom) return false;
            deskTrialEnd();
            const L = [];
            if (c.kind === 'peg') {                                               // 📷 집게 사진 = 전구줄과 함께
                const lt = DESK_ITEMS.find(o => o.kind === 'lights');
                if (lt) L.push({ u: 'try-' + lt.id, id: lt.id, at: 'desk', x: lt.x, y: lt.y });
                L.push({ u: 'try-' + id, id, at: 'desk', x: lt ? Math.max(40, lt.x + 120) : c.x, y: lt ? Math.min(520, lt.y + 260) : c.y });   // 줄에서 조금 떨어진 곳 (끌어서 걸어 봐요)
            } else L.push({ u: 'try-' + id, id, at: 'desk', x: c.x, y: c.y });
            DT.L = L;
            const st = dsRoom('dk', deskTrialEnd);
            L.forEach(o => { st.insertAdjacentHTML('beforeend', deskItemHtml(dkCat(o.id), o)); dkTryWire(st.lastElementChild); });
            document.documentElement.classList.add('dk-trial');
            const tip = c.view ? DK_TRY_TIP.view : c.hold === 'tape' ? DK_TRY_TIP.tape : (c.slots || []).length && !(c.can || []).length ? DK_TRY_TIP.drawer : (c.can || []).some(f => ['label', 'camera', 'print'].includes(f)) ? DK_TRY_TIP.machine : DK_TRY_TIP[c.kind] || (c.flat ? DK_TRY_TIP.flat : c.wall ? DK_TRY_TIP.wall : DK_TRY_TIP.desk);
            dkTrialUi(true, tip);
            L.forEach(o => { if (window.dcApply) dcApply(o.u); }); deskTick(); if (window.dlPaint) dlPaint(); if (window.dktPaint) dktPaint();
            const u0 = 'try-' + id;
            setTimeout(() => { if (!dkTryItem(u0)) return;                         // ✨ 처음부터 기능 창이 떠 있어요 (버튼 없이 바로 써 봐요 · 도련 11-12)
                if (c.hold === 'tape' && window.dktTrial) dktTrial(true, u0);
                else if (window.dcTrialOpen) dcTrialOpen(u0, false, true); }, 350);
            return true;
        }
        function deskTrialEnd() {                                                 // ✕ (방 · js/deskskin.js dsTryOff) · 다시 열 때
            if (!DT.L) return;
            DT.L = null; dkTrialUi(false); document.documentElement.classList.remove('dk-trial');
            if (window.dktTrial) dktTrial(false); if (window.dcTrialOff) dcTrialOff();
            ['closeLabeler', 'closeDigicam', 'closeStickerPrinter', 'closeTablet'].forEach(f => { try { if (window[f]) window[f](); } catch (e) { console.warn(f, e); } });   // 🏪 시연에서 연 기계 · 태블릿도 같이 닫아요
            Object.keys(DK.art).forEach(u => { if (u.startsWith('try-')) delete DK.art[u]; });   // 🧹 시연 사진 = 메모리에서 지워요
            if (window.dsTryOff) dsTryOff();
            if (window.dlPaint) dlPaint();
        }
        /* 👆 가상 소품 손길 : 톡 = 그 소품 기능 (책상과 같은 dcTap) · 끌기 = 그 방 안에서 옮겨 보기 (📷 집게 = 줄에 걸기 · js/desklights.js) */
        function dkTryWire(el) {
            let p = null;
            el.addEventListener('pointerdown', ev => {
                if (ev.button > 0) return; ev.preventDefault(); ev.stopPropagation();
                p = { id: ev.pointerId, x0: ev.clientX, y0: ev.clientY, l: parseFloat(el.style.left), t: parseFloat(el.style.top), on: false };
                try { el.setPointerCapture(ev.pointerId); } catch (e) {}
            });
            el.addEventListener('pointermove', ev => {
                if (!p || ev.pointerId !== p.id) return;
                if (!p.on && Math.hypot(ev.clientX - p.x0, ev.clientY - p.y0) < 4) return;
                if (el.classList.contains('flat')) return;                       // 🍭 깔개는 적용해보기에서도 고정
                p.on = true; el.classList.add('lift');
                const s = el.parentElement.getBoundingClientRect().width / el.parentElement.offsetWidth || 1;
                el.style.left = (p.l + (ev.clientX - p.x0) / s) + 'px'; el.style.top = (p.t + (ev.clientY - p.y0) / s) + 'px';
                if (window.dlPegHint) dlPegHint(el);
            });
            const up = ev => {
                if (!p || ev.pointerId !== p.id) return;
                const was = p; p = null; el.classList.remove('lift');
                const o = dkTryItem(el.dataset.u); if (!o) return;
                if (was.on) { o.x = parseFloat(el.style.left); o.y = parseFloat(el.style.top); if (window.dlPegDrop) dlPegDrop(el); return; }
                if (ev.type === 'pointercancel') return;
                const v = dkDef(el).view; if (v && window.dvOpen) { dvOpen(v, el); return; }   // 🧊 3D 보기도 (도련 12-07 '상품점은 모든 상품이 체험 · 저장만 안 되게')
                const did = window.dcTap && dcTap(el, ev.clientX, ev.clientY);
                if (!did && window.dkTryDrawer && dkTryDrawer(el, ev.clientX, ev.clientY)) return;   // 🗄 서랍 · 문 = 톡 열고 · 다시 톡 닫고 (든 것 · 창 없음)
                if (window.dcTrialOpen) dcTrialOpen(el.dataset.u, did);
            };
            el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
        }
        function dkTrialUi(on, tip) {                                             // 쓰는 법 한 줄 (닫기 = 방 ✕ 하나)
            let b = document.getElementById('dkTry');
            if (!on) { if (b) b.remove(); return; }
            if (!b) { b = document.createElement('div'); b.id = 'dkTry'; b.className = 'dk-try'; document.body.appendChild(b); }
            b.innerHTML = `<div class="dk-try-tip">${tip}</div>`;               // 핵심 한 줄만
        }
        /* 🐠 어항 = 소품 종류 '어항' 또는 3D 보기 소품 (js/aquarium.js · 키우는 기록 o.aq = 배치.json) */
        const dkIsTank = c => !!c && (c.kind === '어항' || !!c.view);
        window.dkTanks = () => DK.items.filter(o => dkIsTank(dkCat(o.id)));
        window.dkCat = dkCat; window.dkPersist = dkPersist;
        /* 🎨 크게 뜨는 기계 모습 = 상품 폴더 (도련 12-10 '깃 = 기능 · 디자인은 상품공방') : 크게.* 그림 + 소품.mach 자리값 (화면 · 단추 · 나오는 곳 %)
           톡한 소품 → 내가 가진 것 → 샵 상품 순 · 그림이나 자리값이 없으면 null (짐작하지 않아요 · 상품공방 검수) · 🏷️ js/labeler.js · 🖨️ js/stickerprinter.js · 📷 js/digicam.js */
        function dkArtOf(el, f) {
            const ok = o => !!o && (o.can || []).includes(f) && !!o.big && !!o.mach && typeof o.mach === 'object';
            const t = el && el.dataset && el.dataset.id ? DK_CAT.get(el.dataset.id) : null; if (ok(t)) return t;
            return DK.items.map(o => DK_CAT.get(o.id)).find(ok) || DESK_ITEMS.find(ok) || null;
        }
        window.dkArtOf = dkArtOf;
        window.dkTrialNoSave = () => { if (!DT.L) return false; if (window.showMsg) showMsg('🏪 적용해보기에서는 저장되지 않아요'); return true; };   // 🏷️📷🖨️ 기계가 만든 것 = 가상 빈 방에서는 만들어 보기만 (한 곳)

        window.deskTrial = deskTrial; window.deskTrialEnd = deskTrialEnd; window.dkItem = dkItem; window.dkTryItem = dkTryItem;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['desktry'] = true;
