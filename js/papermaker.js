/* 말랑달콤 다이어리 - js/papermaker.js
   📄 모조지스티커 (도톰한 미색 종이에 인쇄된 스티커 · 원하는 모양대로 ✂️ 가위로 오려서 떼어 써요)
   쓰는 부품 : sticker · scissors · space · gdhand · app · elements · ownuse
   만들기 : 스티커 만들기 결과창(📷 · 🖼️ 한 장 · 여러 장) · 📸 포토부스 → 📄 모조지스티커 만들기 / 📄 모조지스티커로 다이어리에 붙이기
     → 고른 모양대로 오린 사진들이 모조지스티커 한 장에 알아서 나란히 인쇄돼요 (pmMakeSheet) → 📄 내스티커에 '모조지스티커 한 장'으로 저장
   쓰기 : 내스티커에서 모조지스티커를 누르면 (또는 붙이기 버튼) 배경(화면) 한가운데에 스티커 종이가 나와요 (openPaperSheet)
     1) ✂️ 가위로 오리기 (도련 10-19) : ✂️ 문구함의 가위를 들고 원하는 그림 둘레를 한 바퀴 따라 그리면 그 모양대로 오려져요 (처음 자리까지 돌아와야 해요 · 종이에서 떨어지지 않아요)
        → 🚪 종이 밖에서 시작해도 돼요 (도련 2027-01-02 '가위질은 밖에서 안으로') : 끝에서부터 잘려 들어가요 → 들어온 칼집을 다시 만나거나 · 종이 밖으로 나가면 오려져요 (나가면 둘 중 작은 쪽)
        → 가는 동안 싹둑싹둑 (소리 · 가위가 오리는 방향으로 돌아요 · js/scissors.js scs) · 자른 선은 싹둑마다 한 토막씩 · 가위 없이 그리면 '✂️ 가위를 사용해 주세요'
     2) 오린 스티커를 🪡 핀셋으로 누른 채 끌면 (핀셋 없이 끌면 '🪡 핀셋을 사용해 주세요') 🏷️ 씰스티커처럼 가장자리부터 말려 떼어져요 (js/peelfx.js pfxSeal) → 다 떼면 손가락을 따라와요
        → 페이지에 놓으면 그 자리 · 그 각도로 붙어요 · 덜 떼고 놓거나 페이지 밖에 놓으면 종이의 제자리로 착 돌아가요
     3) 칼집 낸 스티커 : 톡 = ✍️ 글씨 쓰기 (스티커 위에만 써져요) · 꾹 = 구김
   - 종이 위쪽 마스킹테이프(✋ 잡고 옮겨요)를 끌면 종이가 화면 안에서 옮겨져요 (칼집 낸 스티커도 같이)
   - 종이 오른쪽 위 끝 ✕ 를 누르면 닫혀요 (떼지 않은 스티커는 사라져요 · 내스티커의 모조지스티커는 늘 새 종이로 다시 나와요)
   - 종이 바깥은 그대로 페이지라서, 종이를 띄운 채로 날짜바를 끌어 페이지를 옮기거나 붙인 스티커를 눌러 옮기기 · 돌리기 · 크기 바꾸기를 해요
     (화면 전체를 덮지 않고 종이 자리에만 손가락을 받는 칸(#pmHit .pm-z)을 둬요 · 글씨 쓰는 중에는 화면 전체)
     수첩을 옮기면 따라가요 · 장을 넘기거나 수첩이 뒤로 가거나 닫히면 사라져요 (떼지 않은 칼집은 없어져요) · 테이프 · ✕ 없음 · 수첩 위에 놓으면 안 붙어요
   - 소리는 뗄 때 '찌익'만 (⚙ 설정의 '✨ 연출 소리' · js/peelfx.js)
   ※ 이 파일이 없어도 다이어리는 정상 동작 (모조지스티커만 '준비 중') */

        const PM_SIDE = 130;                                                             // ✂️ 종이 둘레 이만큼 밖에서부터 가위질을 시작할 수 있어요 (px)
        const PM_W = 360, PM_HR = 2, PM_OUT = 420;
        const PM_HINT = '✂️ <b>가위</b>를 들고 원하는 그림 둘레를 <b>한 바퀴</b> 따라 그려 오려요';
        const PM_HINT_BG = '✂️ <b>가위</b>로 원하는 그림을 오리거나 · 🪡 <b>핀셋</b>으로 종이를 누른 채 끌면 <b>통째로</b> 떼어져요';   // 📄 배경 모조지 (도련 10-23)
        const pmHint = () => pmS.bg ? PM_HINT_BG : PM_HINT;
        const pmScs = () => !window.gdScs || gdScs();   // ✂️ 오리기는 가위로 (js/gdhand.js 문구함) · 🪡 떼기는 핀셋으로 = 스티커 엔진 stkTwz (js/sticker.js)
        const PM_PENS = ['#2f2a2c', '#7a4b3a', '#d0566b', '#3f6fb5'];
        const pmS = { on: false, cv: null, ctx: null, W: 0, H: 0, DPR: 1, raf: 0, hint: '', sheet: null, SH: 0, SC: 1, X: 0, Y: 0, mv: { x: 0, y: 0 },
            pieces: [], fades: [], drag: null, edit: null, z: 1, pen: PM_PENS[0] };
        const pmq = id => document.getElementById(id);
        const pmMk = (w, h) => mkCanvas(w, h, true);   // 🧰 js/util.js (올림)
        const pmR = (a, b) => a + Math.random() * (b - a);
        const pmDist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
        const pmNow = () => performance.now();
        const pmEase = q => 1 - Math.pow(1 - q, 3);
        const pmLoad = src => stkLoad(src, true);                            // 🏷️ 스티커 엔진 (js/sticker.js · 못 받으면 null)
        function pmPoly(c, pts) { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.closePath(); }
        const pmRR = rrPath;   // 🧰 js/util.js
        function pmSpark(c, x, y, r, col) { c.beginPath(); for (let i = 0; i < 8; i++) { const q = i % 2 ? r * .35 : r, a = i * Math.PI / 4; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fillStyle = col; c.fill(); }

        /* ---------- 만들기 : 그림들 → 모조지스티커 한 장 (JPEG · 모서리 · 결은 쓸 때 입혀요) ---------- */
        async function pmMakeSheet(srcs) {
            const ims = (await Promise.all(srcs.map(pmLoad))).filter(Boolean);
            if (!ims.length) throw new Error('no image');
            const n = ims.length, cols = n < 2 ? 1 : n < 5 ? 2 : 3, rows = Math.ceil(n / cols), P = 14, top = 10, foot = 24, W = PM_W;
            const cw = (W - P * 2) / cols, ch = n === 1 ? cw * Math.max(.7, Math.min(1.4, ims[0].height / ims[0].width)) : cw;
            const H = Math.round(top + P + rows * ch + foot);
            const pr = pmMk(W * PM_HR, H * PM_HR), p = pr.getContext('2d'); p.scale(PM_HR, PM_HR);
            const cols4 = ['#ffc7d6', '#ffe08a', '#bfe3ff', '#c9ecc9'];
            for (let i = 0; i < 16; i++) { p.fillStyle = cols4[i % 4]; p.beginPath(); p.arc(pmR(8, W - 8), pmR(8, H - foot), pmR(1.2, 2.2), 0, 7); p.fill(); }   // 자잘한 땡땡이 (그림 밑에)
            for (let r = 0; r <= rows; r++) for (let c = 0; c <= cols; c++) if ((r + c) % 2 === 0) pmSpark(p, P + cw * c + pmR(-4, 4), top + P / 2 + ch * r + pmR(-4, 4), pmR(3.5, 6), cols4[(r + c) % 4]);
            ims.forEach((im, i) => {
                const r = Math.floor(i / cols), inRow = Math.min(cols, n - r * cols), c = i % cols + (cols - inRow) / 2;   // 마지막 줄은 가운데로
                const cx = P + cw * (c + .5) + pmR(-3, 3), cy = top + P / 2 + ch * (r + .5) + pmR(-3, 3);
                const k = Math.min(cw * .88 / im.width, ch * .88 / im.height), dw = im.width * k, dh = im.height * k;
                p.save(); p.translate(cx, cy); p.rotate(n === 1 ? pmR(-.04, .04) : pmR(-.12, .12)); p.drawImage(im, -dw / 2, -dh / 2, dw, dh); p.restore();
            });
            const o = pmMk(W * PM_HR, H * PM_HR), s = o.getContext('2d'); s.scale(PM_HR, PM_HR);
            s.fillStyle = '#fdfaf2'; s.fillRect(0, 0, W, H);
            s.globalAlpha = .88; s.drawImage(pr, 0, 0, W, H); s.globalAlpha = 1;                                        // 살짝 바랜 인쇄
            s.fillStyle = 'rgba(240,228,206,.16)'; s.fillRect(0, 0, W, H);
            s.fillStyle = 'rgba(155,110,120,.55)'; s.font = "13px 'Gaegu', 'Jua', sans-serif"; s.textAlign = 'right'; s.textBaseline = 'alphabetic';
            s.fillText('모조지스티커 · 말랑달콤', W - 10, H - 8);
            return o.toDataURL('image/jpeg', .88);
        }

        /* ---------- 쓰기 : 화면 ---------- */
        function pmBuild() {
            stkRoom({ id: 'pmRoom', cls: 'pel-room pm-room', hit: 'pmHit', down: pmDown, move: pmMove, up: pmUp, resize: () => { if (pmS.on) pmLayout(); },   // 🪟 종이 화면 = 스티커 엔진
                html: `<canvas id="pmCv"></canvas><div id="pmLive" class="pm-live" aria-hidden="true" hidden></div><canvas id="pmTop" class="pm-top" hidden></canvas><div id="pmHit"></div><p class="pel-hint" id="pmHint"></p><button type="button" class="pm-x win-x" id="pmX" onclick="closePaperSheet()" aria-label="닫기">✕</button>
              <div class="pm-pens" id="pmPens" hidden>${PM_PENS.map(c => `<button type="button" data-c="${c}" style="--c:${c}" onclick="pmSetPen('${c}')" aria-label="펜 색"></button>`).join('')}
                <button type="button" class="pm-undo" onclick="pmUndo()">↩️ 지우기</button><button type="button" class="pm-undo" onclick="pmExitEdit()">✅ 다 썼어요</button></div>` });
        }
        /* src : 내스티커의 모조지스티커 한 장 · o.el : 📒 수첩 시트의 종이 그림 (그 위에 겹쳐요) · o.down : 누른 채로 열었으면 그 손가락으로 바로 칼집 */
        async function openPaperSheet(src, o) {
            o = o || {};
            if (!spOpen()) { showMsg('먼저 다이어리를 열어 주세요!'); return false; }   // 🏠 지금 공간 (진짜 다이어리 · 🏪 연습장 · js/space.js)
            const im = await pmLoad(src);
            if (!im) { showMsg('모조지스티커를 열지 못했어요.'); return false; }
            pmBuild();
            const S = pmS;
            S.cv = pmq('pmCv'); S.ctx = S.cv.getContext('2d');
            S.SH = Math.round(PM_W * im.height / im.width);
            S.sheet = pmMk(PM_W * PM_HR, S.SH * PM_HR); const s = S.sheet.getContext('2d'); s.scale(PM_HR, PM_HR);
            pmRR(s, 0, 0, PM_W, S.SH, 6); s.save(); s.clip(); s.drawImage(im, 0, 0, PM_W, S.SH); s.restore();
            if (!o.grained) pmGrain(s, PM_W, S.SH);                                 // 🎒 내 종이는 이미 결이 있어요 (두 번 입히지 않게)
            S.own = o.own || null; if (S.own && !S.own.a0) S.own.a0 = pmInk0();
            S.pieces = []; S.fades = []; S.drag = null; S.edit = null; S.mv = { x: 0, y: 0 }; S.gone = 0; S.back = 0; S.on = true;
            S.live = /<(animate|animateTransform|animateMotion|set)\b|animation\s*:/i.test((window.svgText && svgText(src)) || '') ? { u: src } : null; S.holes = []; pmLiveInit();   // 🎬 움직이는 모조지 (도련 12-17)
            S.bg = true;                                                             // 📄 모든 모조지 (도련 10-29 · 모양 · 배경 구분 없음) : ✂️ 가위로 오리기 · 🪡 핀셋으로 통째로 떼기 (통째로 뗀 종이만 맨 뒤) — 고르는 건 다꾸러
            pmLayout();
            pmq('pmPens').hidden = true;
            S.hint = ''; pmSay(pmHint() + ' · 위쪽 <b>테이프</b>를 끌면 옮겨져요');
            stkShow(S, 'pmRoom', pmFrame);
            return true;
        }
        function closePaperSheet() {
            const S = pmS; if (S.drag && S.drag.seal) S.drag.seal.kill();
            stkHide(S, 'pmRoom'); S.edit = null; const lv = pmq('pmLive'); if (lv) { lv.innerHTML = ''; lv.hidden = true; } const tp = pmq('pmTop'); if (tp) tp.hidden = true; S.live = null;
            if (spKeep() && window.stkReturn) stkReturn();                    // ✨ 스티커 창에서 왔으면 다시 떠요 (🏪 연습장은 아니에요)
        }
        /* 종이는 배경(화면) 한가운데 · 화면이 바뀌어도 (아이패드 돌리기 등) 가운데에 화면 안 크기로 */
        function pmLayout() {
            const S = pmS;
            stkScreen(S);
            S.SC = Math.min((S.W - 32) / PM_W, (S.H - 150) / S.SH, (spKeep() && stkPageScale()) || 1);   // 📏 💻 📱 모든 기기 = 실제 크기 (도련 11-16 · 종이에 보이는 그대로 붙어요 · pmReal) · 화면에 안 들어갈 때만 줄여요 · 🏪 연습장은 화면 크기
            S.X = (S.W - PM_W * S.SC) / 2; S.Y = Math.max(64, (S.H - S.SH * S.SC) / 2 + 8);
            pmShift(S.mv.x, S.mv.y, true);
        }
        /* 종이 옮기기 : 위쪽 테이프를 잡고 끌어요 (화면 밖으로 안 나가게 · ✕ 도 같이 · 칼집 낸 스티커는 종이에 붙어 있어서 같이 가요) */
        function pmShift(dx, dy, base) {
            const S = pmS, w = PM_W * S.SC, h = S.SH * S.SC;
            const [ax, ay] = stkKeep(S.X, S.Y, w, h, dx, dy, { l: 8, t: 64, r: 8, b: 8 }), x = S.X + ax, y = S.Y + ay;   // 화면 밖으로 안 나가게 (스티커 엔진)
            if (base) S.mv = { x: S.mv.x + x - S.X - dx, y: S.mv.y + y - S.Y - dy }; else { S.mv.x += x - S.X; S.mv.y += y - S.Y; }
            S.X = x; S.Y = y;
            const b = pmq('pmX'); if (b) { b.style.left = (S.X + w - 32) + 'px'; b.style.top = S.Y + 'px'; }   // 종이 오른쪽 위 끝 (안쪽)
        }
        /* 손가락 받는 칸 : 종이(테이프 포함) 자리만 (나머지는 페이지가 받아요) · 글씨 쓰는 중에는 화면 전체 */
        function pmZones() {
            const S = pmS, hit = pmq('pmHit'), m = 14, z = [], lift = !S.edit && window.scsLift ? scsLift() : 0, sd = lift ? PM_SIDE : m;   // ✂️ 가위를 들면 종이 아래 (손가락 자리) · 둘레까지 받아요 (밖에서 오려 들어와요)
            if (S.drag) return;                                                          // 끄는 중에는 그대로 (손가락은 누른 칸이 끝까지 받아요)
            if (S.edit) z.push([0, 0, S.W, S.H]);
            else if (!S.gone) z.push([S.X - sd, S.Y - 24, PM_W * S.SC + sd * 2, S.SH * S.SC + 24 + sd + lift]);
            while (hit.children.length < z.length) { const d = document.createElement('div'); d.className = 'pm-z'; hit.appendChild(d); }
            [...hit.children].forEach((d, i) => {
                const q = z[i]; d.hidden = !q; if (!q) return;
                const css = `left:${q[0]}px;top:${q[1]}px;width:${q[2]}px;height:${q[3]}px`; if (d.dataset.css !== css) { d.dataset.css = css; d.style.cssText = css; }
            });
        }
        const pmTape = () => { const S = pmS; return { x: S.X + PM_W * S.SC / 2 - 58, y: S.Y - 15, w: 116, h: 28 }; };
        /* 칼집 낸 스티커는 종이의 제자리에 (종이를 옮기거나 화면이 바뀌어도 같이) */
        function pmSeat(st) { const S = pmS; st.cx = S.X + st.home[0] * S.SC; st.cy = S.Y + st.home[1] * S.SC; st.s = S.SC; st.rot = 0; }
        function pmSay(h) { hintPop(pmq('pmHint'), pmS, h); }   // 💬 js/util.js
        const pmBuzz = buzz;   // 🧰 js/util.js
        /* 종이 결 : 자잘한 알갱이 + 섬유 */
        function pmGrain(c, w, h) {
            c.save(); c.globalCompositeOperation = 'source-atop';
            for (let i = 0; i < w * h / 5; i++) { c.fillStyle = Math.random() < .55 ? 'rgba(130,110,90,.07)' : 'rgba(255,255,255,.4)'; c.fillRect(Math.random() * w, Math.random() * h, .7, .7); }
            c.lineWidth = .45;
            for (let i = 0; i < w * h / 220; i++) {
                const x = Math.random() * w, y = Math.random() * h, a = Math.random() * 7, l = pmR(3, 9);
                c.strokeStyle = Math.random() < .5 ? 'rgba(150,130,110,.09)' : 'rgba(255,255,255,.5)';
                c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a + .6) * l * .5, y + Math.sin(a + .6) * l * .5, x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke();
            }
            c.restore();
        }

        /* ---------- 칼집 내기 (종이 좌표) ---------- */
        const pmToSheet = P => [(P[0] - pmS.X) / pmS.SC, (P[1] - pmS.Y) / pmS.SC];
        const pmPhone = () => innerWidth < 700;                                          // 📱 폰 : 종이가 페이지를 거의 가려서, 뗀 스티커를 붙이는 동안 종이가 비켜 줘요 (씰 종이와 같아요)
        const pmInSheet = (P, m = 0) => { const S = pmS; if (S.gone) return false; return P[0] > S.X - m && P[0] < S.X + PM_W * S.SC + m && P[1] > S.Y - m && P[1] < S.Y + S.SH * S.SC + m; };
        /* 잘린 단면의 보풀 : 종이가 있는 곳에서만 바깥으로 짧게 삐죽 */
        function pmFibers(g, pts, A, AW, ox, oy) {
            g.save(); g.lineWidth = .5; g.lineCap = 'round';
            for (let i = 0; i < pts.length; i++) {
                const a = pts[i], b = pts[(i + 1) % pts.length], L = pmDist(a, b);
                for (let t = 0; t < L; t += 1.4) {
                    if (Math.random() < .45) continue;
                    const x = a[0] + (b[0] - a[0]) * t / L, y = a[1] + (b[1] - a[1]) * t / L;
                    const px = Math.round((x - ox) * PM_HR), py = Math.round((y - oy) * PM_HR);
                    if (px < 0 || py < 0 || px >= AW || py >= A.length / AW / 4 || A[(py * AW + px) * 4 + 3] < 40) continue;
                    const an = Math.random() * 7, l = pmR(.4, 1.5);
                    g.strokeStyle = Math.random() < .7 ? 'rgba(255,251,242,.9)' : 'rgba(220,205,190,.6)';
                    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(an) * l, y + Math.sin(an) * l); g.stroke();
                }
            }
            g.restore();
        }
        function pmCutOut(path) {
            const S = pmS, pts = path.map(P => { const q = pmToSheet(P); return [q[0] + pmR(-.5, .5), q[1] + pmR(-.5, .5)]; });
            let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
            for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
            x0 = Math.max(Math.floor(x0 - 3), -2); y0 = Math.max(Math.floor(y0 - 3), -2); x1 = Math.min(Math.ceil(x1 + 3), PM_W + 2); y1 = Math.min(Math.ceil(y1 + 3), S.SH + 2);
            const w = x1 - x0, h = y1 - y0; if (w < 14 || h < 14) return null;
            const c = pmMk(w * PM_HR, h * PM_HR), g = c.getContext('2d'); g.scale(PM_HR, PM_HR); g.translate(-x0, -y0);
            g.save(); pmPoly(g, pts); g.clip(); g.drawImage(S.sheet, 0, 0, PM_W, S.SH); g.restore();
            let A = g.getImageData(0, 0, c.width, c.height).data, cnt = 0;
            for (let i = 3; i < A.length; i += 16) if (A[i] > 100) cnt++;
            if (cnt * 4 < 220 * PM_HR * PM_HR) return null;
            g.save(); g.globalCompositeOperation = 'source-atop'; pmPoly(g, pts); g.strokeStyle = 'rgba(255,251,243,.9)'; g.lineWidth = 1.4; g.lineJoin = 'round'; g.stroke(); g.restore();   // 하얗게 드러난 단면
            pmFibers(g, pts, A, c.width, x0, y0);
            A = g.getImageData(0, 0, c.width, c.height).data;
            const s = S.sheet.getContext('2d'); s.save(); s.setTransform(PM_HR, 0, 0, PM_HR, 0, 0);                          // 종이의 스티커 자리는 비우고 스티커는 그 자리에 따로 그려요
            pmPoly(s, pts); s.globalCompositeOperation = 'destination-out'; s.fillStyle = '#000'; s.fill(); s.restore();   // 비운 자리 밑에는 뒷종이(이형지)가 보여요 (pmFrame)
            const st = { img: c, fx: pmMk(c.width, c.height), w, h, A, AW: c.width, AH: c.height, home: [x0 + w / 2, y0 + h / 2], pts, rot: 0, s: S.SC, z: ++S.z, lift: 0, squish: 0, born: pmNow(), peel: false };   // fx = ✍️ 글씨 · 구김 (그림과 따로 · 움직이는 모조지도 그 위에 얹어요)
            if (S.live) pmLivePiece(st, x0, y0);
            pmSeat(st); return st;
        }
        function pmHit(st, P) {
            for (const [ox, oy] of [[0, 0], [5, 0], [-5, 0], [0, 5], [0, -5]]) {
                const [lx, ly] = stkToLocal(st, P[0] + ox, P[1] + oy), px = Math.round((lx + st.w / 2) * PM_HR), py = Math.round((ly + st.h / 2) * PM_HR);
                if (px >= 0 && py >= 0 && px < st.AW && py < st.AH && st.A[(py * st.AW + px) * 4 + 3] > 60) return true;
            }
            return false;
        }

        /* ---------- 글씨 · 구김 ---------- */
        function pmEditPose(st) { const S = pmS, E = Math.min((S.W - 48) / st.w, (S.H * .55) / st.h, 4.2); return { cx: S.W / 2, cy: S.H * .44, rot: 0, s: E }; }
        function pmPoseAt(t) {
            const e = pmS.edit, st = e.st, to = pmEditPose(st); let q = pmEase(Math.min(1, (t - e.t0) / 280)); if (e.closing) q = 1 - q;
            return { cx: st.cx + (to.cx - st.cx) * q, cy: st.cy + (to.cy - st.cy) * q, rot: st.rot * (1 - q), s: st.s + (to.s - st.s) * q, q };
        }
        function pmHexA(h, a) { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; }
        function pmInk(st, a, b, v) {
            const g = pmFxG(st), pen = pmS.pen; g.lineCap = 'round'; g.lineJoin = 'round';
            const slow = 1 - Math.min(1, v * 1.6), lw = 1.05 + slow * .45;                 // 천천히 쓸수록 잉크가 더 배어 나와요
            g.shadowColor = pmHexA(pen, .42); g.shadowBlur = (.6 + slow * 1.4) * PM_HR;
            g.strokeStyle = pen; g.lineWidth = lw; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
            g.shadowBlur = 0;
            if (Math.random() < .3) { g.fillStyle = pmHexA(pen, .28); const an = Math.random() * 7, d = lw * pmR(.7, 1.5); g.beginPath(); g.arc(b[0] + Math.cos(an) * d, b[1] + Math.sin(an) * d, pmR(.2, .45), 0, 7); g.fill(); }
            g.restore(); st.fxD = 1;
        }
        function pmFxG(st) {                                                        // ✍️ · 구김 = 스티커 모양 안에만 (fx 판 · 가운데 = 0,0)
            if (!st.fx) st.fx = pmMk(st.img.width, st.img.height);
            const g = st.fx.getContext('2d'); g.save(); g.setTransform(PM_HR, 0, 0, PM_HR, st.w / 2 * PM_HR, st.h / 2 * PM_HR);
            pmPoly(g, st.pts.map(([x, y]) => [x - st.home[0], y - st.home[1]])); g.clip(); return g;
        }
        function pmPieceCv(st) { if (!st.fx) return st.img; const c = pmMk(st.img.width, st.img.height), g = c.getContext('2d'); g.drawImage(st.img, 0, 0); g.drawImage(st.fx, 0, 0); return c; }   // 그림 + 글씨 · 구김 한 장
        function pmCrumple(st) {
            const g = pmFxG(st);
            const Rr = Math.max(st.w, st.h) * .6;
            for (let k = 0; k < 3; k++) {
                const a = Math.random() * Math.PI, ox = pmR(-.25, .25) * st.w, oy = pmR(-.25, .25) * st.h, d = [Math.cos(a), Math.sin(a)], n = [-d[1], d[0]], pts = [];
                for (let i = -3; i <= 3; i++) { const t = i / 3 * Rr, j = pmR(-1, 1) * Rr * .06; pts.push([ox + d[0] * t + n[0] * j, oy + d[1] * t + n[1] * j]); }
                g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts) g.lineTo(p[0], p[1]);
                g.lineTo(pts[6][0] + n[0] * Rr, pts[6][1] + n[1] * Rr); g.lineTo(pts[0][0] + n[0] * Rr, pts[0][1] + n[1] * Rr); g.closePath();
                g.fillStyle = `rgba(95,75,65,${pmR(.03, .06)})`; g.fill();
                const line = (dx, dy, col, lw) => { g.beginPath(); g.moveTo(pts[0][0] + dx, pts[0][1] + dy); for (const p of pts) g.lineTo(p[0] + dx, p[1] + dy); g.strokeStyle = col; g.lineWidth = lw; g.stroke(); };
                line(n[0] * .6, n[1] * .6, 'rgba(255,255,255,.6)', .8); line(0, 0, 'rgba(110,90,80,.25)', .6);
            }
            g.restore(); st.fxD = 1; st.lift = Math.min(3, st.lift + 1); st.squish = pmNow();
        }
        function pmEnterEdit(st) {
            if (!st.fx) st.fx = pmMk(st.img.width, st.img.height);
            const S = pmS, snap = pmMk(st.fx.width, st.fx.height); snap.getContext('2d').drawImage(st.fx, 0, 0);
            S.edit = { st, t0: pmNow(), closing: false, snap }; st.z = ++S.z;
            pmq('pmPens').hidden = false; pmSetPen(S.pen); pmBuzz(6);
            pmSay('스티커 <b>위에만</b> 써져요 ✍️ 다 쓰면 바깥을 톡');
        }
        function pmExitEdit() {
            const S = pmS; if (!S.edit || S.edit.closing) return;
            S.edit.closing = true; S.edit.t0 = pmNow();
            setTimeout(() => { S.edit = null; }, 300);
            pmq('pmPens').hidden = true;
            pmSay('다 썼어요 📝 페이지로 끌어서 붙여요');
        }
        function pmSetPen(c) { pmS.pen = c; document.querySelectorAll('#pmPens button[data-c]').forEach(b => b.classList.toggle('on', b.dataset.c === c)); }
        function pmUndo() { const e = pmS.edit; if (!e) return; const g = e.st.fx.getContext('2d'); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, e.st.fx.width, e.st.fx.height); g.drawImage(e.snap, 0, 0); g.restore(); e.st.fxD = 1; pmSay('지웠어요. 다시 써 보세요'); }

        /* ---------- 손가락 ---------- */
        function pmDown(e) {
            const S = pmS; if (!S.on || S.drag) return;
            e.preventDefault(); const P = [e.clientX, e.clientY];
            const cap = () => stkCap(e.target, e);                                   // ✋ 손가락 붙잡기 (스티커 엔진)
            if (S.edit) {                                                                  // 글씨 쓰는 중
                if (S.edit.closing || pmNow() - S.edit.t0 < 280) return;
                const st = S.edit.st, E = pmEditPose(st), L = [(P[0] - E.cx) / E.s, (P[1] - E.cy) / E.s]; cap();
                if (Math.abs(L[0]) < st.w / 2 + 4 && Math.abs(L[1]) < st.h / 2 + 4) { S.drag = { mode: 'ink', last: L, lt: pmNow() }; pmInk(st, L, L, 0); }
                else S.drag = { mode: 'edittap', start: P };
                return;
            }
            for (const st of [...S.pieces].sort((a, b) => b.z - a.z)) {                    // 칼집 낸 스티커 : 톡 = 글씨 · 끌기 = 떼기 · 꾹 = 구김
                if (st.peel || !pmHit(st, P)) continue;
                cap(); const d = { mode: 'piece', st, start: P, t0: pmNow(), moved: false }; S.drag = d; st.z = ++S.z;
                d.lp = setTimeout(() => { if (S.drag === d && !d.moved) { pmCrumple(st); d.crumpled = true; pmBuzz(30); pmSay(st.lift >= 3 ? '구깃구깃… 가장자리가 많이 들떴어요 😵' : '꾸깃! 구겨진 자국이 남았어요'); } }, 520);
                return;
            }
            if (!pmInSheet(P, 0) && window.gdToolTap) {                                    // 🪡 종이 밖(✂️ 가위를 들면 넓어지는 아래쪽)에 놓인 페이지 문구 = 그 문구를 들어요
                const tool = document.elementsFromPoint(P[0], P[1]).find(n => n.matches && n.matches('.bd-tool:not(.held)') && n.parentElement === spHost());
                if (tool) { gdToolTap(tool, e); return; }
                const bt = document.elementsFromPoint(P[0], P[1]).find(n => n.matches && n.matches('button, input, a, .page-header')); if (bt) { if (bt.matches('button, a')) bt.click(); return; }   // 둘레에 있는 버튼은 그대로 눌려요
            }
            const tp = pmTape();                                                           // 위쪽 테이프 : 종이 옮기기 (📒 수첩에는 없어요)
            if (P[0] > tp.x - 8 && P[0] < tp.x + tp.w + 8 && P[1] > tp.y - 8 && P[1] < tp.y + tp.h + 8) { cap(); S.drag = { mode: 'sheet', last: P }; pmSay('종이를 옮기는 중… ✋'); return; }
            if (S.bg && !(window.gdScs && gdScs()) && pmInSheet(P, 0)) {                // 📄 배경 모조지 : 가위가 아니면 종이 통째로 떼기 (🪡 핀셋으로)
                if (!stkTwz(P[0], P[1])) return;
                cap(); S.drag = { mode: 'whole', start: P }; return;
            }
            const A = pmScs() && window.scsAim ? scsAim(P) : P;                          // 🎯 자르는 자리 = 가위 날 끝 십자선 (누르는 자리보다 위 · js/scissors.js SCS_LIFT)
            const near = pmInSheet(A, 14) || (window.gdScs && gdScs() && pmInSheet(A, PM_SIDE + 110));
            if (near) {
                if (!pmScs()) { if (window.scsSay) scsSay(P[0], P[1]); return; }          // ✂️ 가위를 들어야 오려져요
                const out = !pmInSheet(A, 0);                                                // 🚪 종이 밖에서 시작 = 안으로 들어올 때부터 잘려요
                cap(); const d = S.drag = { mode: 'cut', pts: out ? [] : [A], len: 0, shown: 0, lt: pmNow(), edge: out, at: A };
                if (window.scsCutStart) scsCutStart(P[0], P[1], () => { d.shown = d.len; }); else d.shown = Infinity;   // 자른 선은 싹둑마다 한 토막씩
                pmSay(out ? '종이 <b>끝에서부터</b> 오려 들어가요 ✂️' : '싹둑싹둑… <b>처음 자리</b>까지 한 바퀴 돌아와요'); return;
            }
        }
        /* ✂️ 가위가 한 걸음 (A = 가위 끝의 화면 자리) → 다 오려졌으면 true */
        const pmBox = (m = 0) => { const S = pmS; return [S.X - m, S.Y - m, S.X + PM_W * S.SC + m, S.Y + S.SH * S.SC + m]; };
        const pmIn = (P, B) => P[0] > B[0] && P[1] > B[1] && P[0] < B[2] && P[1] < B[3];
        function pmEdgeAt(I, O) {                                                   // 종이 안 점 I · 밖 점 O 사이에서 종이 끝을 지나는 자리
            const B = pmBox(); let a = I, b = O; for (let i = 0; i < 18; i++) { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (pmIn(m, B)) a = m; else b = m; } return a;
        }
        function pmCross(d, A) {                                                    // 지금 자른 토막이 앞에 자른 선을 만난 곳 → { i 그 토막, X 만난 자리 } (바로 앞 토막들은 빼요)
            const p = d.pts, n = p.length, a = p[n - 1];
            for (let i = 1, run = d.len; i < n; i++) {
                const c = p[i - 1], e = p[i]; run -= pmDist(c, e); if (run < 60) break;
                const rx = A[0] - a[0], ry = A[1] - a[1], sx = e[0] - c[0], sy = e[1] - c[1], k = rx * sy - ry * sx; if (Math.abs(k) < 1e-6) continue;
                const u = ((c[0] - a[0]) * sy - (c[1] - a[1]) * sx) / k, v = ((c[0] - a[0]) * ry - (c[1] - a[1]) * rx) / k;
                if (u >= 0 && u <= 1 && v >= 0 && v <= 1) return { i, X: [a[0] + rx * u, a[1] + ry * u] };
            }
            return null;
        }
        function pmThrough(pts) {                                                   // 끝에서 끝으로 지나갔어요 → 종이 둘레를 돌아 이은 두 모양 가운데 작은 쪽
            const [l, t, r, b] = pmBox(4), w = r - l, h = b - t, T = 2 * (w + h);   // 둘레보다 조금 밖 (끝이 실처럼 남지 않게)
            const on = q => { const L = [[q[0] - l, 3], [r - q[0], 1], [q[1] - t, 0], [b - q[1], 2]].sort((x, y) => x[0] - y[0])[0][1], x = Math.max(0, Math.min(w, q[0] - l)), y = Math.max(0, Math.min(h, q[1] - t)); return L === 0 ? x : L === 1 ? w + y : L === 2 ? w + h + w - x : 2 * w + h + h - y; };
            const at = s => { s = ((s % T) + T) % T; return s < w ? [l + s, t] : s < w + h ? [r, t + s - w] : s < 2 * w + h ? [r - (s - w - h), b] : [l, b - (s - 2 * w - h)]; };
            const A = on(pts[0]), Z = on(pts[pts.length - 1]), C = [0, w, w + h, 2 * w + h];
            const go = f => { const D = f ? ((A - Z) % T + T) % T : ((Z - A) % T + T) % T, M = C.map(c => f ? ((c - Z) % T + T) % T : ((Z - c) % T + T) % T).filter(x => x > 0 && x < D).sort((x, y) => x - y); return pts.concat([0, ...M, D].map(x => at(f ? Z + x : Z - x))); };
            const area = p => Math.abs(p.reduce((s, q, i) => { const n = p[(i + 1) % p.length]; return s + q[0] * n[1] - n[0] * q[1]; }, 0)) / 2, a = go(true), c = go(false);
            return area(a) < area(c) ? a : c;
        }
        function pmCutTo(d, A) {
            const B = pmBox(), was = d.at, inn = pmIn(A, B); d.at = A;
            if (d.edge && !d.pts.length) {                                             // 아직 종이 밖
                if (!inn) return false; d.pts = [pmEdgeAt(A, was)]; d.len = d.shown = 0; pmSay('싹둑싹둑… 그림을 돌아 <b>들어온 칼집</b>을 만나거나 종이 <b>밖으로</b> 나가요');
            }
            if (d.edge && !inn) {                                                      // 종이 밖으로 나갔어요
                const X = pmEdgeAt(d.pts[d.pts.length - 1], A); d.len += pmDist(X, d.pts[d.pts.length - 1]); d.pts.push(X);
                if (d.len > 30) { d.pts = pmThrough(d.pts); return true; }
                d.pts = []; d.len = d.shown = 0; return false;                           // 끝만 스쳤어요 = 다시 밖에서
            }
            const hit = d.len > 90 && pmCross(d, A);
            if (hit) { d.pts = [hit.X].concat(d.pts.slice(hit.i)); return true; }       // 자른 선끼리 만났어요 = 그 안쪽 모양
            d.len += pmDist(A, d.pts[d.pts.length - 1]); d.pts.push(A);
            return !d.edge && d.len > 90 && d.pts.length > 14 && pmDist(A, d.pts[0]) < 20;
        }
        function pmMove(e) {
            const S = pmS, d = S.drag; if (!d) return;
            const P = [e.clientX, e.clientY];
            if (d.mode === 'sheet') { pmShift(P[0] - d.last[0], P[1] - d.last[1]); d.last = P; return; }
            if (d.mode === 'cut') {
                const A = window.scsAim ? scsAim(P) : P;                                     // 🎯 십자선 자리로 오려요
                const L = d.at, l = pmDist(A, L); if (l < 2.5) return;
                for (let i = 1, n = Math.ceil(l / 8); i <= n; i++) if (pmCutTo(d, [L[0] + (A[0] - L[0]) * i / n, L[1] + (A[1] - L[1]) * i / n])) { pmFinishCut(); return; }   // 빨리 그어도 촘촘히
                return;
            }
            if (d.mode === 'ink') {
                const st = S.edit.st, E = pmEditPose(st), L = [(P[0] - E.cx) / E.s, (P[1] - E.cy) / E.s], t = pmNow(), l = pmDist(L, d.last);
                if (l < .25) return;
                const v = l / Math.max(1, t - d.lt); pmInk(st, d.last, L, v);
                d.last = L; d.lt = t; return;
            }
            if (d.mode === 'whole') {                                                    // 📄 배경 모조지 : 조금 끌면 종이 한 장이 통째로 스티커가 되어 말려 떼어져요
                if (pmDist(P, d.start) < 7) return;
                const st = pmWhole(); if (!st) { S.drag = null; return; }
                S.pieces.push(st);
                d.mode = 'piece'; d.st = st; d.moved = true; d.t0 = pmNow();
                d.seal = pmPeel(st, d.start);
                if (d.seal) d.seal.move(P[0], P[1]); else S.drag = null;
                return;
            }
            if (d.mode === 'piece') {
                if (d.seal) { d.seal.move(P[0], P[1]); return; }
                if (pmDist(P, d.start) < 7 || d.crumpled) return;
                d.moved = true; clearTimeout(d.lp);
                if (!stkTwz(P[0], P[1])) { S.drag = null; return; }   // 🪡 떼는 건 핀셋으로 (톡 = 글씨 · 꾹 = 구김은 그대로)
                d.seal = pmPeel(d.st, d.start);
                if (d.seal) d.seal.move(P[0], P[1]); else S.drag = null;
            }
        }
        /* 🏷️ 씰스티커처럼 가장자리부터 떼기 (js/peelfx.js pfxSeal) : 다 떼면 손가락을 따라와요 · 페이지에 놓으면 붙고 아니면 종이의 제자리로 */
        function pmPeel(st, at) {
            const S = pmS; if (!window.pfxSeal) return null;
            pmSeat(st); st.peel = true;
            const back = msg => { st.peel = false; st.squish = pmNow(); if (S.gone) { S.gone = 0; S.back = pmNow(); } if (msg) pmSay(msg); };
            pmSay('찌익… 끝까지 <b>떼어</b> 내요');
            const seal = pfxSeal({ src: pmPieceCv(st), cx: st.cx, cy: st.cy, w: st.w * st.s, h: st.h * st.s, rot: 0, x: at[0], y: at[1], soft: !!st.bg, real: () => pmReal(st),   // 📏 떨어지는 순간 페이지에 붙을 실제 크기로   // 📄 배경 모조지 = 큰 종이라 귀퉁이부터 천천히 말려요 (10-24)
                onDetach: () => { if (pmPhone()) { S.gone = pmNow(); S.back = 0; } pmBuzz(15); pmSay('톡! 떼어졌어요 ✨ <b>페이지</b>에 놓으면 붙어요'); },   // 📱 종이는 스르르 비켜요 (놓으면 다시)
                onCancel: () => { back('조금만 더! 끝까지 떼어야 해요'); },
                onDrop: (cx, cy, rot) => {
                    if (!S.on) return;
                    const away = !!S.gone, pg = spPage(), r = pg && pg.getBoundingClientRect();
                    if (st.bg && r) {                                                        // 📄 배경 모조지는 커서 가운데가 페이지 밖으로 나가기 쉬워요 → 종이가 페이지에 걸쳐 있으면 가운데를 페이지 안으로
                        const hw = st.w * S.SC / 2, hh = st.h * S.SC / 2;
                        if (cx + hw > r.left && cx - hw < r.right && cy + hh > r.top && cy - hh < r.bottom) { cx = Math.min(r.right - 12, Math.max(r.left + 12, cx)); cy = Math.min(r.bottom - 12, Math.max(r.top + 12, cy)); }
                    }
                    if (away) { S.gone = 0; S.back = pmNow(); }
                    if (r && (away || !pmInSheet([cx, cy])) && cx >= r.left && cx <= r.right && cy >= r.top && cy <= r.bottom) { 
                        if (stkDoneBack(() => { if (S.on && S.pieces.includes(st)) back(); })) return;   // ✅ 완성한 페이지 = 확인하면 종이의 제자리로 (js/sticker.js)
                        st.cx = cx; st.cy = cy; st.rot = rot; st.s = S.SC; pmStick(st); return;
                    }
                    back('페이지 위에 놓아야 붙어요 · 종이에 다시 붙여 뒀어요');
                } });
            return seal;
        }
        /* 📄 배경 모조지 : 종이 한 장 전체를 스티커 하나로 (네 귀퉁이 둘레) */
        function pmWhole() {
            const S = pmS, w = PM_W * S.SC, h = S.SH * S.SC, x = S.X, y = S.Y, pts = [];
            const N = 12; for (let i = 0; i < N; i++) pts.push([x + w * i / N, y]); for (let i = 0; i < N; i++) pts.push([x + w, y + h * i / N]);
            for (let i = 0; i < N; i++) pts.push([x + w - w * i / N, y + h]); for (let i = 0; i < N; i++) pts.push([x, y + h - h * i / N]);
            const st = pmCutOut(pts); if (st) st.bg = true;
            return st;
        }
        /* 한 바퀴 다 그리면 그 모양대로 칼집 : 스티커는 종이에 그대로 붙어 있어요 (떨어지지 않아요) */
        function pmFinishCut() {
            const S = pmS, d = S.drag; S.drag = null;
            if (window.scsCutEnd) scsCutEnd(true);                                          // 마지막 싹둑
            const st = pmCutOut(d.pts);
            if (!st) { S.fades.push({ pts: d.pts, len: d.len, t0: pmNow() }); pmSay('여긴 종이가 거의 없어요. 남은 그림을 오려 보세요'); return; }
            S.pieces.push(st); st.squish = pmNow(); pmBuzz(18);
            pmSay('싹둑! 오려졌어요 ✂️ <b>🪡 핀셋</b>으로 누른 채 끌어서 떼어 내요 · 톡 = ✍️ 글씨');
        }
        function pmUp(e) {
            const S = pmS, d = S.drag; if (!d) return;
            S.drag = null;
            if (d.mode === 'sheet') { pmSay(pmHint()); return; }
            if (d.mode === 'cut') {
                if (!d.edge && d.len > 90 && pmDist(d.pts[d.pts.length - 1], d.pts[0]) < 44) { S.drag = d; pmFinishCut(); return; }
                if (window.scsCutEnd) scsCutEnd(false);
                S.fades.push({ pts: d.pts, len: d.len, t0: pmNow() });
                if (d.edge) { pmSay(d.pts.length ? '아쉬워요! <b>들어온 칼집</b>을 만나거나 종이 <b>밖으로</b> 나가야 오려져요' : '가위 끝 <b>＋</b>가 종이를 지나가게 그어요'); return; }
                pmSay(d.len < 60 ? '그림 둘레를 <b>쭉 이어서</b> 따라 그려요' : '아쉬워요! <b>처음 자리</b>까지 돌아와야 오려져요'); return;
            }
            if (d.mode === 'whole') { pmSay(PM_HINT_BG); return; }                       // 톡 = 떼는 법 알려 주기
            if (d.mode === 'edittap') { if (pmDist([e.clientX, e.clientY], d.start) < 12) pmExitEdit(); return; }
            if (d.mode === 'piece') {
                clearTimeout(d.lp);
                if (d.seal) { d.seal.up(); return; }                                               // 떼던 중 : 다 뗐으면 놓은 자리에 · 아니면 제자리로 (pmPeel)
                if (!d.crumpled) pmEnterEdit(d.st);
            }
        }

        /* 놓은 자리에 붙이기 : 화면에 보이던 크기 · 기울기 그대로 (js/piecebag.js 와 같은 방법) */
        /* 📏 오린 조각이 페이지에 붙을 화면 크기 (도련 11-16 · 실제 크기 비율) : 종이 1px = 스티커 그림 px (모조지 가로 360 = 예전 페이지 360px) → 지금 페이지 (js/sticker.js stkPageScale) */
        function pmReal(st) { const k = spKeep() && stkPageScale(); return k ? { w: st.w * k, h: st.h * k } : null; }
        function pmStick(st) {
            const S = pmS;
            const q = Math.min(1, PM_OUT / Math.max(st.img.width, st.img.height)), o = pmMk(st.img.width * q, st.img.height * q);
            o.getContext('2d').drawImage(pmPieceCv(st), 0, 0, o.width, o.height);
            S.pieces = S.pieces.filter(p => p !== st); if (st.lv) { st.lv.remove(); st.lv = null; }
            const lsrc = S.live ? pmLiveOut(st) : '';                              // 🎬 움직이는 모조지 = 오린 모양 그대로 움직이는 그림 (사진으로 굳히지 않아요)
            if (S.live) S.holes.push(st.pts);
            const R = pmReal(st) || { w: st.w * st.s, h: st.h * st.s };
            const el = stkStick({ src: lsrc || cvSmall(o), cx: st.cx, cy: st.cy, w: R.w, h: R.h, deg: stkDeg(st.rot, .5),   // 📄 붙이기 = 스티커 엔진 (js/sticker.js) · 🗜 크롬 WebP 0.9 · 사파리 PNG
                mark: el => { el.dataset.float = 1; },                         // 📄 모조지스티커 표시 (다듬기 종류 · 옮길 때 살짝 떠요)
                after: (el, pg) => { if (st.bg) {                                                               // 통째로 뗀 종이만 (가위로 오린 건 보통 스티커처럼 위에)                                                       // 📄 배경 모조지 : 다른 스티커 · 글 뒤 맨 아래에 깔려요 (↕️ 순서 메뉴와 같은 방법 · js/ellayer.js layerMove)
                    const L = [...pg.querySelectorAll(':scope > .element-box')].filter(x => x !== el).map((x, i) => [x, parseInt(x.style.zIndex) || 1, i]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map(a => a[0]);
                    [el].concat(L).forEach((x, n) => { x.style.zIndex = n + 1; });
                    if (typeof zIndexCounter !== 'undefined') zIndexCounter = L.length + 2;
                    el.dataset.bgp = 1;
                } },
                own: S.own && window.ownPaper ? pmOwnSave : null });             // 🎒 오린 자리는 영원히 비어요 · 남은 종이는 계속 (js/own.js)
            if (!el) return;
            pmBuzz(8);
            pmSay('꾹! 붙였어요 ✨ 다른 그림도 오려 보세요');
        }

        /* 🎒 남은 종이 : 종이(오린 자리는 비어 있어요) + 아직 안 뗀 칼집 조각을 제자리에 다시 → 그림 한 장 · 남은 비율 */
        function pmInk0() {
            const S = pmS, d = S.sheet.getContext('2d').getImageData(0, 0, S.sheet.width, S.sheet.height).data; let n = 0;
            for (let i = 3; i < d.length; i += 32) if (d[i] > 100) n++;
            return n || 1;
        }
        function pmOwnSave(el) {
            const S = pmS, c = pmMk(S.sheet.width, S.sheet.height), g = c.getContext('2d');
            g.drawImage(S.sheet, 0, 0);
            g.setTransform(PM_HR, 0, 0, PM_HR, 0, 0);
            for (const st of S.pieces) g.drawImage(pmPieceCv(st), st.home[0] - st.w / 2, st.home[1] - st.h / 2, st.w, st.h);   // 칼집만 낸 조각은 종이에 그대로 붙어 있어요
            const d = g.getImageData(0, 0, c.width, c.height).data; let n = 0;
            for (let i = 3; i < d.length; i += 32) if (d[i] > 100) n++;
            const left = n / (S.own.a0 || 1), img = S.live ? pmLiveRest() : cvSmall(c);   // 🗜 남은 종이도 (도련 11-04) · 🎬 움직이는 모조지 = 움직이는 그림 + 오려 간 자리만 비워요
            const t = pmMk(120, Math.round(120 * c.height / c.width)); t.getContext('2d').drawImage(c, 0, 0, t.width, t.height);
            let th = ''; try { th = t.toDataURL('image/webp', .8); } catch (e) {} if (!/^data:image\/webp/.test(th)) th = t.toDataURL('image/png');
            if (el) el.dataset.own = S.own.id;
            ownPaper(S.own.id, img, th, left, el, S.own.a0).catch(er => console.warn('모조지를 아직 못 고쳤어요 (다시 해요) :', er));
            if (left <= .04) { pmSay('종이를 다 썼어요 ✨'); setTimeout(closePaperSheet, 700); }
        }

        /* ---------- 🎬 움직이는 모조지 (도련 12-17 '6개 상품 모두 움직임' · 시안 = 모조지_움직임_가위_시안.html) ----------
           캔버스는 지금처럼 다 그려요 (첫 장면 · 칼집 선 · 그림자 · 떼기) + 그 위에 움직이는 그림 층 (#pmLive)
           - 종이 = 움직이는 그림에서 오린 자리만 비워요 (mask) · 오린 조각 = 움직이는 그림에 오린 모양 창문 (clipPath) → 오려도 계속 움직여요
           - 종이 · 조각마다 그림 한 벌 (같은 순간으로 맞춰요 · setCurrentTime) · ✍️ 글씨 · 구김 (fx) 은 그 위에 한 장
           - 떼는 동안 (핀셋 · 말려 떼기) · 글씨 쓰는 동안 다른 조각 = 캔버스 그림 (멈춘 모습) · 붙이면 다시 움직여요 */
        function pmLiveInit() {
            const S = pmS, L = pmq('pmLive'); if (!L) return; L.innerHTML = ''; L.hidden = !S.live; const tp = pmq('pmTop'); if (tp) tp.hidden = !S.live; if (!S.live) return;
            const W = PM_W, H = S.SH, art = (window.svgNest && svgNest(S.live.u, W, H, 'pm')) || '';
            if (!art) { S.live = null; L.hidden = true; return; }
            L.innerHTML = `<svg class="pm-lsheet" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><defs><clipPath id="pmRnd"><rect width="${W}" height="${H}" rx="6"/></clipPath><mask id="pmHoles" maskUnits="userSpaceOnUse" x="-20" y="-20" width="${W + 40}" height="${H + 40}"><rect x="-20" y="-20" width="${W + 40}" height="${H + 40}" fill="#fff"/></mask></defs><g clip-path="url(#pmRnd)" mask="url(#pmHoles)">${art}</g></svg>`;
        }
        const pmPts = pts => pts.map(([x, y]) => x.toFixed(1) + ',' + y.toFixed(1)).join(' ');
        function pmLivePiece(st, x0, y0) {
            const S = pmS, L = pmq('pmLive'), M = L && L.querySelector('#pmHoles'); if (!M) return;
            M.insertAdjacentHTML('beforeend', `<polygon points="${pmPts(st.pts)}" fill="#000"/>`);   // 종이에서 그 자리는 비워요 (캔버스와 같이)
            const id = 'pmc' + st.z, sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
            sv.setAttribute('class', 'pm-lpc'); sv.setAttribute('viewBox', `${x0} ${y0} ${st.w} ${st.h}`); sv.setAttribute('preserveAspectRatio', 'none');
            sv.innerHTML = `<defs><clipPath id="${id}"><polygon points="${pmPts(st.pts)}"/></clipPath></defs><g clip-path="url(#${id})">${svgNest(S.live.u, PM_W, S.SH, 'pp')}</g><image class="fx" x="${x0}" y="${y0}" width="${st.w}" height="${st.h}" preserveAspectRatio="none"/>`;   // (use 로 같이 쓰면 크롬에서 움직임이 멈춰요 → 그림을 한 벌씩)
            L.appendChild(sv); st.lv = sv; st.x0 = x0; st.y0 = y0;
            const sh = L.querySelector('.pm-lsheet'); try { if (sh && sv.setCurrentTime) sv.setCurrentTime(sh.getCurrentTime()); } catch (e) { }   // 종이와 같은 순간부터 (따로 시작하면 오린 자리에서 어긋나 보여요)
        }
        function pmTopCtx() {                                                     // 움직이는 그림 위 판 (테이프 · 오리는 선) = 캔버스와 같은 크기
            const S = pmS, c = pmq('pmTop'); c.hidden = false; if (c.width !== S.cv.width || c.height !== S.cv.height) { c.width = S.cv.width; c.height = S.cv.height; }
            const x = c.getContext('2d'); x.setTransform(S.DPR, 0, 0, S.DPR, 0, 0); x.clearRect(0, 0, S.W, S.H); return x;
        }
        function pmLiveFrame(t, bo) {
            const S = pmS, L = pmq('pmLive'); if (!L) return;
            L.style.opacity = bo; const sh = L.querySelector('.pm-lsheet');
            if (sh) { const st = sh.style; st.left = S.X + 'px'; st.top = S.Y + 'px'; st.width = PM_W * S.SC + 'px'; st.height = S.SH * S.SC + 'px'; st.visibility = S.edit || S.gone ? 'hidden' : 'visible'; }
            for (const st of S.pieces) {
                if (!st.lv) continue; const ed = S.edit && S.edit.st === st, p = ed ? pmPoseAt(t) : st, v = !st.peel && (!S.edit || ed);
                const y = st.lv.style; y.visibility = v ? 'visible' : 'hidden'; if (!v) continue;
                y.left = (p.cx - st.w / 2) + 'px'; y.top = (p.cy - st.h / 2) + 'px'; y.width = st.w + 'px'; y.height = st.h + 'px'; y.transform = `rotate(${p.rot}rad) scale(${p.s})`; y.zIndex = ed ? 9 : st.z;
                if (st.fxD && (!S.drag || S.drag.mode !== 'ink' || t - (st.fxT || 0) > 160)) { st.fxD = 0; st.fxT = t; const im = st.lv.querySelector('.fx'); if (im) im.setAttribute('href', st.fx.toDataURL('image/png')); }   // ✍️ 글씨 · 구김 (쓰는 동안은 0.16초마다)
            }
        }
        function pmFxUrl(st) { const g = st.fx.getContext('2d').getImageData(0, 0, st.fx.width, st.fx.height).data; for (let i = 3; i < g.length; i += 16) if (g[i]) return st.fx.toDataURL('image/png'); return ''; }
        function pmLiveOut(st) {                                                  // 📄 페이지에 붙일 한 장 = 움직이는 그림 + 오린 모양 + 하얀 단면 + 글씨 · 구김
            const S = pmS, x0 = st.x0, y0 = st.y0, fx = pmFxUrl(st), art = svgNest(S.live.u, PM_W, S.SH, 'ps');
            return svgData(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x0} ${y0} ${st.w} ${st.h}" width="${st.w * PM_HR}" height="${st.h * PM_HR}"><defs><clipPath id="c"><polygon points="${pmPts(st.pts)}"/></clipPath></defs><g clip-path="url(#c)">${art}</g><polygon points="${pmPts(st.pts)}" fill="none" stroke="rgba(255,251,243,.9)" stroke-width="1.4" stroke-linejoin="round"/>${fx ? `<image href="${fx}" x="${x0}" y="${y0}" width="${st.w}" height="${st.h}" preserveAspectRatio="none"/>` : ''}</svg>`);
        }
        function pmLiveRest() {                                                   // 🎒 남은 종이 = 움직이는 그림 + 붙여 간 자리만 비워요 (칼집만 낸 조각은 종이에 그대로) · ✍️ 아직 안 뗀 조각의 글씨는 빠져요
            const S = pmS, art = svgNest(S.live.u, PM_W, S.SH, 'po');
            return svgData(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PM_W} ${S.SH}" width="${PM_W * PM_HR}" height="${S.SH * PM_HR}"><defs><mask id="h" maskUnits="userSpaceOnUse" x="-20" y="-20" width="${PM_W + 40}" height="${S.SH + 40}"><rect x="-20" y="-20" width="${PM_W + 40}" height="${S.SH + 40}" fill="#fff"/>${S.holes.map(p => `<polygon points="${pmPts(p)}" fill="#000"/>`).join('')}</mask></defs><g mask="url(#h)">${art}</g></svg>`);
        }

        /* ---------- 그리기 ---------- */
        /* 칼집 낸 스티커 : 종이 제자리에 납작하게 + 칼집 선 · ✍️ 글씨 쓸 때(pose)는 크게 들어 올려서 */
        function pmDrawPiece(c, st, t, pose) {
            const S = pmS, p = pose || st, d = S.drag;
            let sc = p.s;
            if (st.squish) { const q = Math.min(1, (t - st.squish) / 280); sc *= 1 + Math.sin(q * Math.PI * 2) * (1 - q) * .035; if (q >= 1) st.squish = 0; }
            if (d && d.mode === 'piece' && d.st === st && !d.moved && !d.crumpled) sc *= 1 - .035 * Math.min(1, (t - d.t0) / 520);
            c.save();
            if (pose) { c.shadowColor = 'rgba(60,40,50,.28)'; c.shadowBlur = 18; c.shadowOffsetY = 8; }
            else if (st.lift) { c.shadowColor = `rgba(80,50,60,${.12 + st.lift * .04})`; c.shadowBlur = 1 + st.lift * 1.5; c.shadowOffsetY = st.lift * .5; }   // 구겨지면 가장자리가 살짝 들떠요
            c.translate(p.cx, p.cy); c.rotate(p.rot); c.scale(sc, sc); c.drawImage(st.img, -st.w / 2, -st.h / 2, st.w, st.h); if (st.fx) { c.shadowColor = 'transparent'; c.drawImage(st.fx, -st.w / 2, -st.h / 2, st.w, st.h); } c.restore();
            if (pose) return;
            const born = Math.min(1, (t - st.born) / 320);                                       // ✂️ 칼집 선 (종이 좌표 → 화면)
            c.save(); c.translate(S.X, S.Y); c.scale(S.SC, S.SC); pmPoly(c, st.pts); c.lineJoin = 'round';
            c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1.6 / S.SC; c.stroke();
            c.strokeStyle = `rgba(95,70,72,${.35 + (1 - born) * .4})`; c.lineWidth = .8 / S.SC; c.stroke(); c.restore();
        }
        function pmDrawCut(c, d, alpha, t) {
            const pts = d.pts; if (pts.length < 2) return;
            const lim = alpha === 1 && d.shown != null ? d.shown : Infinity;                 // ✂️ 오리는 중 : 싹둑한 데까지만 (js/scissors.js scs)
            c.save(); c.globalAlpha = alpha; c.lineJoin = 'round'; c.lineCap = 'round';
            c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
            for (let i = 1, run = 0; i < pts.length; i++) { const l = pmDist(pts[i - 1], pts[i]); if (run + l > lim) { const q = (lim - run) / l; c.lineTo(pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * q, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * q); break; } run += l; c.lineTo(pts[i][0], pts[i][1]); }
            c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2.4; c.stroke(); c.strokeStyle = 'rgba(70,52,58,.75)'; c.lineWidth = 1.1; c.stroke();
            if (alpha === 1) {
                const S0 = pts[0];
                if (d.len > 50 && !d.edge) { const pu = .5 + .5 * Math.sin(t / 160); c.setLineDash([4, 4]); c.strokeStyle = `rgba(210,90,120,${.45 + pu * .4})`; c.lineWidth = 1.6; c.beginPath(); c.arc(S0[0], S0[1], 20 + pu * 3, 0, 7); c.stroke(); c.setLineDash([]); }
            }
            c.restore();
        }
        /* 종이 위쪽 마스킹테이프 (잡고 옮기는 손잡이) */
        const pmDrawTape = c => stkTape(c, pmTape(), .88);                  // ✋ 잡고 옮겨요 테이프 (스티커 엔진)
        function pmFrame() {
            const S = pmS; if (!S.on) return;
            const c = stkClear(S), t = pmNow();                                  // 🎞️ 스티커 엔진
            const bo = stkAway(S, t, 220);                                       // 📱 비켜 줄 때 스르르
            if (bo > 0) {
                c.save(); c.globalAlpha = bo; c.shadowColor = 'rgba(90,60,70,.2)'; c.shadowBlur = 6; c.shadowOffsetY = 2;
                pmRR(c, S.X, S.Y, PM_W * S.SC, S.SH * S.SC, 6 * S.SC); c.fillStyle = '#ebe2d0'; c.fill(); c.restore();   // 뒷종이(이형지) : 스티커를 떼면 보여요
                c.save(); c.globalAlpha = bo; c.drawImage(S.sheet, S.X, S.Y, PM_W * S.SC, S.SH * S.SC); c.restore();
                if (!S.live) { c.save(); c.globalAlpha = bo; pmDrawTape(c); c.restore(); }
            }
            const bx = pmq('pmX'); if (bx) { bx.style.opacity = bo; bx.style.visibility = bo > 0 ? 'visible' : 'hidden'; }
            S.pieces.forEach(pmSeat);
            if (bo > 0) { c.save(); c.globalAlpha = bo; for (const st of [...S.pieces].sort((a, b) => a.z - b.z)) if (!st.peel && (!S.edit || S.edit.st !== st)) pmDrawPiece(c, st, t); c.restore(); }
            const ct = S.live ? pmTopCtx() : c;                                   // 🎬 움직이는 모조지 = 테이프 · 오리는 선은 움직이는 그림 위 판에
            if (S.live && bo > 0) { ct.save(); ct.globalAlpha = bo; pmDrawTape(ct); ct.restore(); }
            S.fades = S.fades.filter(f => { const q = (t - f.t0) / 600; if (q >= 1) return false; pmDrawCut(ct, f, 1 - q, t); return true; });
            if (S.drag && S.drag.mode === 'cut') pmDrawCut(ct, S.drag, 1, t);
            pmZones();
            if (S.edit) { const p = pmPoseAt(t); c.fillStyle = `rgba(80,50,62,${.32 * p.q})`; c.fillRect(0, 0, S.W, S.H); pmDrawPiece(c, S.edit.st, t, p); }
            if (S.live) pmLiveFrame(t, bo);
            S.raf = requestAnimationFrame(pmFrame);
        }

        window.pmTest = { get S() { return pmS; }, cut(path) { const st = pmCutOut(path); if (st) { pmS.pieces.push(st); st.squish = pmNow(); } return !!st; } };   // 🧪 시험용 (tests/t_paperanim.py · 가위 없이 칼집)
        window.pmMakeSheet = pmMakeSheet; window.openPaperSheet = openPaperSheet; window.closePaperSheet = closePaperSheet;
        window.pmSetPen = pmSetPen; window.pmUndo = pmUndo; window.pmExitEdit = pmExitEdit;
