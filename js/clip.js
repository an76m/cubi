/* 말랑달콤 다이어리 - js/clip.js
   📎 집게 : 다이어리 둘레에 물려요 · 테두리를 따라 옮기고 · 권마다 기억해요
   쓰는 부품 : 손에 드는 법 js/gdhand.js · 권마다 상태 js/dystate.js
   그림 · 크기 = 문구 상품 (js/gdown.js gdBuild 가 CLIPS 를 채워요) */

        /* 📎 집게 (도련 10-18) : 다이어리 둘레(종이 테두리)를 물어요 · 다이어리 · 노트 · 바인더 모두 · 여러 개를 꺼내 원하는 만큼 꽂아요 (아래 ✂️ 문구함)
           - 기본집게 = 같은 모양 색만 다르게 (평범한 더블 클립) · 크기는 다이어리 크기와 상관없이 늘 같아요 */
        /* 🧁 문구 = 서버 상품 (상품공방 '문구' · js/prod.js · 도련 11-02) : 🎬 모양 = 상품공방 그림 그대로 (js/gdpic.js · 앱은 모양을 그리지 않아요 · 도련 11-02) · 종류(문구종류) · 이름 · 색 · 크기 · 쓰는 끝 · 처음받기 · 틀(칼 · 자 색) · 그림(속성 '그림' ✔ = 도련 그림으로 · 가위는 날이 움직여서 앱 모양)
           모양은 앱이 그려요 (집게 · 펀칭기 · 테이프 · 핀셋 · 가위 · 칼 · 자 · 필기구) · 상품이 정하는 건 어떤 디자인이 있는지 · 색 · 크기 */
        const CLIPS = [];                                                      // CLIPS = [색 이름, 이름] (📎 집게 id clip:색이름) · 서버 상품 그대로 (gdBuild) · 그림 = js/gdpic.js
        /* 📎 집게가 무는 테두리 : 테두리 한 바퀴 중 어디쯤 (0~1 · 위 왼쪽 모서리 끝에서 시계 방향) · 모서리는 둥글게 돌아요
           - 집게 아랫입(종이를 무는 곳 59, 66)이 테두리 위 · 몸통은 늘 바깥쪽을 봐요 */
        function clipRail(W, H, r) {                                           // 테두리 길이 · 길이 → [x, y, 바깥 방향(도)]
            r = Math.max(0, Math.min(r, W / 2, H / 2));
            const a = Math.PI * r / 2, seg = [W - 2 * r, a, H - 2 * r, a, W - 2 * r, a, H - 2 * r, a], L = seg.reduce((x, y) => x + y, 0);
            const at = d => {
                d = ((d % L) + L) % L;
                let i = 0; while (i < 7 && d > seg[i]) { d -= seg[i]; i++; }
                const k = seg[i] ? d / seg[i] : 0, arc = (cx, cy, a0) => { const t = (a0 + k * 90) * Math.PI / 180; return [cx + r * Math.sin(t), cy - r * Math.cos(t), a0 + k * 90]; };
                return [[r + d, 0, 0], arc(W - r, r, 0), [W, r + d, 90], arc(W - r, H - r, 90), [W - r - d, H, 180], arc(r, H - r, 180), [0, H - r - d, 270], arc(r, r, 270)][i];
            };
            return { L, at };
        }

        function gdClipAway() { if (gdHeld && gdHeld.startsWith('clip-')) gdLet(); }   // 📎 링이 열리면 들고 있던 집게도 내려놓아요 (집게는 css 로 다 숨어요)

        /* 📎 집게 : 들고 다이어리 테두리 근처를 누르면 착 꽂혀요 · 꽂힌 집게는 끌면 테두리를 따라가고 (집게끼리 지나가요) · 톡 하면 빼서 들어요 */
        function gdRail() {
            const cv = spPage(); if (!cv) return null;
            return { cv, rail: clipRail(cv.offsetWidth, cv.offsetHeight, parseFloat(getComputedStyle(cv).borderTopLeftRadius) || 12) };
        }
        function gdClipPut(el, f) {
            const R = gdRail(); if (!R) return;
            const [x, y, deg] = R.rail.at(f * R.rail.L);
            el.classList.add('edge'); el.classList.remove('held', 'rim-ok'); el.dataset.f = f;
            const t = gdInfo(el.dataset.t); Object.assign(el.style, { left: (R.cv.offsetLeft + x - t.hx) + 'px', top: (R.cv.offsetTop + y - t.hy) + 'px', transform: `rotate(${deg}deg)` });
        }
        function gdRailNear(x, y, f0, span) {                                   // 그 자리에서 가장 가까운 테두리 자리 (f0 근처만 · 없으면 한 바퀴 전부)
            const R = gdRail(), p = gdTo(x, y), px = p.x - R.cv.offsetLeft, py = p.y - R.cv.offsetTop, L = R.rail.L;
            let best = 0, bd = Infinity; const c = f0 == null ? L / 2 : f0 * L, w = f0 == null ? L / 2 : L * span;
            for (let d = c - w; d <= c + w; d += 3) { const [rx, ry] = R.rail.at(d), dd = (rx - px) ** 2 + (ry - py) ** 2; if (dd < bd) { bd = dd; best = d; } }
            return { f: (((best / L) % 1) + 1) % 1, d: Math.sqrt(bd) };
        }
        function gdRailMove(el, x, y) { const n = gdRailNear(x, y, +el.dataset.f || 0, .2); gdClipPut(el, n.f); }
        /* 📎 꽂히는 자리 알려 주기 (도련 10-30 : 어디에 물리는지 몰라서 자꾸 헛누름) : 들고 테두리 가까이 가면 집게가 반짝 · 그때 누르면 꽂혀요 (gdClipSnap 과 같은 거리) */
        const GD_RIM = 34;
        function gdClipHint(x, y) {                                             // + 그 테두리 방향으로 미리 돌아가요 (도련 10-31 · 꽂힐 모습 그대로 · 아래 = 거꾸로 · 옆 = 옆으로)
            const el = gdHeld && gdEl(gdHeld), R = el && gdRail(); if (!R) return;
            const n = gdRailNear(x, y), { k } = gdK(), ok = n.d * k <= GD_RIM;
            el.classList.toggle('rim-ok', ok);
            el.style.transform = ok ? `rotate(${R.rail.at(n.f * R.rail.L)[2]}deg)` : '';
        }
        function gdClipSnap(x, y) {
            const el = gdEl(gdHeld), n = gdRailNear(x, y), { k } = gdK(); if (!el) return;
            if (n.d * k > GD_RIM) return;                                       // 테두리 근처가 아니면 옮겨지기만
            gdHeld = null; document.body.classList.remove('gd-on');
            gdClipPut(el, n.f); el.classList.add('snap'); setTimeout(() => el.classList.remove('snap'), 200);
            gdClipSave();
        }
        const GD_CLIP = 'diary_clips', GD_CLIP_L = 'malang_diary_clips';
        function gdClipSave() {
            const cv = spPage(); if (!cv || !gdBook || !spKeep()) return;        // 🏠 연습장 집게는 기억하지 않아요
            const o = {}, W = cv.offsetWidth || 1, H = cv.offsetHeight || 1;
            gdIp().querySelectorAll(':scope > .bd-tool.clip').forEach(el => {
                const c = el.dataset.t.slice(5);
                if (el.classList.contains('edge')) o[c] = { f: Math.round(+el.dataset.f * 1e4) / 1e4 };
                else { const m = gdMid(el); o[c] = { x: Math.round((m.x - cv.offsetLeft) / W * 1e4) / 1e4, y: Math.round((m.y - cv.offsetTop) / H * 1e4) / 1e4 }; }
            });
            const all = Object.assign({}, bsGet(GD_CLIP)); all[gdBook] = o; bsSet(GD_CLIP, all); gdClipSig = JSON.stringify(o);
        }
        function gdSync() {                                                     // dyDeco 끝에서 : 📎 그 권의 집게 · 🪡 처음 열면 핀셋
            if (!spKeep()) return;                                              // 🏠 연습장에선 진짜 다이어리 집게를 맞추지 않아요 (닫으면 다시)
            const ip = gdIp(), cv = spPage(); if (!ip || !cv) return;
            const book = dyNow().id, saved = bsGet(GD_CLIP)[book] || {};
            const sig = JSON.stringify(saved), busy = (gdHeld && gdHeld.startsWith('clip-')) || (gdG && gdG.k === 'rail');
            if (gdBook !== book || (sig !== gdClipSig && !busy)) {             // 다른 권 = 그 권의 집게로 · 드라이브를 읽은 뒤 저장이 달라졌어도 (도련 10-30 : 읽기 전 모습이 남지 않게)
                gdClipSig = sig;
                ip.querySelectorAll(':scope > .bd-tool.clip').forEach(el => { if (gdHeld === el.dataset.t) gdHeld = null; el.remove(); });
                gdBook = book;
                Object.keys(saved).forEach(c => { if (CLIPS.some(x => x[0] === c)) gdMake('clip-' + c); });
            }
            ip.querySelectorAll(':scope > .bd-tool.clip:not(.held)').forEach(el => {   // 크기가 바뀌어도 같은 자리
                const s = saved[el.dataset.t.slice(5)]; if (!s) return;
                if (typeof s.f === 'number') gdClipPut(el, s.f); else gdCenter(el, cv.offsetLeft + s.x * cv.offsetWidth, cv.offsetTop + s.y * cv.offsetHeight);
            });
            gdHoleSync();
            if (isCoverOpen && !gdInit) {                                       // 🪡 다이어리를 처음 열면 핀셋이 페이지에 하나 (📱 폰 · 💻 📲 책상은 펜꽂이 · 문구함에서 꺼내요 = 앱을 켜면 페이지에 꺼낸 문구가 없어요 · 도련 11-03)
                gdInit = true;
                setTimeout(() => {
                    const tw = UI.menu() && twzHandOk() && gdMain('tweez'); if (tw && !gdEl(tw)) { const el = gdMake(tw), p = gdSpot(tw); if (el) gdCenter(el, p.x, p.y + (window.dgWill && dgWill() ? cv.offsetHeight * .2 : 0)); }   // 🩷 메모가 뜰 거면 핀셋은 조금 아래 (안 가리게)
                    setTimeout(() => { if (isCoverOpen && window.dgShow) dgShow(); }, 450);   // 🩷 처음 쓰는 사람용 다꾸하는 법 메모 (js/dkguide.js · 예전 '핀셋으로 집어서 옮겨요' 첫 알림 대신 · 도련 10-26)
                }, 900);
            }
        }

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['clip'] = true;
