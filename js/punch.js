/* 말랑달콤 다이어리 - js/punch.js
   🕳️ 펀칭기 : 구멍 자리에 착 붙어 하나씩 뚫어요 · 그 위 스티커도 같이 뚫려요
   쓰는 부품 : 손에 드는 법 js/gdhand.js · 권마다 상태 js/dystate.js */

        /* 🕳️ 펀칭기 (도련 10-19 · 진짜처럼 12번) : 구멍 자리 근처로 가면 그 자리에 착 붙고 → 누르면 철컥 하나 뚫려요
           - 💻 마우스 = 근처로 가면 붙어서 점선 동그라미(.gd-slot)가 보여요 (스티커에 가려도) · 👆 터치 = 근처를 누르면 붙으며 바로 뚫려요 · 빗나가면 "다시 눌러 주세요"
           - 구멍은 꾸밈 위로 보여요 = 스티커째 뚫린 것처럼 (.bd-hl) · 링을 연 뒤 꺼낸 종이에서만 */
        const GD_HOLE = 'diary_holes', GD_HOLE_L = 'malang_diary_holes';
        function gdHoleMask() {   // GD_HOLE · GD_HOLE_L (bdSync 가 먼저 불러도 되게)
            const m = bsGet('diary_holes'), b = m[bdBook()] || {}; return +b[bdPg()] || 0; }
        function gdHoleOn(bits) {                                                // bits : 뚫을 구멍 (1 << i)
            if (!spKeep()) return;                                              // 🏠 연습장 구멍은 기억하지 않아요
            const m = Object.assign({}, bsGet(GD_HOLE)), id = bdBook(), b = Object.assign({}, m[id] || {}), n = bdPg();
            b[n] = (+b[n] || 0) | bits; m[id] = b; bsSet(GD_HOLE, m);
        }
        function gdHoleSync() { const ip = gdIp(), v = bdLay() ? gdHoleMask() : 0; if (ip) ip.querySelectorAll('.dy-holes i').forEach((h, i) => h.classList.toggle('on', (v >> i & 1) > 0)); }
        function gdHoles() {
            const ip = gdIp(); if (!ip || !ip.classList.contains('dy-bdl') || (spKeep() && bdBusy)) return [];
            if (gdFree()) return [...ip.querySelectorAll('.bd-hl .bd-hole')].sort((a, b) => a.dataset.i - b.dataset.i);   // 0~5 왼쪽 · 6~11 오른쪽
            if (ip.classList.contains('dy-bo') && !ip.classList.contains('dy-bo-go')) return [...ip.querySelectorAll('.dy-holes i')];
            return [];
        }
        function gdNear(x, y) {                                                 // 화면 (x, y) 가장 가까운 구멍 자리 · 스냅 거리 밖이면 null
            const bk = spBook(); if (!bk) return null;
            const lim = Math.max(30, bk.getBoundingClientRect().width * .045);
            let best = null, bd = Infinity;
            gdHoles().forEach(h => { const r = h.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, d = Math.hypot(cx - x, cy - y); if (r.width && d < bd) { bd = d; best = { h, i: h.dataset.i != null ? +h.dataset.i : [...h.parentNode.children].indexOf(h), x: cx, y: cy, d: r.width }; } });
            return best && bd <= lim ? best : null;
        }
        function gdSlot(c) {                                                    // 펀치가 뚫을 자리 (스티커에 가려도 보이는 점선 동그라미)
            const ip = gdIp(); let s = ip && ip.querySelector(':scope > .gd-slot');
            if (!c) { if (s) s.remove(); return; }
            if (!s) { s = document.createElement('div'); s.className = 'gd-slot'; ip.appendChild(s); }
            const { k } = gdK(), m = gdTo(c.x, c.y), w = c.d * 1.9 / k;
            Object.assign(s.style, { left: (m.x - w / 2) + 'px', top: (m.y - w / 2) + 'px', width: w + 'px', height: w + 'px' });
        }
        function gdPunchHover(x, y) {                                           // 💻 구멍 자리 근처면 착 붙어요
            const c = gdNear(x, y), el = gdEl(gdHeld); gdSlot(c);
            if (el) el.classList.toggle('snap', !!c);
            if (c) gdFollow(c.x, c.y);
            return !!c;
        }
        function gdSay(x, y, t) {                                               // 💬 펀칭기 말풍선 (핀셋 말풍선과 같은 모양)
            bubbleAt('gdSay', 'twz-say', t, x, y, { half: 120, dy: 30, top: 40 });   // 💬 js/util.js (말풍선 하나)
        }
        /* 🕳️ 펀칭할 때 그 구멍 위에 있던 스티커에만 구멍 (도련 10-19 · 나중에 붙인 스티커는 구멍을 가려요)
           - el.dataset.ph = "x,y,r|…" (그 꾸밈 안 자리 · 돌리기 · 크기 전 px) → CSS mask 로 그 자리만 비워요 (저장 'ph') */
        function bdLocal(el, X, Y) {                                            // 화면 (X, Y) → 그 꾸밈 안 자리 (보이는 그대로 · 바인더 쪽 옮김 · 돌림까지)
            const b = el.getBoundingClientRect(); if (!b.width) return null;
            const cv = spPage(), k = (window.dyRect ? dyRect(cv) : cv.getBoundingClientRect()).width / (cv.offsetWidth || 1) || 1, s = parseFloat(el.dataset.scale) || 1;
            const a = -((parseFloat(el.dataset.rotation) || 0) + (parseFloat(getComputedStyle(el).rotate) || 0) + (window.dyRot ? dyRot() : 0)) * Math.PI / 180;   // 🔄 다이어리 돌린 만큼 더
            const ux = (X - b.left - b.width / 2) / k, uy = (Y - b.top - b.height / 2) / k;
            return { x: (ux * Math.cos(a) - uy * Math.sin(a)) / s + el.offsetWidth / 2, y: (ux * Math.sin(a) + uy * Math.cos(a)) / s + el.offsetHeight / 2, s, k };
        }
        function bdSolid(el, p) {                                               // 그 꾸밈 안 자리 p 에 보이는 그림이 있나 (뚫린 자리는 없어요)
            if (p.x < 0 || p.y < 0 || p.x > el.offsetWidth || p.y > el.offsetHeight) return false;
            if (bdPh(el).some(h => Math.hypot(h[0] - p.x, h[1] - p.y) < h[2] * 1.05)) return false;
            const img = el.querySelector(':scope > img'), al = img && bdAlphaOf(img); if (!al) return true;
            const iw = img.offsetWidth, ih = img.offsetHeight, x = p.x - img.offsetLeft, y = p.y - img.offsetTop; if (x < 0 || y < 0 || x > iw || y > ih) return false;
            return al.d[(Math.min(al.h - 1, Math.floor(y / ih * al.h)) * al.w + Math.min(al.w - 1, Math.floor(x / iw * al.w))) * 4 + 3] > 60;
        }
        const bdPh = el => String(el.dataset.ph || '').split('|').filter(Boolean).map(t => t.split(',').map(Number));
        function bdPhPaint(el) {                                                // 뚫린 자리만 투명하게
            const hs = bdPh(el), m = hs.map(h => `radial-gradient(circle ${h[2]}px at ${h[0]}px ${h[1]}px, transparent ${h[2]}px, #000 ${h[2] + .6}px)`).join(', ');
            el.style.maskImage = el.style.webkitMaskImage = m;
            el.style.maskComposite = hs.length > 1 ? 'intersect' : ''; el.style.webkitMaskComposite = hs.length > 1 ? 'source-in' : '';
        }
        window.bdPhPaint = bdPhPaint;
        function bdPierce(h) {                                                  // 이 구멍(화면 원) 위에 있는 스티커마다 구멍
            let n = 0;
            spPage().querySelectorAll(':scope > .element-box').forEach(el => {
                const p = bdLocal(el, h.x, h.y); if (!p) return;
                const rr = h.d / 2 * .95, ring = [[0, 0], ...[...Array(12)].map((_, i) => [Math.cos(i * Math.PI / 6), Math.sin(i * Math.PI / 6)])];   // 구멍을 살짝만 덮어도 (가장자리까지)
                if (!ring.some(([a, b]) => { const q = bdLocal(el, h.x + a * rr, h.y + b * rr); return q && bdSolid(el, q); })) return;
                const r = Math.round(h.d / 2 / p.k / p.s * 10) / 10, v = [Math.round(p.x * 10) / 10, Math.round(p.y * 10) / 10, r];
                el.dataset.ph = [...bdPh(el), v].map(a => a.join(',')).join('|'); bdPhPaint(el); n++;
            });
            if (n) spSave(false);
        }
        function gdPunchSnd() {                                                 // 🔊 철컥 (꾹 누르는 소리 + 종이 뚫리는 소리)
            const ac = typeof sndFx === 'function' ? sndFx() : null; if (!ac) return;
            const t = ac.currentTime, out = sndOut();
            const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle';
            o.frequency.setValueAtTime(190, t); o.frequency.exponentialRampToValueAtTime(70, t + .09);
            g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.5, t + .005); g.gain.exponentialRampToValueAtTime(.0001, t + .13);
            o.connect(g).connect(out); o.start(t); o.stop(t + .15);
            [0, .05].forEach((d, j) => {
                const n = Math.floor(ac.sampleRate * .05), buf = ac.createBuffer(1, n, ac.sampleRate), v = buf.getChannelData(0);
                for (let i = 0; i < n; i++) v[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
                const sr = ac.createBufferSource(), f = ac.createBiquadFilter(), gg = ac.createGain();
                sr.buffer = buf; f.type = 'bandpass'; f.frequency.value = j ? 2600 : 1500; f.Q.value = .9; gg.gain.value = j ? .35 : .55;
                sr.connect(f).connect(gg).connect(out); sr.start(t + d);
            });
        }
        function gdPunch(x, y, e) {
            const el = gdEl(gdHeld); if (!el) return;
            const c = gdNear(x, y);
            if (!c) {                                                           // 구멍 자리가 아니면 옮겨지기만 · 👆 터치로 종이를 눌렀으면 다시 하라고
                gdSlot(null); el.classList.remove('snap');
                if (e && e.pointerType === 'touch' && gdHoles().length && document.elementsFromPoint(x, y).some(n => n.classList && (n.classList.contains('bd-sheet') || n.classList.contains('element-box')))) gdSay(x, y, '🕳️ 구멍 자리가 안 맞았어요 · 다시 눌러 주세요');
                return;
            }
            gdFollow(c.x, c.y); gdSlot(c); el.classList.add('snap');
            rePop(el, 'press'); setTimeout(() => el.classList.remove('press'), 260);
            const sl = gdIp().querySelector(':scope > .gd-slot'); if (sl) { rePop(sl, 'press'); }
            gdPunchSnd();
            bdPierce(c);                                                        // 위에 있던 스티커도 같이 뚫려요
            setTimeout(() => {
                const ip = gdIp(); if (!ip) return;
                [ip.querySelectorAll('.dy-holes i')[c.i], ...[...ip.querySelectorAll('.bd-hl .bd-hole')].filter(h => +h.dataset.i === c.i)].forEach(h => { if (!h) return; h.classList.remove('pop'); void h.offsetWidth; h.classList.add('on', 'pop'); });
                gdHoleOn(1 << c.i);
            }, 110);
            if (!e || e.pointerType === 'touch') setTimeout(() => { const s = gdIp() && gdIp().querySelector(':scope > .gd-slot.press'); if (s) { s.remove(); const t = gdEl(gdHeld); if (t) t.classList.remove('snap'); } }, 600);   // 👆 뚫고 나면 점선 동그라미는 사라져요
        }

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['punch'] = true;
