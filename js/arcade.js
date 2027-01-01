/* 말랑달콤 다이어리 - js/arcade.js
   🕹 오락실 : 게임 표(ARCADE_GAMES) · 창 · 점수 · 소리
   쓰는 부품 : arcmove · arcmind · sound · hof · pref · service · settings */

/* 🕹️ 말랑 오락실 : 옛날 오락실 느낌의 미니 게임 + 🧠 두뇌 게임 (카페 → 🕹️ 오락실)
   - 옛날 게임을 그대로 옮긴 게 아니라, 누구나 쓸 수 있는 '게임 방식'으로 새로 만든 말랑달콤 게임이에요.
   - 그림은 이모지 + 직접 그린 도형, 소리는 브라우저가 만드는 8비트 소리 (파일 없음 · 트래픽 0)
   - 최고 점수는 놀이 기록(설정/기록.json)에 함께 저장 → PC · 휴대폰 어디서나 같은 기록 (새 기록이 나올 때만 바뀌어요)
     로그인하지 않은(게스트) 때만 이 기기에 기억
   - 휴대폰 : 손가락(끌기 · 탭 · 밀기) + 화면 방향 버튼 / PC : 키보드(방향키 · 스페이스) · 마우스
   - 새 게임 추가 : 아래 ARCADE_GAMES 에 { id, name, icon, desc, how, W, H, pad, create } 를 하나 더 넣어요.
       create(host) 는 { update(dt), draw(ctx), down(x,y), move(x,y,dx,dy), up(), key(code), swipe(dir) } 를 돌려줘요. (필요한 것만)
       host : score(n) · addScore(n) · lives(n) · over() · sfx(이름) · W · H · t(놀이 시간)
   ※ 이 파일이 없어도 다이어리는 정상 동작 (오락실만 '준비 중') */

        const ARCADE_BEST_KEY = 'malang_arcade_best';      // 게스트용 (이 기기)
        const ARCADE_BEST_SYNC = 'diary_arcade_best';      // 설정 저장소 키 (드라이브 설정/기록.json)
        const AR_DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
        const AR_OPP = { up: 'down', down: 'up', left: 'right', right: 'left' };
        const arRand = (a, b) => a + Math.random() * (b - a);
        const arPick = a => a[Math.floor(Math.random() * a.length)];
        const arClamp = clampN;   // 🧰 js/util.js
        function arEmoji(ctx, ch, x, y, size) {
            ctx.font = size + 'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(ch, x, y);
        }
        function arRound(ctx, x, y, w, h, r) {
            ctx.beginPath();
            if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
            else { ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
        }
        function arText(ctx, s, x, y, size, color, align) {
            ctx.font = 'bold ' + size + 'px "Press Start 2P", monospace';
            ctx.textAlign = align || 'center'; ctx.textBaseline = 'middle';
            ctx.fillStyle = color; ctx.fillText(s, x, y);
        }

        /* ---------- 게임 목록 ---------- */
        const ARCADE_GAMES = [
            { id: 'shooter', name: '별사탕 비행대', icon: '🚀', color: '#6c5ce7', desc: '말랑 비행기로 캔디 몬스터를 물리쳐요', how: ['손가락으로 끌어서 움직여요 · 발사는 자동', '방향키로 움직여요 · 발사는 자동'], W: 360, H: 560, create: arShooter },
            { id: 'breakout', name: '젤리 벽돌깨기', icon: '🧱', color: '#e17055', desc: '공을 튕겨 마카롱 젤리 블록을 깨요', how: ['손가락으로 받침대를 끌고, 떼면 공이 출발', '← → 로 움직이고 스페이스로 출발'], W: 360, H: 540, create: arBreakout },
            { id: 'maze', name: '사탕 미로', icon: '🍬', color: '#fd79a8', desc: '사탕을 모으며 유령을 피해요 · 🍓를 먹으면 반격!', how: ['화면을 밀거나 아래 버튼으로 방향을 바꿔요', '방향키로 움직여요'], W: 360, H: 380, pad: true, create: arMaze },
            { id: 'mole', name: '말랑이 뿅망치', icon: '🐹', color: '#00b894', desc: '45초 동안 튀어나오는 말랑이를 톡톡! 💣는 피해요', how: ['튀어나온 말랑이를 손가락으로 톡', '튀어나온 말랑이를 마우스로 클릭'], W: 360, H: 480, create: arMole },
            { id: 'snake', name: '애벌레 냠냠', icon: '🐛', color: '#55a630', desc: '과일을 먹고 길어져요 · 벽과 내 몸은 조심', how: ['화면을 밀거나 아래 버튼으로 방향을 바꿔요', '방향키로 방향을 바꿔요'], W: 360, H: 380, pad: true, create: arSnake },
            { id: 'runner', name: '토끼 점프', icon: '🐰', color: '#0984e3', desc: '장애물을 뛰어넘으며 멀리 달려요 · 🍬는 보너스', how: ['화면을 톡 하면 점프 (두 번 톡 = 2단 점프)', '스페이스로 점프 (두 번 = 2단 점프)'], W: 360, H: 420, create: arRunner },
            { id: 'memory', name: '말랑 짝꿍', icon: '🃏', color: '#e84393', group: 'brain', skill: '기억력', desc: '카드를 뒤집어 같은 그림을 찾아요 · 빠를수록 고득점', how: ['카드를 톡 해서 뒤집어요', '카드를 클릭해서 뒤집어요'], W: 360, H: 500, create: arMemory },
            /* 🧠 두뇌 게임 */
            { id: 'simon', name: '말랑 따라하기', icon: '🎵', color: '#a55eea', group: 'brain', skill: '순서 기억', desc: '빛나는 순서를 기억해서 똑같이 눌러요 · 한 단계씩 길어져요', how: ['불이 들어온 순서대로 톡톡', '순서대로 클릭하거나 키보드 1~4'], W: 360, H: 440, create: arSimon },
            { id: 'flash', name: '반짝 위치 기억', icon: '✨', color: '#3867d6', group: 'brain', skill: '공간 기억', desc: '잠깐 빛난 칸의 자리를 기억해서 눌러요', how: ['빛났던 칸을 모두 톡', '빛났던 칸을 모두 클릭'], W: 360, H: 440, create: arFlash },
            { id: 'digits', name: '숫자 기억', icon: '🔢', color: '#fa8231', group: 'brain', skill: '작업 기억', desc: '하나씩 나오는 숫자를 기억했다가 그대로 입력해요', how: ['숫자를 본 뒤 아래 버튼으로 입력', '숫자를 본 뒤 키보드로 입력하고 Enter'], W: 360, H: 520, create: arDigits },
            { id: 'math', name: '빠른 셈', icon: '➕', color: '#20bf6b', group: 'brain', skill: '계산력', desc: '60초 동안 계산 문제를 최대한 많이 풀어요', how: ['정답 버튼을 톡', '정답을 클릭하거나 키보드 1~4'], W: 360, H: 480, create: arMath },
            { id: 'stroop', name: '색깔 헷갈리기', icon: '🎨', color: '#eb3b5a', group: 'brain', skill: '집중력', desc: '글자의 뜻 말고 글자의 색깔을 골라요', how: ['글자 색과 같은 버튼을 톡', '글자 색을 클릭하거나 키보드 1~4'], W: 360, H: 480, create: arStroop },
            { id: 'slide', name: '숫자 퍼즐', icon: '🧩', color: '#0fb9b1', group: 'brain', skill: '생각하는 힘', desc: '칸을 밀어서 1부터 8까지 차례대로 맞춰요', how: ['빈칸 옆의 칸을 톡', '칸을 클릭하거나 방향키'], W: 360, H: 450, create: arSlide }
        ];
        /* ---------- 오락실 본체 ---------- */
        const ar = { built: false, open: false, game: null, inst: null, state: 'lobby', score: 0, t: 0, raf: 0, last: 0, ac: null, best: {}, ptr: null, keys: {} };
        function arReadBest() {
            const o = prefGet(ARCADE_BEST_SYNC, ARCADE_BEST_KEY); return o && typeof o === 'object' ? o : {};   // 💾 로그인 → 드라이브 / 게스트 → 이 기기 (js/drive.js)
        }
        function arSaveBest() {
            prefSet(ARCADE_BEST_SYNC, ARCADE_BEST_KEY, ar.best);
        }
        const aq = id => document.getElementById(id);
        const arTouch = () => matchMedia('(pointer: coarse)').matches;
        function arBuild() {
            if (ar.built) return;
            ar.built = true;
            const el = document.createElement('div');
            el.id = 'arcadeRoom'; el.className = 'ar-room';
            el.innerHTML = `
              <div class="ar-lobby" id="arLobby">
                <div class="ar-head">
                  <div class="ar-sign"><span class="ar-neon">MALANG ARCADE</span><b>🕹️ 뿅뿅오락실</b></div>
                  ${typeof sndFxBtn === 'function' ? sndFxBtn('ar-ibtn') : ''}
                  <button class="ar-ibtn ar-plain" type="button" onclick="closeArcade()" aria-label="닫기">✕</button>
                </div>
                <button class="ar-hof" type="button" onclick="window.openHof ? openHof() : comingSoon('🏆 명예의 전당')"><span class="ar-hof-tro">🏆</span><span class="ar-hof-t"><b>명예의 전당</b><small>이번 주 모두의 순위 · 매주 월요일 새로 시작</small></span><span class="ar-hof-go">›</span><i class="ar-hof-sh"></i></button>   <!-- 📱 폰만 = 창 맨 위 특별 칸 (도련 11-09 · 💻 📲 는 오락실 장소의 트로피) -->
                <p class="ar-coin">INSERT COIN <i>·</i> 게임을 골라 주세요</p>
                <h3 class="ar-group">🕹️ 오락실 게임</h3>
                <div class="ar-cabs" id="arCabs"></div>
                <h3 class="ar-group">🧠 두뇌 게임 <small>기억력 · 집중력 · 계산력</small></h3>
                <div class="ar-cabs" id="arCabsBrain"></div>
                <p class="ar-foot">최고 점수는 내 드라이브에 저장돼서 PC·휴대폰 어디서나 같아요.<br>게임이 끝나면 🏆 명예의 전당에 점수를 올려 순위를 겨뤄 보세요!</p>
              </div>
              <div class="ar-play" id="arPlay" hidden>
                <div class="ar-bar">
                  <button class="ar-ibtn ar-plain" type="button" onclick="arBackToLobby()" aria-label="오락실로"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
                  <div class="ar-bar-t" id="arTitle"></div>
                  <div class="ar-stat"><small>SCORE</small><b id="arScore">0</b></div>
                  <div class="ar-stat"><small>BEST</small><b id="arBest">0</b></div>
                  <div class="ar-lives" id="arLives"></div>
                  <button class="ar-ibtn" id="arPauseBtn" type="button" onclick="arTogglePause()" aria-label="잠깐 멈춤">⏸</button>
                </div>
                <div class="ar-stage" id="arStage">
                  <div class="ar-screen" id="arScreen">
                    <canvas id="arCanvas"></canvas>
                    <div class="ar-over" id="arOverlay"></div>
                  </div>
                </div>
                <div class="ar-pad" id="arPad" hidden>
                  <button type="button" data-d="up" aria-label="위">▲</button>
                  <button type="button" data-d="left" aria-label="왼쪽">◀</button>
                  <button type="button" data-d="down" aria-label="아래">▼</button>
                  <button type="button" data-d="right" aria-label="오른쪽">▶</button>
                </div>
              </div>`;
            document.body.appendChild(el);
            ARCADE_GAMES.forEach(g => {
                const cabs = aq(g.group === 'brain' ? 'arCabsBrain' : 'arCabs');
                const b = document.createElement('button');
                b.type = 'button'; b.className = 'ar-cab'; b.style.setProperty('--c', g.color);
                b.innerHTML = `<span class="ar-cab-scr"><span class="ar-cab-ico">${g.icon}</span>${g.skill ? '<span class="ar-cab-skill"></span>' : ''}</span><b></b><small></small><span class="ar-cab-best" data-best="${g.id}"></span>`;
                b.querySelector('b').textContent = g.name; b.querySelector('small').textContent = g.desc;
                if (g.skill) b.querySelector('.ar-cab-skill').textContent = '🧠 ' + g.skill;
                b.onclick = () => arOpenGame(g);
                cabs.appendChild(b);
            });
            /* 손가락 · 마우스 */
            const cv = aq('arCanvas');
            const pt = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * ar.game.W, (e.clientY - r.top) / r.height * ar.game.H]; };
            cv.addEventListener('pointerdown', e => {
                if (!ar.game) return;
                arSound();
                if (ar.state === 'ready') { arStart(); return; }
                if (ar.state !== 'play') return;
                e.preventDefault();
                try { cv.setPointerCapture(e.pointerId); } catch (er) {}
                const [x, y] = pt(e);
                ar.ptr = { id: e.pointerId, x, y, sx: x, sy: y, moved: false, t: performance.now() };
                ar.inst.down && ar.inst.down(x, y);
            });
            cv.addEventListener('pointermove', e => {
                if (!ar.ptr || ar.ptr.id !== e.pointerId || ar.state !== 'play') return;
                const [x, y] = pt(e), dx = x - ar.ptr.x, dy = y - ar.ptr.y;
                ar.ptr.x = x; ar.ptr.y = y;
                ar.inst.move && ar.inst.move(x, y, dx, dy);
                if (ar.inst.swipe && !ar.ptr.moved) {                    // 밀기 → 방향
                    const tx = x - ar.ptr.sx, ty = y - ar.ptr.sy;
                    if (Math.hypot(tx, ty) > 18) {
                        ar.inst.swipe(Math.abs(tx) > Math.abs(ty) ? (tx > 0 ? 'right' : 'left') : (ty > 0 ? 'down' : 'up'));
                        ar.ptr.moved = true;
                    }
                }
            });
            const endPtr = e => {
                if (!ar.ptr || ar.ptr.id !== e.pointerId) return;
                ar.ptr = null;
                if (ar.state === 'play' && ar.inst.up) ar.inst.up();
            };
            cv.addEventListener('pointerup', endPtr); cv.addEventListener('pointercancel', endPtr);
            aq('arOverlay').addEventListener('click', e => { if (e.target.closest('button')) return; arSound(); if (ar.state === 'ready') arStart(); else if (ar.state === 'pause') arTogglePause(); });
            aq('arPad').querySelectorAll('button').forEach(b => b.addEventListener('pointerdown', e => {
                e.preventDefault(); arSound();
                if (ar.state === 'play' && ar.inst.pad) ar.inst.pad(b.dataset.d);
            }));
            document.addEventListener('keydown', arKey, true);
            document.addEventListener('keyup', e => { if (ar.open && ar.inst && ar.inst.keyUp) ar.inst.keyUp(e.code); }, true);
            document.addEventListener('visibilitychange', () => { if (document.hidden && ar.state === 'play') arTogglePause(); });
            window.addEventListener('resize', () => { if (ar.game) arFit(); });
        }
        function arKey(e) {
            if (!ar.open) return;
            e.stopPropagation();                                         // 오락실이 열려 있는 동안 다이어리 단축키는 쉬기
            if (e.key === 'Escape') { e.preventDefault(); if (ar.game) arBackToLobby(); else closeArcade(); return; }
            if (!ar.game) return;
            if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Backspace', 'Enter'].includes(e.code)) e.preventDefault();
            arSound();
            if (e.code === 'KeyP') { arTogglePause(); return; }
            if ((e.code === 'Space' || e.code === 'Enter') && (ar.state === 'ready' || ar.state === 'over')) { if (!e.repeat) arStart(); return; }
            if (ar.state === 'play' && ar.inst.keyDown && !e.repeat) ar.inst.keyDown(e.code);
            else if (ar.state === 'play' && ar.inst.keyDown && e.repeat && /Arrow/.test(e.code)) ar.inst.keyDown(e.code);
        }
        function openArcade() {
            if (typeof warmServer === 'function' && typeof HOF_API_URL !== 'undefined' && HOF_API_URL) warmServer(HOF_API_URL);   // 🏆 오락실에 들어오면 명예의 전당 서버도 미리 깨워요 (4분에 한 번만)
            if (typeof closeModal === 'function') closeModal('serviceModal');
            arBuild();
            ar.best = arReadBest();
            ar.open = true;
            aq('arcadeRoom').classList.add('show');
            document.body.classList.add('fc-lock');
            arBackToLobby();
            arSound();
        }
        function closeArcade() {
            arStopLoop();
            ar.open = false; ar.game = null; ar.inst = null; ar.state = 'lobby'; ar.room = false;
            const r = aq('arcadeRoom'); if (r) r.classList.remove('show');
            document.body.classList.remove('fc-lock');
        }
        /* 🕹️ 오락실 장소에서 바로 한 게임 (도련 11-01 · js/arcroom.js) : 오락실 창을 열고 그 게임으로 · '오락실로' · ✕ · Esc = 창을 닫고 오락실 장소 그대로 */
        function arcadePlay(id) {
            const g = ARCADE_GAMES.find(x => x.id === id); if (!g) return;
            openArcade(); ar.room = true; arOpenGame(g);
        }
        window.arcadePlay = arcadePlay; window.arcadeGames = () => ARCADE_GAMES.map(g => ({ id: g.id, name: g.name, icon: g.icon, color: g.color, desc: g.desc, group: g.group || 'arcade' }));
        function arBackToLobby() {
            if (ar.room) { closeArcade(); return; }                              // 🕹️ 장소에서 연 게임 = 장소로 돌아가요
            ar.game = null; ar.inst = null; ar.state = 'lobby';
            aq('arPlay').hidden = true; aq('arLobby').hidden = false;
            document.querySelectorAll('[data-best]').forEach(s => { const v = ar.best[s.dataset.best]; s.textContent = v ? 'BEST ' + v : 'NEW'; });
        }
        function arOpenGame(g) {
            arSound(); ar.game = g;
            aq('arLobby').hidden = true; aq('arPlay').hidden = false;
            aq('arTitle').textContent = g.icon + ' ' + g.name;
            aq('arPad').hidden = !g.pad;
            aq('arPlay').style.setProperty('--c', g.color);
            arFit();
            arNewInstance();
            ar.state = 'ready';
            arOverlay('ready');
            arStartLoop();
        }
        function arNewInstance() {
            const g = ar.game;
            ar.score = 0; ar.t = 0; ar.shakeT = 0;
            aq('arScore').textContent = '0'; aq('arBest').textContent = ar.best[g.id] || 0; aq('arLives').textContent = '';
            const host = {
                W: g.W, H: g.H,
                get t() { return ar.t; },
                score(n) { ar.score = Math.max(0, Math.floor(n)); aq('arScore').textContent = ar.score; },
                addScore(n) { host.score(ar.score + n); },
                lives(n) { aq('arLives').textContent = n < 0 ? '' : '♥'.repeat(Math.max(0, n)); },
                over() { if (ar.state === 'play') arGameOver(); },
                sfx: arSfx,
                shake() { ar.shakeT = .3; }
            };
            ar.inst = g.create(host);
        }
        function arStart() {
            if (ar.state === 'over') arNewInstance();
            if (typeof hofStart === 'function') hofStart(ar.game.id);          // 🏆 명예의 전당 시작 표 (js/hof.js)
            ar.state = 'play';
            aq('arOverlay').classList.remove('on');
            aq('arPauseBtn').textContent = '⏸';
            arSfx('start');
        }
        function arTogglePause() {
            if (ar.state === 'play') { ar.state = 'pause'; arOverlay('pause'); aq('arPauseBtn').textContent = '▶'; }
            else if (ar.state === 'pause') { ar.state = 'play'; aq('arOverlay').classList.remove('on'); aq('arPauseBtn').textContent = '⏸'; ar.last = performance.now(); }
        }
        function arGameOver() {
            ar.state = 'over';
            const g = ar.game, best = ar.best[g.id] || 0, isNew = ar.score > best;
            if (isNew) { ar.best[g.id] = ar.score; arSaveBest(); aq('arBest').textContent = ar.score; }
            arSfx(isNew ? 'win' : 'over');
            setTimeout(() => { if (ar.state === 'over' && ar.game === g) arOverlay('over', isNew); }, 500);
        }
        function arOverlay(kind, isNew) {
            const o = aq('arOverlay'), g = ar.game, touch = arTouch();
            if (kind === 'ready') {
                o.innerHTML = `<div class="ar-ov-ico">${g.icon}</div><div class="ar-ov-t">${g.name}</div><p></p><div class="ar-blink">${touch ? 'TAP TO START' : 'PRESS SPACE'}</div>`;
                o.querySelector('p').textContent = g.how[touch ? 0 : 1];
            } else if (kind === 'pause') {
                o.innerHTML = `<div class="ar-ov-t">PAUSE</div><div class="ar-blink">${touch ? 'TAP TO CONTINUE' : 'P 또는 클릭으로 계속'}</div>`;
            } else {
                o.innerHTML = `<div class="ar-ov-t">GAME OVER</div><div class="ar-ov-score">${ar.score}</div>${isNew ? '<div class="ar-new">🎉 NEW RECORD!</div>' : `<p>BEST ${ar.best[g.id] || 0}</p>`}
                  ${typeof hofOverBtn === 'function' ? hofOverBtn(g.id, ar.score) : ''}
                  <div class="ar-ov-btns"><button type="button" class="ar-btn" onclick="arStart()">🔁 다시 하기</button><button type="button" class="ar-btn ghost" onclick="arBackToLobby()">🕹️ 오락실로</button></div>`;
            }
            o.classList.add('on');
        }
        /* 화면 크기에 맞춰 게임 화면 늘리고 줄이기 (선명하게) */
        function arFit() {
            const g = ar.game; if (!g) return;
            const stage = aq('arStage'), cv = aq('arCanvas'), scr = aq('arScreen');
            const aw = stage.clientWidth - 8, ah = stage.clientHeight - 8;
            const k = Math.max(.3, Math.min(aw / g.W, ah / g.H, 1.6));
            const dpr = Math.min(2, window.devicePixelRatio || 1);
            scr.style.width = Math.floor(g.W * k) + 'px'; scr.style.height = Math.floor(g.H * k) + 'px';
            cv.width = Math.floor(g.W * k * dpr); cv.height = Math.floor(g.H * k * dpr);
            ar.k = k * dpr;
        }
        function arStartLoop() { arStopLoop(); ar.last = performance.now(); ar.raf = requestAnimationFrame(arLoop); }
        function arStopLoop() { cancelAnimationFrame(ar.raf); ar.raf = 0; }
        function arLoop(now) {
            ar.raf = requestAnimationFrame(arLoop);
            const dt = Math.min(1 / 30, (now - ar.last) / 1000); ar.last = now;
            if (!ar.inst) return;
            if (ar.state === 'play') { ar.t += dt; ar.inst.update && ar.inst.update(dt); }
            const c = aq('arCanvas').getContext('2d');
            c.setTransform(ar.k, 0, 0, ar.k, 0, 0);
            if (ar.shakeT > 0) { ar.shakeT -= dt; c.translate(arRand(-4, 4), arRand(-4, 4)); }
            try { ar.inst.draw(c); } catch (e) {}
        }
        /* ---------- 8비트 소리 (파일 없이 · 아이폰 무음 모드에서도) ---------- */
        function arSound() { ar.ac = typeof sndFx === 'function' ? sndFx() : null; return ar.ac; }     // 연출 소리가 꺼져 있으면 null (js/sound.js)
        function arTone(f, d, type, vol, when, slide) {
            const ac = ar.ac; if (!ac || !sndOn()) return;
            const t = ac.currentTime + (when || 0), o = ac.createOscillator(), g = ac.createGain();
            o.type = type || 'square'; o.frequency.setValueAtTime(f, t);
            if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
            g.gain.setValueAtTime(vol || .06, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
            o.connect(g).connect(sndOut()); o.start(t); o.stop(t + d + .02);
        }
        const AR_SFX = {
            pew: () => arTone(880, .06, 'square', .025, 0, 1400),
            pop: () => { arTone(660, .07, 'square', .05); arTone(990, .08, 'square', .04, .05); },
            tick: () => arTone(520, .04, 'square', .035),
            blip: () => arTone(1046, .05, 'square', .04),
            boing: () => arTone(330, .09, 'triangle', .09, 0, 520),
            jump: () => arTone(400, .14, 'square', .045, 0, 800),
            up: () => [523, 659, 784, 1046].forEach((f, i) => arTone(f, .08, 'square', .045, i * .06)),
            hurt: () => arTone(300, .3, 'sawtooth', .06, 0, 80),
            start: () => [392, 523, 659, 784].forEach((f, i) => arTone(f, .09, 'square', .045, i * .08)),
            over: () => [392, 330, 262, 196].forEach((f, i) => arTone(f, .16, 'square', .05, i * .14)),
            win: () => [523, 659, 784, 1046, 784, 1046].forEach((f, i) => arTone(f, .1, 'square', .05, i * .09))
        };
        function arSfx(n) { if (!ar.ac || !sndOn()) return; try { AR_SFX[n] && AR_SFX[n](); } catch (e) {} }

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['arcade'] = true;
