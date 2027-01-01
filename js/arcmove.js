/* 말랑달콤 다이어리 - js/arcmove.js
   🚀 몸으로 하는 게임 : 쏘기 · 벽돌 · 미로 · 두더지 · 뱀 · 달리기 · 짝 맞추기
   쓰는 부품 : arcade */

        /* =====================================================================
           1. 🚀 별사탕 비행대 (슈팅)
           ===================================================================== */
        function arShooter(h) {
            const W = h.W, H = h.H;
            const p = { x: W / 2, y: H - 70, inv: 1.5, power: 0 };
            let shots = [], foes = [], bullets = [], items = [], sparks = [], fire = 0, spawn = 1, lives = 3, keys = {};
            const stars = Array.from({ length: 40 }, () => ({ x: Math.random() * W, y: Math.random() * H, s: arRand(20, 80), r: arRand(.5, 1.6) }));
            const FOES = [{ e: '👾', hp: 1, pts: 10 }, { e: '🍭', hp: 2, pts: 25 }, { e: '🧁', hp: 3, pts: 40 }];
            h.lives(lives);
            function hit() {
                if (p.inv > 0) return;
                lives--; h.lives(lives); h.sfx('hurt'); p.inv = 2; p.power = 0;
                burst(p.x, p.y, '#ff8fb1', 18);
                if (lives <= 0) h.over();
            }
            function burst(x, y, c, n) { for (let i = 0; i < n; i++) sparks.push({ x, y, vx: arRand(-120, 120), vy: arRand(-120, 120), t: arRand(.3, .7), c }); }
            return {
                down() {}, move(x, y, dx, dy) { p.x = arClamp(p.x + dx * 1.3, 18, W - 18); p.y = arClamp(p.y + dy * 1.3, H * .45, H - 24); },
                keyDown(c) { keys[c] = true; }, keyUp(c) { keys[c] = false; },
                update(dt) {
                    const lvl = 1 + Math.floor(h.t / 25);
                    stars.forEach(s => { s.y += s.s * dt; if (s.y > H) { s.y = 0; s.x = Math.random() * W; } });
                    const kx = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0);
                    const ky = (keys.ArrowDown || keys.KeyS ? 1 : 0) - (keys.ArrowUp || keys.KeyW ? 1 : 0);
                    p.x = arClamp(p.x + kx * 260 * dt, 18, W - 18); p.y = arClamp(p.y + ky * 260 * dt, H * .45, H - 24);
                    p.inv = Math.max(0, p.inv - dt); p.power = Math.max(0, p.power - dt);
                    if ((fire -= dt) <= 0) {                       // 자동 발사
                        fire = .2;
                        shots.push({ x: p.x, y: p.y - 18, vx: 0 });
                        if (p.power > 0) { shots.push({ x: p.x - 8, y: p.y - 12, vx: -90 }, { x: p.x + 8, y: p.y - 12, vx: 90 }); }
                        h.sfx('pew');
                    }
                    if ((spawn -= dt) <= 0) {                      // 적 무리
                        spawn = Math.max(.55, 1.6 - lvl * .12);
                        const t = FOES[Math.min(FOES.length - 1, Math.floor(Math.random() * Math.min(3, 1 + lvl / 2)))];
                        const n = Math.random() < .3 ? 3 : 1, bx = arRand(40, W - 40);
                        for (let i = 0; i < n; i++) foes.push({ x: bx, y: -20 - i * 34, base: bx, ph: Math.random() * 6, amp: arRand(10, 50), vy: arRand(55, 80) + lvl * 8, hp: t.hp, e: t.e, pts: t.pts, cd: arRand(1, 3), flash: 0 });
                    }
                    shots.forEach(s => { s.y -= 460 * dt; s.x += s.vx * dt; });
                    shots = shots.filter(s => s.y > -10 && s.x > -10 && s.x < W + 10);
                    foes.forEach(f => {
                        f.y += f.vy * dt; f.ph += dt * 2; f.x = arClamp(f.base + Math.sin(f.ph) * f.amp, 14, W - 14); f.flash = Math.max(0, f.flash - dt);
                        if ((f.cd -= dt) <= 0 && f.y > 0 && f.y < H * .7) {
                            f.cd = arRand(1.6, 3.2) - Math.min(1, lvl * .1);
                            const a = Math.atan2(p.y - f.y, p.x - f.x), sp = 120 + lvl * 10;
                            bullets.push({ x: f.x, y: f.y + 10, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp });
                        }
                    });
                    shots.forEach(s => foes.forEach(f => {
                        if (s.dead || f.hp <= 0) return;
                        if (Math.abs(s.x - f.x) < 16 && Math.abs(s.y - f.y) < 16) {
                            s.dead = true; f.hp--; f.flash = .08;
                            if (f.hp <= 0) {
                                h.addScore(f.pts); h.sfx('pop'); burst(f.x, f.y, '#ffd86b', 12);
                                if (Math.random() < .08) items.push({ x: f.x, y: f.y });
                            } else h.sfx('tick');
                        }
                    }));
                    shots = shots.filter(s => !s.dead);
                    foes = foes.filter(f => {
                        if (f.hp <= 0) return false;
                        if (f.y > H + 20) return false;
                        if (Math.hypot(f.x - p.x, f.y - p.y) < 24) { f.hp = 0; burst(f.x, f.y, '#ffd86b', 10); hit(); return false; }
                        return true;
                    });
                    bullets.forEach(b => { b.x += b.vx * dt; b.y += b.vy * dt; if (Math.hypot(b.x - p.x, b.y - p.y) < 10) { b.dead = true; hit(); } });
                    bullets = bullets.filter(b => !b.dead && b.y < H + 10 && b.y > -10 && b.x > -10 && b.x < W + 10);
                    items.forEach(it => { it.y += 70 * dt; if (Math.hypot(it.x - p.x, it.y - p.y) < 26) { it.dead = true; p.power = 8; h.addScore(50); h.sfx('up'); } });
                    items = items.filter(it => !it.dead && it.y < H + 20);
                    sparks.forEach(s => { s.x += s.vx * dt; s.y += s.vy * dt; s.t -= dt; });
                    sparks = sparks.filter(s => s.t > 0);
                },
                draw(c) {
                    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1b1446'); g.addColorStop(1, '#4b2a72');
                    c.fillStyle = g; c.fillRect(0, 0, W, H);
                    stars.forEach(s => { c.fillStyle = 'rgba(255,255,255,' + (s.r / 2) + ')'; c.fillRect(s.x, s.y, s.r * 1.6, s.r * 1.6); });
                    c.fillStyle = '#9ff4ff'; shots.forEach(s => { arRound(c, s.x - 2.5, s.y - 8, 5, 14, 3); c.fill(); });
                    c.fillStyle = '#ff8fd1'; bullets.forEach(b => { c.beginPath(); c.arc(b.x, b.y, 5, 0, 7); c.fill(); });
                    foes.forEach(f => { c.globalAlpha = f.flash ? .4 : 1; arEmoji(c, f.e, f.x, f.y, 28); c.globalAlpha = 1; });
                    items.forEach(it => arEmoji(c, '🌟', it.x, it.y, 24));
                    sparks.forEach(s => { c.globalAlpha = Math.min(1, s.t * 2); c.fillStyle = s.c; c.fillRect(s.x, s.y, 3, 3); }); c.globalAlpha = 1;
                    if (!(p.inv > 0 && Math.floor(p.inv * 10) % 2)) {       // 말랑 비행기
                        c.save(); c.translate(p.x, p.y);
                        c.fillStyle = '#ffb3cf'; c.beginPath(); c.moveTo(0, -20); c.lineTo(16, 12); c.lineTo(0, 6); c.lineTo(-16, 12); c.closePath(); c.fill();
                        c.fillStyle = '#fff'; c.beginPath(); c.ellipse(0, -2, 6, 10, 0, 0, 7); c.fill();
                        c.fillStyle = '#7ad7ff'; c.beginPath(); c.arc(0, -4, 3.5, 0, 7); c.fill();
                        c.fillStyle = p.power > 0 ? '#ffe36b' : '#ff9a6b'; c.beginPath(); c.moveTo(-5, 9); c.lineTo(0, 18 + Math.random() * 6); c.lineTo(5, 9); c.fill();
                        c.restore();
                    }
                    if (p.power > 0) arText(c, 'POWER ' + Math.ceil(p.power), W - 8, H - 12, 9, '#ffe36b', 'right');
                }
            };
        }
        /* =====================================================================
           2. 🧱 젤리 벽돌깨기
           ===================================================================== */
        function arBreakout(h) {
            const W = h.W, H = h.H, COLS = 7, BW = (W - 24) / COLS, BH = 18;
            const COLORS = ['#ff9fc0', '#ffc28a', '#fff08a', '#a8eab0', '#9fd8ff', '#c9b2ff'];
            const pad = { x: W / 2, w: 74, y: H - 40 };
            let ball, bricks = [], lives = 3, level = 0, keys = {}, sparks = [];
            h.lives(lives);
            function build() {
                level++; bricks = [];
                const rows = Math.min(8, 3 + level);
                for (let r = 0; r < rows; r++) for (let i = 0; i < COLS; i++) {
                    if (level > 1 && (r + i + level) % 7 === 0) continue;
                    const hp = level >= 3 && r < 2 ? 2 : 1;
                    bricks.push({ x: 12 + i * BW, y: 56 + r * (BH + 6), hp, c: COLORS[r % COLORS.length] });
                }
                serve();
            }
            function serve() { ball = { x: pad.x, y: pad.y - 10, vx: 0, vy: 0, r: 7, stuck: true, sp: 260 + level * 25 }; }
            function launch() { if (ball.stuck) { ball.stuck = false; const a = arRand(-.5, .5); ball.vx = Math.sin(a) * ball.sp; ball.vy = -Math.cos(a) * ball.sp; h.sfx('tick'); } }
            build();
            return {
                down(x) { pad.x = arClamp(x, pad.w / 2, W - pad.w / 2); },
                move(x) { pad.x = arClamp(x, pad.w / 2, W - pad.w / 2); },
                up() { launch(); },
                keyDown(c) { keys[c] = true; if (c === 'Space' || c === 'ArrowUp') launch(); }, keyUp(c) { keys[c] = false; },
                update(dt) {
                    const kx = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0);
                    pad.x = arClamp(pad.x + kx * 420 * dt, pad.w / 2, W - pad.w / 2);
                    sparks.forEach(s => { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 400 * dt; s.t -= dt; }); sparks = sparks.filter(s => s.t > 0);
                    if (ball.stuck) { ball.x = pad.x; ball.y = pad.y - 10; return; }
                    const steps = 3;
                    for (let k = 0; k < steps; k++) {
                        ball.x += ball.vx * dt / steps; ball.y += ball.vy * dt / steps;
                        if (ball.x < ball.r) { ball.x = ball.r; ball.vx = Math.abs(ball.vx); h.sfx('tick'); }
                        if (ball.x > W - ball.r) { ball.x = W - ball.r; ball.vx = -Math.abs(ball.vx); h.sfx('tick'); }
                        if (ball.y < ball.r + 30) { ball.y = ball.r + 30; ball.vy = Math.abs(ball.vy); h.sfx('tick'); }
                        if (ball.vy > 0 && ball.y + ball.r >= pad.y - 6 && ball.y < pad.y + 8 && Math.abs(ball.x - pad.x) < pad.w / 2 + ball.r) {
                            const off = arClamp((ball.x - pad.x) / (pad.w / 2), -1, 1), a = off * 1.05;
                            ball.sp = Math.min(560, ball.sp + 4);
                            ball.vx = Math.sin(a) * ball.sp; ball.vy = -Math.cos(a) * ball.sp; ball.y = pad.y - 6 - ball.r;
                            h.sfx('boing');
                        }
                        for (const b of bricks) {
                            if (b.hp <= 0) continue;
                            const nx = arClamp(ball.x, b.x, b.x + BW - 4), ny = arClamp(ball.y, b.y, b.y + BH);
                            if (Math.hypot(ball.x - nx, ball.y - ny) < ball.r) {
                                const ox = Math.min(Math.abs(ball.x - b.x), Math.abs(ball.x - b.x - BW + 4)), oy = Math.min(Math.abs(ball.y - b.y), Math.abs(ball.y - b.y - BH));
                                if (ox < oy) ball.vx = -ball.vx; else ball.vy = -ball.vy;
                                b.hp--;
                                if (b.hp <= 0) {
                                    h.addScore(10 * level); h.sfx('pop');
                                    for (let i = 0; i < 8; i++) sparks.push({ x: b.x + BW / 2, y: b.y + BH / 2, vx: arRand(-120, 120), vy: arRand(-160, 40), t: .6, c: b.c });
                                } else h.sfx('tick');
                                break;
                            }
                        }
                    }
                    if (ball.y > H + 20) {
                        lives--; h.lives(lives); h.sfx('hurt');
                        if (lives <= 0) h.over(); else serve();
                    }
                    if (!bricks.some(b => b.hp > 0)) { h.addScore(100 * level); h.sfx('up'); build(); }
                },
                draw(c) {
                    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2a1d4f'); g.addColorStop(1, '#5a3a7a');
                    c.fillStyle = g; c.fillRect(0, 0, W, H);
                    arText(c, 'STAGE ' + level, W / 2, 18, 10, '#ffd6ea');
                    bricks.forEach(b => {
                        if (b.hp <= 0) return;
                        c.fillStyle = b.c; arRound(c, b.x, b.y, BW - 4, BH, 8); c.fill();
                        c.fillStyle = 'rgba(255,255,255,.55)'; arRound(c, b.x + 4, b.y + 3, BW - 14, 5, 3); c.fill();
                        if (b.hp > 1) { c.strokeStyle = '#fff'; c.lineWidth = 2; arRound(c, b.x + 1, b.y + 1, BW - 6, BH - 2, 7); c.stroke(); }
                    });
                    sparks.forEach(s => { c.globalAlpha = Math.min(1, s.t * 2); c.fillStyle = s.c; c.fillRect(s.x, s.y, 4, 4); }); c.globalAlpha = 1;
                    c.fillStyle = '#ffffff'; arRound(c, pad.x - pad.w / 2, pad.y - 6, pad.w, 12, 6); c.fill();
                    c.fillStyle = '#ff8fb1'; arRound(c, pad.x - pad.w / 2 + 6, pad.y - 2, pad.w - 12, 4, 2); c.fill();
                    c.fillStyle = '#fff6b0'; c.beginPath(); c.arc(ball.x, ball.y, ball.r, 0, 7); c.fill();
                    if (ball.stuck) arText(c, 'TAP!', W / 2, H / 2 + 60, 12, '#fff');
                }
            };
        }
        /* =====================================================================
           3. 🍬 사탕 미로 (미로에서 사탕 모으며 유령 피하기)
           ===================================================================== */
        const AR_MAZE = [
            '###############',
            '#......#......#',
            '#o##.##.##.##o#',
            '#.............#',
            '#.##.#####.##.#',
            '#....#...#....#',
            '####.##.##.####',
            '#....#   #....#',
            '####.##.##.####',
            '#.............#',
            '#.##.#####.##.#',
            '#o...........o#',
            '#.##.##.##.##.#',
            '#......#......#',
            '###############'
        ];
        function arMaze(h) {
            const C = AR_MAZE[0].length, R = AR_MAZE.length, S = h.W / C, OY = (h.H - R * S) / 2;
            let grid, dots, lives = 3, level = 0, scared = 0, chain = 0;
            const wall = (x, y) => x < 0 || y < 0 || x >= C || y >= R || grid[y][x] === '#';
            const pl = { x: 7, y: 11, dir: null, next: null, p: 0, from: null, sp: 4.2 };
            const GE = ['👻', '👻', '👻'];
            let ghosts = [];
            h.lives(lives);
            function reset() {
                Object.assign(pl, { x: 7, y: 11, dir: null, next: null, p: 0 });
                ghosts = GE.map((e, i) => ({ x: 7, y: 7, dir: null, p: 0, sp: 2.6 + level * .25, wait: 1 + i * 1.6, e, home: true, hue: [330, 190, 45][i] }));
                scared = 0;
            }
            function build() {
                level++;
                grid = AR_MAZE.map(r => r.split(''));
                dots = 0; grid.forEach(r => r.forEach(ch => { if (ch === '.' || ch === 'o') dots++; }));
                reset();
            }
            build();
            function pos(e) { const d = e.dir ? AR_DIRS[e.dir] : [0, 0]; return [e.x + d[0] * e.p, e.y + d[1] * e.p]; }
            function canGo(x, y, d) { const v = AR_DIRS[d]; return !wall(x + v[0], y + v[1]); }
            function stepPlayer(dt) {
                if (pl.dir && pl.next === AR_OPP[pl.dir] && pl.p > 0) {        // 반대 방향은 바로 돌아서기
                    const v = AR_DIRS[pl.dir]; pl.x += v[0]; pl.y += v[1]; pl.p = 1 - pl.p; pl.dir = pl.next;
                }
                if (pl.p === 0) {
                    if (pl.next && canGo(pl.x, pl.y, pl.next)) pl.dir = pl.next;
                    else if (pl.dir && !canGo(pl.x, pl.y, pl.dir)) pl.dir = null;
                }
                if (!pl.dir) return;
                pl.p += pl.sp * dt;
                if (pl.p >= 1) {
                    const v = AR_DIRS[pl.dir]; pl.x += v[0]; pl.y += v[1]; pl.p = 0;
                    const ch = grid[pl.y][pl.x];
                    if (ch === '.' || ch === 'o') {
                        grid[pl.y][pl.x] = ' '; dots--;
                        if (ch === 'o') { scared = 7; chain = 0; h.addScore(50); h.sfx('up'); } else { h.addScore(10); h.sfx('blip'); }
                        if (dots <= 0) { h.addScore(500); h.sfx('win'); build(); }
                    }
                }
            }
            function stepGhost(g, dt) {
                if (g.wait > 0) { g.wait -= dt; return; }
                const sp = scared > 0 ? g.sp * .55 : g.sp;
                if (g.p === 0 || !g.dir) {
                    let opts = Object.keys(AR_DIRS).filter(d => canGo(g.x, g.y, d));
                    if (opts.length > 1 && g.dir) opts = opts.filter(d => d !== AR_OPP[g.dir]);
                    const [px, py] = pos(pl);
                    if (Math.random() < .75) {
                        opts.sort((a, b) => {
                            const da = Math.hypot(g.x + AR_DIRS[a][0] - px, g.y + AR_DIRS[a][1] - py), db = Math.hypot(g.x + AR_DIRS[b][0] - px, g.y + AR_DIRS[b][1] - py);
                            return scared > 0 ? db - da : da - db;
                        });
                        g.dir = opts[0];
                    } else g.dir = arPick(opts);
                }
                g.p += sp * dt;
                if (g.p >= 1) { const v = AR_DIRS[g.dir]; g.x += v[0]; g.y += v[1]; g.p = 0; }
            }
            function setDir(d) { pl.next = d; }
            return {
                swipe: setDir, pad: setDir,
                keyDown(c) { const m = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right' }[c]; if (m) setDir(m); },
                update(dt) {
                    scared = Math.max(0, scared - dt);
                    stepPlayer(dt);
                    ghosts.forEach(g => stepGhost(g, dt));
                    const [px, py] = pos(pl);
                    for (const g of ghosts) {
                        if (g.wait > 0) continue;
                        const [gx, gy] = pos(g);
                        if (Math.hypot(gx - px, gy - py) < .6) {
                            if (scared > 0) { chain++; h.addScore(200 * chain); h.sfx('pop'); Object.assign(g, { x: 7, y: 7, p: 0, dir: null, wait: 2 }); }
                            else {
                                lives--; h.lives(lives); h.sfx('hurt');
                                if (lives <= 0) { h.over(); return; }
                                reset(); return;
                            }
                        }
                    }
                },
                draw(c) {
                    c.fillStyle = '#1d1640'; c.fillRect(0, 0, h.W, h.H);
                    for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) {
                        const ch = grid[y][x], X = x * S, Y = OY + y * S;
                        if (ch === '#') { c.fillStyle = '#ff9fc8'; arRound(c, X + 2, Y + 2, S - 4, S - 4, 6); c.fill(); c.fillStyle = '#ffd0e4'; arRound(c, X + 5, Y + 4, S - 10, 3, 2); c.fill(); }
                        else if (ch === '.') { c.fillStyle = '#fff3b0'; c.beginPath(); c.arc(X + S / 2, Y + S / 2, 2.6, 0, 7); c.fill(); }
                        else if (ch === 'o') arEmoji(c, '🍓', X + S / 2, Y + S / 2, S * .7 + Math.sin(h.t * 6) * 2);
                    }
                    ghosts.forEach(g => {
                        const [gx, gy] = pos(g);
                        if (scared > 0) { c.globalAlpha = scared < 2 && Math.floor(h.t * 8) % 2 ? .35 : .8; arEmoji(c, '🫧', gx * S + S / 2, OY + gy * S + S / 2, S * .9); c.globalAlpha = 1; }
                        else { c.save(); c.filter = 'hue-rotate(' + g.hue + 'deg)'; arEmoji(c, g.e, gx * S + S / 2, OY + gy * S + S / 2, S * .85); c.restore(); }
                    });
                    const [px, py] = pos(pl);
                    arEmoji(c, '🐰', px * S + S / 2, OY + py * S + S / 2, S * .9);
                    arText(c, 'LV ' + level, 6, OY / 2 + 2, 9, '#ffd6ea', 'left');
                }
            };
        }
        /* =====================================================================
           4. 🐹 말랑이 뿅망치 (두더지 잡기)
           ===================================================================== */
        function arMole(h) {
            const W = h.W, H = h.H, TIME = 45, holes = [];
            const cw = W / 3, top = 90, ch = (H - top - 20) / 3;
            for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) holes.push({ x: cw * i + cw / 2, y: top + ch * r + ch * .62, kind: null, t: 0, life: 0, hit: 0 });
            let left = TIME, next = .6, hammer = null, combo = 0, pops = [];
            h.lives(-1);
            return {
                down(x, y) {
                    hammer = { x, y, t: .15 };
                    for (const o of holes) {
                        if (!o.kind || o.hit) continue;
                        if (Math.abs(x - o.x) < cw * .42 && y > o.y - ch * .62 && y < o.y + ch * .25) {
                            o.hit = .35;
                            if (o.kind === '💣') { h.addScore(-30); combo = 0; h.sfx('hurt'); pops.push({ x: o.x, y: o.y - 40, s: '-30', t: .8, c: '#ff6b6b' }); h.shake(); }
                            else { combo++; const pts = (o.kind === '🌟' ? 30 : 10) + Math.min(20, combo * 2); h.addScore(pts); h.sfx(o.kind === '🌟' ? 'up' : 'pop'); pops.push({ x: o.x, y: o.y - 40, s: '+' + pts, t: .8, c: '#fff36b' }); }
                            return;
                        }
                    }
                    combo = 0; h.sfx('tick');
                },
                update(dt) {
                    left -= dt;
                    if (left <= 0) { left = 0; h.over(); return; }
                    const pace = 1 - left / TIME;
                    if ((next -= dt) <= 0) {
                        next = arRand(.35, .8) * (1 - pace * .5);
                        const free = holes.filter(o => !o.kind);
                        if (free.length) {
                            const o = arPick(free), r = Math.random();
                            o.kind = r < .12 ? '💣' : r < .2 ? '🌟' : '🐹'; o.t = 0; o.life = arRand(.8, 1.3) * (1 - pace * .45); o.hit = 0;
                        }
                    }
                    holes.forEach(o => {
                        if (!o.kind) return;
                        o.t += dt;
                        if (o.hit) { o.hit -= dt; if (o.hit <= 0) o.kind = null; }
                        else if (o.t > o.life + .3) { if (o.kind === '🐹') combo = 0; o.kind = null; }
                    });
                    if (hammer && (hammer.t -= dt) <= 0) hammer = null;
                    pops.forEach(p => { p.y -= 40 * dt; p.t -= dt; }); pops = pops.filter(p => p.t > 0);
                },
                draw(c) {
                    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#bfe9ff'); g.addColorStop(.25, '#e6f8ff'); g.addColorStop(.26, '#9fe0a0'); g.addColorStop(1, '#6cc47a');
                    c.fillStyle = g; c.fillRect(0, 0, W, H);
                    c.fillStyle = 'rgba(0,0,0,.25)'; arRound(c, 14, 18, W - 28, 14, 7); c.fill();
                    c.fillStyle = left < 10 ? '#ff6b81' : '#ffd166'; arRound(c, 14, 18, (W - 28) * left / TIME, 14, 7); c.fill();
                    arText(c, Math.ceil(left) + 's', W / 2, 52, 12, '#3b4a6b');
                    if (combo >= 3) arText(c, combo + ' COMBO', W - 14, 52, 9, '#ff6b81', 'right');
                    holes.forEach(o => {
                        c.fillStyle = '#5a3b2a'; c.beginPath(); c.ellipse(o.x, o.y, cw * .36, ch * .13, 0, 0, 7); c.fill();
                        if (o.kind) {
                            const up = o.hit ? 1 : Math.min(1, o.t / .15, Math.max(0, (o.life + .3 - o.t) / .15));
                            c.save(); c.beginPath(); c.rect(o.x - cw / 2, o.y - ch, cw, ch); c.clip();
                            const sz = Math.min(cw, ch) * .55;
                            c.globalAlpha = o.hit ? .6 : 1;
                            arEmoji(c, o.hit && o.kind !== '💣' ? '💫' : o.kind, o.x, o.y - sz * .55 * up + sz * .5 * (1 - up), sz);
                            c.restore(); c.globalAlpha = 1;
                        }
                        c.fillStyle = '#7a523a'; c.beginPath(); c.ellipse(o.x, o.y + 4, cw * .38, ch * .07, 0, 0, Math.PI); c.fill();
                    });
                    pops.forEach(p => arText(c, p.s, p.x, p.y, 12, p.c));
                    if (hammer) { c.save(); c.translate(hammer.x, hammer.y); c.rotate(-.6 + (.15 - hammer.t) * 6); arEmoji(c, '🔨', 0, -10, 40); c.restore(); }
                }
            };
        }
        /* =====================================================================
           5. 🐛 애벌레 냠냠 (꼬리 늘이기)
           ===================================================================== */
        function arSnake(h) {
            const N = 15, S = h.W / N, OY = (h.H - N * S) / 2;
            let body = [{ x: 7, y: 8 }, { x: 6, y: 8 }, { x: 5, y: 8 }], dir = 'right', queue = [], food, tick = 0, gap = .16, eaten = 0, dead = false;
            const FRUITS = ['🍓', '🍎', '🍇', '🍑', '🍒', '🍊'];
            h.lives(-1);
            function place() {
                let p; do { p = { x: Math.floor(Math.random() * N), y: Math.floor(Math.random() * N), e: arPick(FRUITS) }; } while (body.some(b => b.x === p.x && b.y === p.y));
                food = p;
            }
            place();
            function setDir(d) {
                const last = queue.length ? queue[queue.length - 1] : dir;
                if (d !== last && d !== AR_OPP[last] && queue.length < 3) queue.push(d);
            }
            return {
                swipe: setDir, pad: setDir,
                keyDown(c) { const m = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right' }[c]; if (m) setDir(m); },
                update(dt) {
                    if (dead) return;
                    tick += dt;
                    while (tick >= gap) {
                        tick -= gap;
                        if (queue.length) dir = queue.shift();
                        const v = AR_DIRS[dir], head = { x: body[0].x + v[0], y: body[0].y + v[1] };
                        if (head.x < 0 || head.y < 0 || head.x >= N || head.y >= N || body.slice(0, -1).some(b => b.x === head.x && b.y === head.y)) {
                            dead = true; h.sfx('hurt'); h.over(); return;
                        }
                        body.unshift(head);
                        if (head.x === food.x && head.y === food.y) { eaten++; h.addScore(10 + Math.floor(eaten / 5) * 5); h.sfx('blip'); gap = Math.max(.07, .16 - eaten * .004); place(); }
                        else body.pop();
                    }
                },
                draw(c) {
                    c.fillStyle = '#e9f7d8'; c.fillRect(0, 0, h.W, h.H);
                    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { c.fillStyle = (x + y) % 2 ? '#d6efbf' : '#c9e8ae'; c.fillRect(x * S, OY + y * S, S, S); }
                    arEmoji(c, food.e, food.x * S + S / 2, OY + food.y * S + S / 2, S * .85);
                    for (let i = body.length - 1; i >= 1; i--) {
                        const b = body[i];
                        c.fillStyle = i % 2 ? '#8fd16a' : '#a6e07e';
                        c.beginPath(); c.arc(b.x * S + S / 2, OY + b.y * S + S / 2, S * .46, 0, 7); c.fill();
                    }
                    const hd = body[0], hx = hd.x * S + S / 2, hy = OY + hd.y * S + S / 2;
                    c.fillStyle = '#6fbf4a'; c.beginPath(); c.arc(hx, hy, S * .52, 0, 7); c.fill();
                    const v = AR_DIRS[dir], ex = -v[1], ey = v[0];
                    [-1, 1].forEach(s => {
                        c.fillStyle = '#fff'; c.beginPath(); c.arc(hx + v[0] * S * .15 + ex * s * S * .2, hy + v[1] * S * .15 + ey * s * S * .2, S * .13, 0, 7); c.fill();
                        c.fillStyle = '#333'; c.beginPath(); c.arc(hx + v[0] * S * .2 + ex * s * S * .2, hy + v[1] * S * .2 + ey * s * S * .2, S * .06, 0, 7); c.fill();
                    });
                    c.fillStyle = '#ff9fb8'; c.beginPath(); c.arc(hx - ex * S * .3 - v[0] * S * .05, hy - ey * S * .3, S * .07, 0, 7); c.arc(hx + ex * S * .3, hy + ey * S * .3, S * .07, 0, 7); c.fill();
                    arText(c, 'LEN ' + body.length, 6, OY / 2 + 2, 9, '#5a8a3a', 'left');
                }
            };
        }
        /* =====================================================================
           6. 🏃 토끼 점프 달리기
           ===================================================================== */
        function arRunner(h) {
            const W = h.W, H = h.H, GY = H * .72;
            const p = { x: 70, y: GY, vy: 0, jumps: 0 };
            let obs = [], candies = [], speed = 220, dist = 0, nextObs = 1, nextCandy = 2, clouds = [], dead = false;
            for (let i = 0; i < 4; i++) clouds.push({ x: Math.random() * W, y: arRand(30, GY - 120), s: arRand(.2, .5) });
            h.lives(-1);
            function jump() { if (p.jumps < 2) { p.vy = p.jumps ? -520 : -600; p.jumps++; h.sfx('jump'); } }
            return {
                down: jump, keyDown(c) { if (c === 'Space' || c === 'ArrowUp' || c === 'KeyW') jump(); },
                update(dt) {
                    if (dead) return;
                    speed = Math.min(560, 220 + h.t * 6);
                    dist += speed * dt; h.score(Math.floor(dist / 10));
                    p.vy += 1700 * dt; p.y += p.vy * dt;
                    if (p.y >= GY) { p.y = GY; p.vy = 0; p.jumps = 0; }
                    clouds.forEach(cl => { cl.x -= speed * cl.s * dt; if (cl.x < -60) { cl.x = W + 40; cl.y = arRand(30, GY - 120); } });
                    if ((nextObs -= dt) <= 0) {
                        const fly = h.t > 12 && Math.random() < .3;
                        obs.push(fly ? { x: W + 30, y: GY - arRand(70, 110), e: '🐝', r: 14, fly: true } : { x: W + 30, y: GY - 14, e: arPick(['🍄', '🪨', '🌵']), r: 15 });
                        if (!fly && h.t > 20 && Math.random() < .25) obs.push({ x: W + 62, y: GY - 14, e: '🍄', r: 15 });
                        nextObs = arRand(.9, 1.7) * 260 / speed + .35;
                    }
                    if ((nextCandy -= dt) <= 0) { candies.push({ x: W + 20, y: GY - arRand(40, 150) }); nextCandy = arRand(1.2, 2.6); }
                    obs.forEach(o => { o.x -= speed * dt * (o.fly ? 1.15 : 1); if (o.fly) o.y += Math.sin(h.t * 6) * 0.6; });
                    candies.forEach(cd => cd.x -= speed * dt);
                    obs = obs.filter(o => o.x > -40); candies = candies.filter(cd => cd.x > -30 && !cd.got);
                    for (const o of obs) if (Math.hypot(o.x - p.x, o.y - (p.y - 18)) < o.r + 13) { dead = true; h.sfx('hurt'); h.shake(); h.over(); return; }
                    candies.forEach(cd => { if (Math.hypot(cd.x - p.x, cd.y - (p.y - 18)) < 26) { cd.got = true; dist += 300; h.sfx('blip'); } });
                },
                draw(c) {
                    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#ffd9ec'); g.addColorStop(.7, '#fff3e0'); c.fillStyle = g; c.fillRect(0, 0, W, H);
                    clouds.forEach(cl => { c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.arc(cl.x, cl.y, 16, 0, 7); c.arc(cl.x + 18, cl.y - 6, 20, 0, 7); c.arc(cl.x + 38, cl.y, 15, 0, 7); c.fill(); });
                    c.fillStyle = '#9bd88c'; c.fillRect(0, GY + 6, W, H - GY);
                    c.fillStyle = '#7cc46c'; for (let x = -((dist * 1) % 40); x < W; x += 40) c.fillRect(x, GY + 6, 20, 5);
                    candies.forEach(cd => arEmoji(c, '🍬', cd.x, cd.y, 22));
                    obs.forEach(o => arEmoji(c, o.e, o.x, o.y, 30));
                    c.save(); c.translate(p.x, p.y - 18);
                    if (p.y < GY) c.rotate(-.15); else c.translate(0, Math.abs(Math.sin(h.t * 14)) * -3);
                    arEmoji(c, '🐰', 0, 0, 36); c.restore();
                    arText(c, 'x' + (speed / 220).toFixed(1), W - 8, 18, 9, '#c06090', 'right');
                }
            };
        }
        /* =====================================================================
           7. 🃏 말랑 짝꿍 (카드 짝 맞추기)
           ===================================================================== */
        function arMemory(h) {
            const W = h.W, H = h.H, COLS = 4, ROWS = 4, GAP = 10;
            const cw = (W - GAP * (COLS + 1)) / COLS, chh = Math.min((H - 60 - GAP * (ROWS + 1)) / ROWS, cw * 1.3), oy = 50 + (H - 50 - (chh * ROWS + GAP * (ROWS + 1))) / 2;
            const faces = ['🍓', '🍰', '🧸', '🌷', '🍭', '🐰', '🍀', '⭐'];
            let deck = faces.concat(faces).map(e => ({ e, open: 0, target: 0, done: false })), sel = [], moves = 0, lock = 0, finished = false;
            for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
            deck.forEach((d, i) => { d.x = GAP + (i % COLS) * (cw + GAP); d.y = oy + GAP + Math.floor(i / COLS) * (chh + GAP); });
            h.lives(-1);
            return {
                down(x, y) {
                    if (lock > 0 || finished) return;
                    const d = deck.find(d => x > d.x && x < d.x + cw && y > d.y && y < d.y + chh);
                    if (!d || d.done || d.target) return;
                    d.target = 1; sel.push(d); h.sfx('tick');
                    if (sel.length === 2) {
                        moves++;
                        if (sel[0].e === sel[1].e) { sel.forEach(s => s.done = true); sel = []; h.sfx('pop'); if (deck.every(d => d.done)) { finished = true; h.score(Math.max(100, 2000 - moves * 40 - Math.floor(h.t) * 10)); h.sfx('win'); setTimeout(() => h.over(), 900); } }
                        else lock = .8;
                    }
                },
                update(dt) {
                    deck.forEach(d => { d.open += (d.target - d.open) * Math.min(1, dt * 14); });
                    if (lock > 0 && (lock -= dt) <= 0) { sel.forEach(s => s.target = 0); sel = []; }
                },
                draw(c) {
                    c.fillStyle = '#fff0f6'; c.fillRect(0, 0, W, H);
                    arText(c, 'MOVES ' + moves, 10, 24, 10, '#c06090', 'left');
                    arText(c, Math.floor(h.t) + 's', W - 10, 24, 10, '#c06090', 'right');
                    deck.forEach(d => {
                        const k = Math.abs(1 - d.open * 2), cx = d.x + cw / 2, front = d.open > .5;
                        c.save(); c.translate(cx, d.y); c.scale(Math.max(.02, k), 1);
                        c.fillStyle = front ? (d.done ? '#fff7d6' : '#ffffff') : '#ff9fc8';
                        arRound(c, -cw / 2, 0, cw, chh, 10); c.fill();
                        c.strokeStyle = front ? '#ffc2da' : '#ffffff'; c.lineWidth = 2; arRound(c, -cw / 2 + 3, 3, cw - 6, chh - 6, 8); c.stroke();
                        if (front) arEmoji(c, d.e, 0, chh / 2, Math.min(cw, chh) * .55);
                        else arEmoji(c, '🌙', 0, chh / 2, Math.min(cw, chh) * .35);
                        c.restore();
                    });
                }
            };
        }

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['arcmove'] = true;
