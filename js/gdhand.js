/* 말랑달콤 다이어리 - js/gdhand.js
   ✋ 문구를 손에 들기 : 집기 · 따라오기 · 내려놓기 · 쓰기 (핀셋 · 가위 · 펀칭기 · 테이프 · 집게 모두 이 규칙)
   쓰는 부품 : 그림 js/gdpic.js · 지금 공간 js/space.js (spPage · spOpen)
   쓰는 법은 문구마다 : js/scissors.js · js/punch.js · js/gdtape.js · js/clip.js · 핀셋 = js/elements.js */

        /* ✂️ 문구함 = 손에 드는 도구 (도련 10-18 · 앞으로 더하는 문구함도 모두 이 규칙 · 쓰는 법만 문구함마다 조금씩)
           - 🗄️ 하단 메뉴 문구함 서랍에서 톡 = 페이지 위에 놓여요 · 한 번 더 톡 = 치워요
           - 놓인 문구함을 클릭 · 터치 = 손에 들어요 (🖱 마우스에 붙어 다니고 · 👆 터치는 누른 곳으로 순간 이동)
           - 들고 있는 채 다른 놓인 문구함을 클릭 · 터치하면 바꿔 들어요 (🖱 지나가기만 해선 안 바뀌어요 · 도련 10-18) · 들고 있던 것은 그 문구함이 있던 자리에 놓여요
           - 📎 집게는 바인더 링이 열려 표지가 사라지면 다 같이 사라지고 (⚡ 자동 · ✋ 수동) · 링에 다시 끼우면 다시 나와요
           - 들고 클릭 · 터치 = 쓰기 : 🪡 핀셋 집기(스티커 옮기기 · 돌리기 · 메뉴 · 원래대로) · 🕳️ 펀칭기 구멍 · 🩹 양면테이프 끌어서 바르기 · 📎 집게 테두리에 꽂기
             🕳️ · 📎 는 제자리 근처를 누르면 착 붙어요 (스냅) · 그 밖에선 옮겨지기만 해요
           - 다이어리(종이 둘레) 밖으로는 못 나가요 : 🖱 나가면 그 끝자리에 내려놓고 마우스 화살표로 · 👆 다이어리 밖을 누르면 내려놓아요 · 🪡 핀셋만 밖으로도 (스티커 창 등)
           - 🪡 핀셋을 안 들면 스티커를 못 만져요 (글 메모는 그대로) · 다이어리를 처음 열면 핀셋이 페이지에 하나 놓여 있어요
           - 저장 : 📎 집게는 권마다 (설정 'diary_clips' { 권 id : { 색 : { f 테두리 자리 } | { x, y 종이 위 자리(비율) } } })
             🕳️ 뚫은 구멍 (설정 'diary_holes' { 권 id : { 장 : 12칸 표시 } }) · 🩹 바른 테이프는 페이지 꾸밈(그림)이라 핀셋으로 옮기고 지울 수 있어요
             다른 문구함은 다이어리를 다시 열면 문구함 서랍으로 돌아가요 · ⚡ 자동 끼우기의 기본펀치(PUNCHES)는 목록에 없어요 (연출에만) */
        /* 🪡 핀셋 없이 스티커를 누르면 그 자리에 말풍선 '핀셋을 사용해 주세요' (도련 10-19 · 페이지 · 🪟 고르는 창 · 📒 수첩 js/stknote.js) */
        function twzSay(x, y, t, ms) {                                            // t : 다른 말 (✂️ 가위 · scsSay) · ms : 떠 있는 시간
            const buy = !t && !twzHandOk();                                     // 🪡 저절로 쓰는데 핀셋이 없어요 (도련 12-29)
            bubbleAt('twzSay2', 'twz-say', t || (!buy ? '🪡 핀셋을 사용해 주세요' : (gdOwnList() || []).some(o => gdIsTwz(o.id)) ? '🪡 핀셋을 서랍에 넣은 뒤 이용해 주세요' : '🪡 핀셋을 구매한 뒤 이용해 주세요'), x, y, { min: 90, dy: 14, top: 40, ms: ms || 1600 });   // 💬 js/util.js (말풍선 하나) · 누른 곳 바로 위 (도련 11-13 : 예전엔 높이 줄이 주석 안에 들어가 늘 화면 가운데쯤에 떴어요)   // 말이 길어도 화면 안에 b.style.top = Math.max(40, y - 14) + 'px';
            if (!t && !buy) gdNeed('tweez');                                            // 🩷 핀셋 있는 곳을 깜박여 알려 줘요
        }
        /* 🩷 이 문구가 필요해요 (도련 10-21) : 🪡 핀셋 없이 스티커를 만지거나 · ✂️ 가위 없이 모조지를 오리려 할 때 (twzSay · scsSay)
           - 그 문구가 페이지에 놓여 있으면 → 페이지의 그 문구 둘레가 핑크로 깜박 (안 보이는 쪽이면 먼저 페이지 안으로 소환 · gdHome)
           - 없으면 → 🗄️ 문구함이 뜨고 그 서랍이 핑크로 깜박 · 톡 하면 꺼내져요 */
        function gdNeed(g) {
            if (!isCoverOpen || !spKeep()) return;                              // 🏠 연습장(저장 안 하는 공간)에선 문구함을 열지 않아요
            const blink = el => { if (!el) return; rePop(el, 'need'); clearTimeout(el._needT); el._needT = setTimeout(() => el.classList.remove('need'), 2600); };
            const on = gdOnPage(g).map(gdEl).find(el => el && !el.classList.contains('held'));
            if (on) { gdHome(on); blink(on); return; }
            if (UI.desk()) { if (window.dkwGlowFor) dkwGlowFor(g); return; }      // 🪑 책상 = 밖에 떠 있으면 반짝만 · 펜꽂이 · 서랍이 저절로 열리지 않아요 (도련 11-13 · 말풍선으로 알려 줘요)
            const m = document.getElementById('gdCabModal');
            if (!m || m.style.display !== 'flex') openGdCab();
            blink(document.querySelector(`#gdCab .gdc-dr[data-g="${g}"]`));
        }
        window.twzSay = twzSay;
        window.scsSay = (x, y) => { twzSay(x, y, '✂️ 가위를 사용해 주세요'); gdNeed('scissors'); };   // 📄 모조지스티커를 가위 없이 오리려고 하면 (js/papermaker.js · 도련 10-19)
        const GD = {};                                                          // w · h : 크기 · hx · hy : 쓰는 끝 (손끝 = 포인터 · 가위 = 날이 종이를 무는 자리) · 🧁 서버 상품 그대로 (gdBuild)
        const gdInfo = id => GD[id] || null;   // 📐 크기 · 쓰는끝 = 상품 그대로 (gdBuild · 없으면 그 문구는 안 나와요)
        const gdArt = id => window.gdPicSvg ? gdPicSvg(id) : '';                 // 🎬 상품공방 그림 그대로 (js/gdpic.js)
        let gdHeld = null, gdG = null, gdInit = false, gdBook = null, gdClipSig = '';
        const gdScs = () => !!gdHeld && (gdInfo(gdHeld) || {}).g === 'scissors';           // gdHeld : 손에 든 문구함 id · gdG : 쓰는 중 (테이프 끌기 · 집게 테두리 끌기)
        const gdIp = () => spHost();                                             // 🏠 문구를 놓는 판 = 지금 공간 (진짜 = #innerPage · 연습장 = 연습장 판 · js/space.js)
        const gdFree = () => spKeep() ? bdFree : null;                           // 📄 링을 연 바인더 종이 = 진짜 다이어리에만
        const gdToolOf = n => { for (let t = n && n.closest && n.closest('.bd-tool'); t; t = t.parentElement && t.parentElement.closest('.bd-tool')) if (t.parentElement === gdIp()) return t; return null; };   // 판에 놓인 문구 (예전 '#innerPage > .bd-tool')
        const gdBoxOf = n => { const b = n && n.closest && n.closest('.element-box'); return b && b.parentElement === spPage() ? b : null; };   // 종이에 붙은 꾸밈 (예전 '#canvasArea > .element-box')
        const gdEl = id => { const ip = gdIp(); return ip ? [...ip.querySelectorAll(':scope > .bd-tool')].find(x => x.dataset.t === id) || null : null; };
        function gdK() { const ip = gdIp(), r = window.dyRect ? dyRect(ip) : ip.getBoundingClientRect(); return { r, k: r.width / (ip.offsetWidth || r.width) || 1 }; }   // 🔄 r = 안 돌린 상자 (js/page.js dyRect)
        const gdTo = (x, y) => { const { r, k } = gdK(); if (window.dyIn) [x, y] = dyIn(x, y); return { x: (x - r.left) / k, y: (y - r.top) / k }; };   // 화면 → 다이어리(innerPage) 자리
        function gdArea() {                                                     // 다이어리 둘레 (집게가 물 자리만큼 조금 넉넉히) · 화면 안
            const cv = spPage(), r0 = cv && cv.getBoundingClientRect(); if (!r0 || !r0.width) return null;
            const r = { left: r0.left, top: r0.top, right: r0.right, bottom: r0.bottom };
            if (gdFree()) ['l', 'r'].forEach(x => { const b = bdFree.sh[x].el.getBoundingClientRect(); r.left = Math.min(r.left, b.left); r.top = Math.min(r.top, b.top); r.right = Math.max(r.right, b.right); r.bottom = Math.max(r.bottom, b.bottom); });   // 📄 옮긴 종이까지
            const m = 26; return { l: Math.max(0, r.left - m), t: Math.max(0, r.top - m), r: Math.min(innerWidth, r.right + m), b: Math.min(innerHeight, r.bottom + m) };
        }
        const gdIn = (x, y) => { const a = gdArea(); return !!a && x >= a.l && x <= a.r && y >= a.t && y <= a.b; };
        function gdMake(id) {
            const t = gdInfo(id), ip = gdIp(); if (!t || !ip) return null;
            const el = document.createElement('div'); el.className = 'bd-tool ' + t.g; el.dataset.t = id; el.innerHTML = gdArt(id, t);
            Object.assign(el.style, { width: t.w + 'px', height: t.h + 'px' }); if (t.g === 'clip') el.style.transformOrigin = `${t.hx}px ${t.hy}px`;   // 📐 상품 크기 · 📎 집게는 무는 자리에서 돌아요
            ip.appendChild(el); return el;
        }
        function gdCenter(el, x, y) {                                           // 가운데를 그 자리에 (다이어리 자리)
            const t = gdInfo(el.dataset.t); el.classList.remove('edge'); el.style.transform = ''; delete el.dataset.f;
            el.style.left = (x - t.w / 2) + 'px'; el.style.top = (y - t.h / 2) + 'px';
        }
        /* 📥 페이지로 소환 (도련 10-21) : 내려놓은 문구가 페이지 밖(배경지)에 있으면 보이는 페이지 안 가장 가까운 자리로 스르르
           - 🪡 핀셋 · ✂️ 가위를 페이지 밖에서 쓰다가 다른 문구를 고르거나 내려놓을 때 · 테두리에 꽂힌 📎 집게는 그대로 */
        function gdHome(el) {
            const cv = spPage(); if (!el || !cv || el.classList.contains('edge') || !window.dyVisRect) return;
            const v = spRect(), b = el.getBoundingClientRect(); if (!b.width) return;
            const l = Math.max(v.left, 0) + 8, r = Math.min(v.right, innerWidth) - 8, t = Math.max(v.top, 0) + 8, bt = Math.min(v.bottom, innerHeight) - 8;
            const cx = (b.left + b.right) / 2, cy = (b.top + b.bottom) / 2, hw = Math.min(b.width / 2, (r - l) / 2), hh = Math.min(b.height / 2, (bt - t) / 2);
            const nx = Math.max(l + hw, Math.min(r - hw, cx)), ny = Math.max(t + hh, Math.min(bt - hh, cy));
            if (Math.abs(nx - cx) < 1 && Math.abs(ny - cy) < 1) return;
            const m = gdMid(el), p = gdTo(nx, ny), p0 = gdTo(cx, cy);
            el.classList.add('home'); gdCenter(el, m.x + p.x - p0.x, m.y + p.y - p0.y);
            setTimeout(() => el.classList.remove('home'), 520);
        }
        const gdMid = el => { const t = gdInfo(el.dataset.t); return { x: (parseFloat(el.style.left) || 0) + t.w / 2, y: (parseFloat(el.style.top) || 0) + t.h / 2 }; };
        function gdSpot(id) {                                                   // 처음 놓이는 자리 : 보이는 종이 가운데쯤 (문구함마다 조금씩 비켜서)
            const r = spRect(), t = gdInfo(id);
            const l = Math.max(r.left, 0), rt = Math.min(r.right, innerWidth), tp = Math.max(r.top, 0), b = Math.min(r.bottom, innerHeight);
            const o = { tweez: [.16, .04], punch: [.3, .2], tape: [-.28, .26], clip: [-.05, -.3], scissors: [-.3, -.04] }[t.g] || [0, 0],   /* 새 종류 = 가운데 */ n = gdIp().querySelectorAll(':scope > .bd-tool').length % 4;
            return gdTo((l + rt) / 2 + (rt - l) * o[0] + n * 18, (tp + b) / 2 + (b - tp) * o[1] + n * 18);
        }
        /* 🗄️ 문구함에 안 가리는 자리 (도련 10-21) : 문구함이 떠 있으면 꺼낸 문구가 그 밑에 깔리지 않게
           pref = 원래 자리(화면 가운데 [x, y]) · w, h = 화면에서의 크기 → 보이는 페이지 안 · 문구함(펜꽂이 포함)과 안 겹치는 가장 가까운 자리
           - 📱 폰처럼 자리가 없으면 맨 위 ✏️ 펜꽂이 자리 (위쪽이 삐죽 나와 보여서 나온 걸 알 수 있어요) */
        function cabFree(w, h, pref) {
            const m = document.getElementById('gdCabModal'), cab = document.getElementById('gdCab'), cv = document.getElementById('canvasArea');
            if (!m || m.style.display !== 'flex' || !cab || !cv || !window.dyVisRect) return pref;
            const v = dyVisRect(cv.getBoundingClientRect()), L = Math.max(v.left, 8), R = Math.min(v.right, innerWidth - 8), T = Math.max(v.top, 8), B = Math.min(v.bottom, innerHeight - 8);
            const a = cab.getBoundingClientRect(), cupEl = cab.querySelector('.gdc-cup'), u = cupEl ? cupEl.getBoundingClientRect() : a, M = 10;
            const c = { l: Math.min(a.left, u.left) - M, t: Math.min(a.top, u.top) - M, r: Math.max(a.right, u.right) + M, b: Math.max(a.bottom, u.bottom) + M };
            const hit = (x, y) => x - w / 2 < c.r && x + w / 2 > c.l && y - h / 2 < c.b && y + h / 2 > c.t;
            const fits = (x, y) => x - w / 2 >= L && x + w / 2 <= R && y - h / 2 >= T && y + h / 2 <= B;
            if (fits(pref[0], pref[1]) && !hit(pref[0], pref[1])) return pref;
            let best = null;
            for (let y = T + h / 2; y <= B - h / 2; y += 16) for (let x = L + w / 2; x <= R - w / 2; x += 16) {
                if (hit(x, y)) continue;
                const d = Math.hypot(x - pref[0], y - pref[1]); if (!best || d < best.d) best = { x, y, d };
            }
            if (best) return [best.x, best.y];
            const n = gdIp() ? gdIp().querySelectorAll(':scope > .bd-tool').length % 4 : 0;   // 여러 개면 조금씩 비켜서
            const p = [u.left + u.width / 2 + (n - 1.5) * 14, u.top]; p.cup = true;   // ✏️ 펜꽂이에 꽂힌 듯 (위쪽 반이 삐죽) · 문구함을 닫으면 페이지 안으로 (gdCabHome)
            return p;
        }
        (function gdCabHome() {                                                 // 🗄️ 문구함을 닫으면 펜꽂이 자리에 꺼내 둔 문구는 페이지 안으로 스르르 (gdHome)
            const m = document.getElementById('gdCabModal'); if (!m) return;
            new MutationObserver(() => {
                if (m.style.display === 'flex') return;
                document.querySelectorAll('#innerPage > .bd-tool[data-cup]').forEach(el => { delete el.dataset.cup; if (!el.classList.contains('held')) gdHome(el); });
            }).observe(m, { attributes: true, attributeFilter: ['style'] });
        })();
        const gdScr = p => { const { r, k } = gdK(), q = [r.left + p.x * k, r.top + p.y * k]; return window.dyOut ? dyOut(q[0], q[1]) : q; };   // 다이어리 자리 → 화면
        function gdPick(id) {                                                   // 🗄️ 문구함 서랍 톡 : 놓기 ↔ 치우기 (아래 cabFlip)
            if (gdInfo(id) && !spOpen() && UI.desk()) { showMsg('📔 책상 위 다이어리를 펴면 문구를 꺼낼 수 있어요.'); return; }
            if (!gdInfo(id) || !gdIp() || !spOpen()) return;
            const el = gdEl(id);
            if (el) { if (gdHeld === id) gdLet(); el.remove(); }
            else {
                const t = gdInfo(id), k = gdK().k, s = cabFree(t.w * k, t.h * k, gdScr(gdSpot(id))), p = gdTo(s[0], s[1]);   // 🗄️ 문구함에 안 가리게
                const el = gdMake(id); gdCenter(el, p.x, p.y);
                if (s.cup) el.dataset.cup = 1;
                else {                                                          // 기울어진 문구(🪡 · ✂️)는 실제 차지하는 자리로 한 번 더
                    const r = el.getBoundingClientRect(), c = [(r.left + r.right) / 2, (r.top + r.bottom) / 2], s2 = cabFree(r.width, r.height, c);
                    if (s2.cup) el.dataset.cup = 1;
                    else if (s2[0] !== c[0] || s2[1] !== c[1]) { const q = gdTo(s2[0], s2[1]), q0 = gdTo(c[0], c[1]); gdCenter(el, p.x + q.x - q0.x, p.y + q.y - q0.y); }
                }
            }
            if (id.startsWith('clip-')) gdClipSave();
        }
        function gdHold(id, x, y, e) {                                             // 손에 들기 (들고 있던 것은 이것이 있던 자리에)
            const el = gdEl(id); if (!el) return;
            gdPenOff();
            const prev = gdHeld && gdHeld !== id && gdEl(gdHeld);
            if (prev) {
                const fl = e && e.pointerType === 'touch' && gdFloatAt(prev);  // 👆 터치 (✏️ 펜은 마우스처럼 바꿔 들어요) : 떠 있던 것은 그 자리에서 아래로 톡 떨어져요 (도련 10-19 · 누른 자리로 순간이동하지 않게)
                const m = fl || (el.classList.contains('edge') ? gdTo(x, y) : gdMid(el));   // 🖱 마우스 : 손에 든 채 따라오던 자리 = 누른 자리라 서로 바꿔요
                prev.classList.remove('held', 'rim-ok'); gdCenter(prev, m.x, m.y); if (!fl) prev.dataset.nh = 1;   // 🖱 포인터가 그 위를 벗어나기 전엔 눌러도 다시 바뀌지 않게 (👆 떨어진 자리는 누른 자리가 아니라 바로 다시 집어요)
                if (fl) { rePop(prev, 'drop'); setTimeout(() => prev.classList.remove('drop'), 320); }
                gdHome(prev);                                                   // 📥 페이지 밖이었으면 페이지 안으로
            }
            if (window.skLetGo) skLetGo();                                   // ✂️ 들고 있던 칼은 그 자리에 (js/stkcut.js)
            gdHeld = id; el.classList.remove('edge'); el.style.transform = ''; delete el.dataset.f; delete el.dataset.nh; el.classList.add('held');
            gdFollow(x, y, e);
            if (gdIsTwz(id) && e && window.pinAt) pinAt(e);
            if (!gdIsTwz(id)) { if (gdScs()) { scs.ang = SCS_LAY; scs.to = SCS_REST; } setTimeout(() => toolGlow(gdScs() ? scs.el : el), 0); }   // ✂️ 놓인 모양에서 든 모양으로 스르르 돌아요 · ✨ 한 번 반짝                     // 🪡 집은 자리에 바로 핀셋이 떠요 (👆 터치는 그 자리에서 둥실)
            if (id.startsWith('clip-') || (prev && prev.dataset.t.startsWith('clip-'))) gdClipSave();
        }
        function gdFloatAt(el) {                                                // 떠 있는 문구함의 가운데 (다이어리 자리) : 🪡 핀셋 · ✂️ 가위는 화면 위에 따로 떠 있어요
            const f = gdIsTwz(el.dataset.t) ? document.querySelector('.twz.pin-cur') : gdInfo(el.dataset.t).g === 'scissors' ? scs.el : el;
            const r = f && !f.hidden && f.getBoundingClientRect(); if (!r || !r.width) return null;
            return gdTo(r.left + r.width / 2, r.top + r.height / 2);
        }
        function gdLetAir(keep) { const id = gdHeld, el = id && gdEl(id); if (el && !id.startsWith('clip-') && spKeep() && window.dkwAirPut && dkwAirPut(id, el, keep)) return; gdLet(); }   // 💻 📲 책상 = 다이어리 밖 공중에 내려놔요 (도련 11-12 · js/deskgd.js)
        function gdLet() {                                                      // 내려놓기 (지금 자리에)
            const el = gdHeld && gdEl(gdHeld), id = gdHeld; gdHeld = null; document.body.classList.remove('gd-on'); gdSlot(null); scsHide();
            if (!el) return;
            el.classList.remove('held', 'snap', 'rim-ok');
            gdHome(el);                                                         // 📥 페이지 밖이었으면 페이지 안으로
            if (id.startsWith('clip-')) gdClipSave();
        }
        function gdFollow(x, y, e) {                                            // 손끝(쓰는 끝) = 포인터
            const el = gdHeld && gdEl(gdHeld); if (!el) return;
            if (gdIsTwz(gdHeld)) { document.body.classList.remove('gd-on'); return; }   // 🪡 핀셋은 원래 핀셋 화살표가 따라와요 (js/elements.js pinMove)
            if (gdScs()) { document.body.classList.remove('gd-on'); scsPut(x, y, e, true); return; }   // ✂️ 가위는 화면 위에 떠서 따라와요 (📒 수첩 · 모조지 종이 위로도)
            const t = gdInfo(gdHeld), p = gdTo(x, y);
            tipPlace(el, p.x, p.y, [t.hx, t.hy]);                              // ✋ js/util.js (든 도구 끝 = 마우스)
            document.body.classList.toggle('gd-on', !e || e.pointerType === 'mouse');   // 💻 다이어리 위에선 화살표 대신 문구함
        }
        const gdEat = e => { e.preventDefault(); e.stopPropagation(); bdEat = Date.now(); };
        /* ✏️ 필기구 ↔ 다른 문구 자유롭게 (도련 10-21) : 다른 문구를 들면 필기구는 구석 펜꽂이에서 쉬어요 (끝은 구석 펜꽂이 톡만 · js/draw.js penRest) */
        /* ✨ 문구를 드는 순간 핑크빛으로 한 번 반짝 (도련 10-21 · 모든 문구 : 핀셋 · 가위 · 칼 · 필기구 · 펀칭기 · 테이프) */
        function toolGlow(el) { if (!el) return; rePop(el, 'pick-glow'); clearTimeout(el._glowT); el._glowT = setTimeout(() => el.classList.remove('pick-glow'), 900); }
        window.toolGlow = toolGlow;
        function gdPenOff() { if (window.penRest) penRest(); }
        /* 🪡 하얀 창(씰 종이 · 조각 봉투)이 떠 있어도 빈 곳 너머 페이지의 문구는 집을 수 있어요 (그 창에서 떼려면 핀셋이 필요해서 · 도련 10-21)
           화면 가득한 캔버스(#pelCv · #pcbCv)의 그 자리가 비어 있을 때만 (종이 · 스티커 · 봉투 위는 그 창이 받아요) */
        function gdUnderRoom(e) {
            const cv = e.target && e.target.id && (e.target.id === 'pelCv' || e.target.id === 'pcbCv') ? e.target : null; if (!cv) return null;
            try { const r = cv.getBoundingClientRect(), k = cv.width / (r.width || 1), a = cv.getContext('2d').getImageData(Math.round((e.clientX - r.left) * k), Math.round((e.clientY - r.top) * k), 1, 1).data[3]; if (a > 40) return null; /* 흐린 배경(알파 ~26)은 빈 곳 */ } catch (er) { return null; }
            return document.elementsFromPoint(e.clientX, e.clientY).map(gdToolOf).find(Boolean) || null;
        }
        /* ✋ 핀셋 없이 손으로도 만지는 것 (도련 11-03 · 현실처럼) : 🎀 마스킹테이프 (핀셋도 돼요 · 키즈컷처럼 핀셋만 쓰는 테이프가 생기면 여기서 빼요) */
        const gdHandOk = box => { const im = box && box.querySelector(':scope > img'); return !!im && typeof isTapeSrc === 'function' && isTapeSrc(im.dataset.src || im.getAttribute('src')); };
        function gdDown(e) {                                                    // 누르는 순간 (바인더 손짓 · 메뉴 · 스티커보다 먼저 · 아래 bd pointerdown 에서 불러요)
            if (!spOpen() || !e.target || !e.target.closest || (e.pointerType === 'mouse' && e.button !== 0)) return false;
            const ip = gdIp(); if (!ip || ip.offsetParent === null) return false;
            const inDy = ip.contains(e.target), tool = gdToolOf(e.target) || gdUnderRoom(e);
            if (tool && !tool.classList.contains('held') && !(tool.dataset.nh && gdHeld)) {   // 놓인 문구함 = 들기
                gdPenOff();                                                     // ✏️ 필기구를 쓰던 중이면 쓴 것은 붙이고 필기구는 펜꽂이에 → 이 문구를 들어요 (도련 10-21) · 꽂힌 집게는 끌면 테두리를 따라 · 톡 하면 들기 (🖱 방금 바꿔 내려놓은 것 위는 든 것을 써요)
                gdEat(e);
                if (tool.classList.contains('edge')) gdG = { k: 'rail', el: tool, id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
                else gdHold(tool.dataset.t, e.clientX, e.clientY, e);
                return true;
            }
            if (gdScs()) {                                                      // ✂️ 가위 : 어디를 눌러도 손에 그대로 (모조지 종이 · 📒 수첩은 그쪽에서 오려요 js/papermaker.js)
                scsPut(e.clientX, e.clientY, e);
                if (!inDy || e.target.closest('.page-header, button, textarea, input, select')) return false;
                gdEat(e);
                const box = gdBoxOf(e.target);
                if (box && !box.querySelector('textarea')) { if (twzCan()) scsSnip(); else twzSay(e.clientX, e.clientY); }   // 스티커는 🪡 핀셋으로 (저절로일 땐 가위를 든 동안 핀셋이 끼어들지 않아요)
                else scsSnip();                                                 // 빈 곳 = 허공에 싹둑
                return true;
            }
            if (gdHeld && !gdIsTwz(gdHeld)) {
                const rim = (gdInfo(gdHeld) || {}).g === 'clip' && gdIn(e.clientX, e.clientY) && !e.target.closest('.modal, .desk-tip, .dky-lbp, #deskStage .desk-item');   // 📎 집게는 종이 바로 바깥(테두리 둘레)을 눌러도 꽂혀요 (도련 10-30 : 왼쪽 · 아래는 바깥이 다이어리가 아니라 안 꽂혔어요)
                if ((!inDy && !rim) || !gdIn(e.clientX, e.clientY)) { gdLetAir(); return false; }   // 👆 다이어리 밖을 누르면 내려놓아요
                if (e.target.closest('.page-header, button, textarea, input, select')) return false;
                gdEat(e); gdFollow(e.clientX, e.clientY, e); gdUse(e); return true;
            }
            if (document.body.classList.contains('sk-held')) return false;     // 🔪 칼을 든 동안 스티커를 누름 = 칼질 (핀셋 말풍선 · 누름 먹기 없이 · 도련 11-13 : bdEat 이 칼의 손 떼기를 막아 칼이 'grab' 에 갇혀 앱이 멈춘 것처럼 됐어요 · js/stkcut.js)
            if (!gdIsTwz(gdHeld) && inDy) {                                     // 🪡 핀셋이 없으면 스티커를 못 만져요 (글 메모는 그대로 · 🎀 마스킹테이프는 손으로도 · 도련 11-03)
                const box = gdBoxOf(e.target);
                if (box && !box.querySelector('textarea') && !gdHandOk(box)) {
                    if (!twzCan()) { gdEat(e); twzSay(e.clientX, e.clientY); return true; }
                    if (window.pinCome && !elLocked(box)) pinCome(e.clientX, e.clientY);   // 🪡 저절로 : 날아와 집어요
                }
            }
            return false;
        }
        function gdUse(e) {
            const g = gdInfo(gdHeld).g;
            if (g === 'punch') gdPunch(e.clientX, e.clientY, e);
            else if (g === 'tape') { const pv = document.createElement('div'); pv.className = 'gd-tape-pv'; gdIp().appendChild(pv); gdG = { k: 'tape', id: e.pointerId, a: { x: e.clientX, y: e.clientY }, b: { x: e.clientX, y: e.clientY }, pv }; gdTapePv(); }
            else if (g === 'clip') gdClipSnap(e.clientX, e.clientY);
        }
        window.addEventListener('pointermove', e => {
            if (!spOpen()) return;
            const g = gdG;
            if (g && g.id === e.pointerId) {
                if (g.k === 'tape') { const a = gdArea(); g.b = { x: Math.max(a.l, Math.min(a.r, e.clientX)), y: Math.max(a.t, Math.min(a.b, e.clientY)) }; gdFollow(g.b.x, g.b.y, e); gdTapePv(); }
                else if (g.k === 'rail' && (g.moved || Math.hypot(e.clientX - g.x, e.clientY - g.y) > 6)) { g.moved = true; gdRailMove(g.el, e.clientX, e.clientY); if (gdHeld && !gdIsTwz(gdHeld)) gdFollow(e.clientX, e.clientY, e); }
                return;
            }
            if (!gdHeld) return;
            const t0 = gdToolOf(e.target), t = t0 && !t0.classList.contains('held') && !t0.classList.contains('edge') ? t0 : null;
            const ip0 = gdIp(); if (ip0) ip0.querySelectorAll(':scope > .bd-tool[data-nh]').forEach(x => { if (x !== t) delete x.dataset.nh; });
            if (gdIsTwz(gdHeld)) return;                                      // 🪡 핀셋은 밖으로도
            if (gdScs()) { scsPut(e.clientX, e.clientY, e); return; }           // ✂️ 가위도 밖으로 (📒 수첩 · 모조지 종이)
            if (!gdIn(e.clientX, e.clientY) && gdInfo(gdHeld).g !== 'clip') { gdLetAir(e.pointerType === 'mouse'); return; }   // 밖으로 = 그 끝자리에 내려놓고 마우스 화살표 · 📎 집게는 페이지 밖에서 무는 도구라 밖으로도 따라와요 (도련 10-30 · 내려놓기는 다이어리 밖을 누를 때)
            if (gdInfo(gdHeld).g === 'punch' && e.pointerType !== 'touch' && gdPunchHover(e.clientX, e.clientY)) { document.body.classList.add('gd-on'); return; }
            if (gdInfo(gdHeld).g === 'clip') gdClipHint(e.clientX, e.clientY);   // 📎 꽂히는 자리면 반짝   // 🕳️ 가장자리에 착
            gdFollow(e.clientX, e.clientY, e);
        }, true);
        ['pointerup', 'pointercancel'].forEach(k => window.addEventListener(k, e => {
            const g = gdG; if (!g || g.id !== e.pointerId) return;
            gdG = null; bdEat = Date.now();                                     // 뒤따르는 click 은 메뉴로 안 가요
            if (g.k === 'tape') { g.pv.remove(); if (k === 'pointerup') gdTapeAdd(g.a, g.b); }
            else if (g.k === 'rail') { if (g.moved) gdClipSave(); else if (k === 'pointerup') gdHold(g.el.dataset.t, e.clientX, e.clientY, e); }   // 꽂힌 집게를 톡 = 빼서 들기
        }, true));
        window.addEventListener('blur', () => { document.body.classList.remove('gd-on'); });

        window.gdToolTap = (el, e) => { if (el && !el.classList.contains('edge')) gdHold(el.dataset.t, e.clientX, e.clientY, e); };   // 📄 모조지 손가락 칸이 덮은 페이지 문구를 눌렀을 때 (js/papermaker.js)

        function gdCv(x, y, f) {   // f : 이 쪽 기준으로 (테이프 양 끝을 같은 쪽 기준으로)                                                   // 화면 자리 → 페이지에 저장되는 자리 (바인더 쪽 벌어짐 · 링을 연 뒤 옮기고 돌린 쪽까지)
            const ip = gdIp(), cv = spPage(), gh = bdGh(), { r, k } = gdK();
            if (gdFree()) {
                const s = document.elementsFromPoint(x, y).find(n => n.classList && n.classList.contains('bd-sheet')), side = f || (s ? (s.classList.contains('l') ? 'l' : 'r') : (x < innerWidth / 2 ? 'l' : 'r')), sh = bdFree.sh[side];
                const [ux, uy] = window.dyIn ? dyIn(x, y) : [x, y], vx = (ux - r.left) / k - sh.cx - sh.x, vy = (uy - r.top) / k - sh.cy - sh.y, a = -sh.r * Math.PI / 180;   // 🔄
                return { x: vx * Math.cos(a) - vy * Math.sin(a) + sh.cx - cv.offsetLeft - (side === 'r' ? 1 : -1) * gh, y: vx * Math.sin(a) + vy * Math.cos(a) + sh.cy - cv.offsetTop };
            }
            if (window.dyIn) [x, y] = dyIn(x, y);                              // 🔄 돌린 다이어리 (js/page.js · r = 안 돌린 상자)
            const p = { x: (x - r.left) / k - cv.offsetLeft, y: (y - r.top) / k - cv.offsetTop };
            if (ip.classList.contains('dy-bdl') && !ip.classList.contains('dy-bo')) p.x += p.x < cv.offsetWidth / 2 ? gh : -gh;   // 링에 끼운 동안 두 쪽은 틈의 반씩 바깥으로
            return p;
        }
        window.bdCvAt = (x, y) => {                                             // ✂️ 스티커 칼 조각 자리 (js/stkcut.js) : 화면 → 저장 자리 + 쪽 (그 뒤 bdPin) · 바인더가 아니면 null
            const ip = gdIp(), cv = spPage(), bk = spBook(); if (!ip || !cv || !bk || !ip.classList.contains('dy-bdl') || ip.classList.contains('dy-bo')) return null;
            if (bdFree) { const sd = gdSide(x, y), m = gdCv(x, y, sd); return { x: m.x, y: m.y, sd }; }
            if (window.dyIn) [x, y] = dyIn(x, y);                              // 🔄
            const { r, k } = gdK(), gh = bdGh(), vx = (x - r.left) / k - cv.offsetLeft, sd = vx < cv.offsetWidth / 2 ? 'l' : 'r';   // 링에 끼운 동안 : 보이는 쪽 그대로 (두 쪽은 틈의 반씩 바깥으로)
            return { x: vx + (sd === 'l' ? gh : -gh), y: (y - r.top) / k - cv.offsetTop, sd };
        };
        function gdSide(x, y) {                                                 // 📄 링을 연 뒤 그 자리(화면)에 놓일 꾸밈이 어느 쪽 것이 되는지 (저장 자리로 나뉘는 쪽과 같게)
            if (gdFree()) {                                                       // 그 종이 위면 그 쪽 · 틈(종이 밖)이면 가까운 종이 쪽 (틈 근처는 bdPin 이 기억)
                const d = side => { const r = bdFree.sh[side].el.getBoundingClientRect(); return Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom)); };
                const s = document.elementsFromPoint(x, y).find(n => n.classList && n.classList.contains('bd-sheet'));
                return s ? (s.classList.contains('l') ? 'l' : 'r') : d('l') <= d('r') ? 'l' : 'r';
            }
            const W = spPage().offsetWidth, ok = sd => { const m = gdCv(x, y, sd); return (m.x >= W / 2) === (sd === 'r'); };
            const first = gdCv(x, y).x >= W / 2 ? 'r' : 'l', other = first === 'l' ? 'r' : 'l';
            return ok(first) ? first : ok(other) ? other : first;
        }

        window.gdScs = gdScs; window.gdLetGo = () => { if (gdHeld) gdLet(); };

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['gdhand'] = true;
