/* 말랑달콤 다이어리 - js/fxlive.js
   🪞 움직이는 필터 스티커 = 원래 그림 1장 + 속성 (도련 12-22 '용량이 제일 중요 · 둘 중에 작은 용량으로 저장' · '1초 촘촘이로 다 적용해줘')
   - 저장 모양 = svg 하나 <svg data-fx="속성"><image 원래 그림/></svg> (약 30KB) · 여러 겹 = <svg data-fx="multi"><image data-fx="속성" 필터 겹/><image 그림만인 겹/>…</svg> (레이어 차례 · 필터 겹 4 까지 · 12-23) · 만드는 곳 = js/padpaint.js fxSvg (장면 띠보다 작을 때만) · 멈춘 필터 = 그냥 그림 한 장이라 여기 안 와요
   - 그림을 불러오는 길목 (img.src) 하나에서 알아봐요 → 엔진 (js/envfx.js) 이 한 번 그린 멈춘 그림으로 보여요 (스티커첩 · 서랍 · 떼는 화면 · 사진 저장 모두) · 데이터는 원래 글 그대로 (img.src 로 읽어도 원래 글)
   - 📔 다이어리 페이지 위 = 캔버스를 겹쳐 1초 15장 · 1초 반복 (촘촘이) (한 판에 모아서 한 번에 · 느린 기기 = 한 장씩 넘기기 → 몇 장만) · 안 보이는 쪽 · 1분 동안 안 만지면 쉬어요
   - 내가 만든 필터 = 🧱 쌓은 차례 data-fs 가 같이 (처음 볼 때 엮어요)
   - 셰이더가 안 되는 기기 = 원래 그림만 보여요
   - ⚡ 모양 스티커 <svg data-gs="레시피"> (js/glshape.js · 12-23 · 12-24 모양 자리) 도 이 길목에서 한 번 그려요 (안 움직여요 · 셰이더가 안 되면 빈 그림) */
(function () {
    'use strict';
    const HEAD = 'data:image/svg+xml', isFx = v => typeof v === 'string' && v.startsWith(HEAD) && (v.slice(0, 260).includes('data-fx=') || isGs(v) || isGm(v)), isGs = v => v.slice(0, 80).includes('data-gs='), isGm = v => v.slice(0, 80).includes('data-gm=');   // ⚡ 모양 스티커 (data-gs = 레시피 · js/glshape.js) · ⚡ 모션 스티커 (data-gm · js/glmotion.js) 도 같은 길목
    const KEYS = ['a', 'b', 'ln', 'lx', 'ly'], N = v => Math.round(v * 1000) / 1000;
    /* ---- 글 ↔ 속성 ---- */
    const ATT = (t, k) => (new RegExp(`\\s${k}="([^"]*)"`).exec(t) || [])[1];
    const fxAt = (e, box, page) => [e.k, e.sc ? 1 : 0, ...KEYS.map(k => N(e[k])), ...[box.x, box.y, box.h, ...page].map(N)].join(' ');
    const imgTag = (m, page) => { const [x, y, w, h] = m.tr.map(N), e = m.env; return `<image${e ? ` data-fx="${fxAt(e, m.box, page)}"${e.st ? ` data-fs="${encodeURIComponent(JSON.stringify(e.st))}"` : ''}${m.g2 ? ` data-g2="${encodeURIComponent(m.g2)}"` : ''}` : ''} x="${x}" y="${y}" width="${w}" height="${h}" href="${m.href}"/>`; };
    function make(o) {                                                         // o = { env, tr 그림 자리, box, href } 하나 · 또는 { L: [{ env?, tr, box?, href }] 레이어 차례 (필터 없는 것 = 그림만) } + { page, vb, wh } → svg 글
        const head = f => `<svg data-fx="${f}" xmlns="http://www.w3.org/2000/svg" width="${o.wh[0]}" height="${o.wh[1]}" viewBox="${o.vb.map(N).join(' ')}">`;
        if (o.L) return head('multi') + o.L.map(m => imgTag(m, o.page)).join('') + '</svg>';   // 🧱 여러 겹 (도련 12-23 '움직이는 필터 여러 개도 가볍게')
        if (o.g2) return head('multi') + imgTag(o, o.page) + '</svg>';   // 🗂 가져온 모양이 있으면 = 여러 겹 모양 (겹마다 data-g2)
        const e = o.env; return `<svg data-fx="${fxAt(e, o.box, o.page)}"${e.st ? ` data-fs="${encodeURIComponent(JSON.stringify(e.st))}"` : ''} xmlns="http://www.w3.org/2000/svg" width="${o.wh[0]}" height="${o.wh[1]}" viewBox="${o.vb.map(N).join(' ')}"><image x="${N(o.tr[0])}" y="${N(o.tr[1])}" width="${N(o.tr[2])}" height="${N(o.tr[3])}" href="${o.href}"/></svg>`;
    }
    function parse(u) {                                                        // → { L: [{ o 속성 (없으면 그림만), href, tr }], vb, w, h } · 틀리면 null
        const s = decodeURIComponent(u.slice(u.indexOf(',') + 1)), root = s.slice(0, s.indexOf('>') + 1), nums = t => String(t || '').trim().split(/\s+/).map(Number), vb = nums(ATT(root, 'viewBox')), multi = ATT(root, 'data-fx') === 'multi';
        if (vb.length !== 4 || vb.some(v => !isFinite(v))) return null; const L = []; let nf = 0;
        for (const c of s.split('<image').slice(1)) {
            const t = c.slice(0, c.indexOf('/>')), tr = ['x', 'y', 'width', 'height'].map(k => +ATT(t, k)), href = (/\shref="(data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+)"/.exec(t) || [])[1], src = multi ? t : root;
            if (!href || tr.some(v => !isFinite(v))) return null; const fx = ATT(src, 'data-fx'); let o = null;
            if (fx) { const f = fx.split(' '), q = f.slice(1).map(Number); if (q.length !== 13 || q.some(v => !isFinite(v))) return null;
                const fs = ATT(src, 'data-fs'); let st = null; if (fs) { try { st = JSON.parse(decodeURIComponent(fs)); } catch (er) { } }   // 🧱 쌓은 차례 (js/stackfx.js clean 으로 걸러요)
                const g2 = multi ? ATT(t, 'data-g2') : null; let g2u = null; if (g2) { try { g2u = decodeURIComponent(g2); } catch (er) { } if (!g2u || !g2u.startsWith(HEAD) || !isGs(g2u)) return null; }   // 🗂 가져온 💠 모양 = ⚡ 모양 레시피만 (그림 · 코드 아님)
                o = { k: f[0], st, g2u, sc: !!q[0], mv: true, keep: true, box: { x: q[6], y: q[7], h: q[8], w: tr[2] }, page: q.slice(9, 13), vr: vb, tr }; KEYS.forEach((k, i) => { o[k] = q[i + 1]; }); nf++; }
            L.push({ o, href, tr }); if (!multi || L.length > 9) break; }
        if (!nf || nf > 4) return null; return { L, vb, w: +ATT(root, 'width') || vb[2], h: +ATT(root, 'height') || vb[3] };
    }
    /* ---- 멈춘 그림 (글마다 한 번) ---- */
    const D = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src'), DEC = HTMLImageElement.prototype.decode, DONE = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'complete'), CH = new Map();
    const rect = (m, vb, W, H) => [(m.tr[0] - vb[0]) / vb[2] * W, (m.tr[1] - vb[1]) / vb[3] * H, m.tr[2] / vb[2] * W, m.tr[3] / vb[3] * H];   // 필터 없는 겹 = 그 자리에 그대로
    function pic(u) {                                                          // → { u 멈춘 그림 주소, L 겹들 (s 원래 그림 캔버스 · o 속성), o 첫 필터 속성, sec 한 바퀴 } · 못 하면 u = 원래 글
        let c = CH.get(u); if (c) { CH.delete(u); CH.set(u, c); return c; }
        c = { u: '', o: null }; CH.set(u, c); if (CH.size > 80) { const k = CH.keys().next().value; if (![...LIVE].some(q => q.u === k)) CH.delete(k); }
        c.p = (async () => {
            try {
                if (isGs(u)) { await jsNeed('glshape'); if (!window.GlShape || !GlShape.ok()) throw new Error('기기'); const k = await GlShape.picB(u); if (!k) throw new Error('글');   // ⚡ 모양 = 한 번만 그려요 (안 움직여요)
                    c.cv = k; c.pu = new Promise(ok => { c.ok = ok; GSQ.push(() => { if (c.u) return ok(c); k.toBlob(b => { if (!c.u) c.u = b ? URL.createObjectURL(b) : k.toDataURL(); ok(c); }); }); gsKick(); }); return c; }   // 그림 파일은 줄 세워 천천히 (페이지 위 = 먼저 캔버스로 보여요 · 시험 3 '파일 한 장 12ms')
                if (isGm(u)) { await jsNeed('glmotion'); if (!window.GlMotion || !GlMotion.ok()) throw new Error('기기'); const x = GlMotion.parse(u); if (!x) throw new Error('글'); await GlMotion.need(x);   // ⚡ 모션 = 멈춘 한 장 (서랍 · 떼는 창) + 다이어리 위에서는 움직여요 (gmLive)
                    const g = GlMotion.paint(x, GlMotion.dur(x) * .5, x.w, x.h); if (!g) throw new Error('셰이더'); const k = document.createElement('canvas'); k.width = x.w; k.height = x.h; k.getContext('2d').drawImage(g, 0, 0); c.cv = k; c.gm = x;
                    c.pu = new Promise(ok => { c.ok = ok; GSQ.push(() => { if (c.u) return ok(c); k.toBlob(b => { if (!c.u) c.u = b ? URL.createObjectURL(b) : k.toDataURL(); ok(c); }); }); gsKick(); }); return c; }
                const x = parse(u); if (!x) throw new Error('글'); await jsNeed('envfx'); if (!EnvFx.ok() || x.L.some(m => m.o && !EnvFx.kind(m.o))) throw new Error('기기');
                const W = Math.max(1, Math.round(x.w)), H = Math.max(1, Math.round(x.h)), k = document.createElement('canvas'); k.width = W; k.height = H; const kx = k.getContext('2d');
                for (const m of x.L) if (m.o && m.o.g2u) { await jsNeed('glshape'); const G = window.GlShape && GlShape.ok() && await GlShape.picB(m.o.g2u), gx = G && GlShape.parse(m.o.g2u); if (!G || !gx) throw new Error('모양'); m.o.g2 = G; m.o.g2tr = gx.vb; m.o.g2k = 'f'; delete m.o.g2u; }   // 🗂 가져온 💠 모양 = 한 번 그려 두고 필터가 읽어요
                for (const m of x.L) { const i = new Image(); D.set.call(i, m.href); await DEC.call(i); const s = document.createElement('canvas'); s.width = i.naturalWidth; s.height = i.naturalHeight; s.getContext('2d').drawImage(i, 0, 0); m.s = s;
                    if (m.o) { const r = EnvFx.run(s, Object.assign({}, m.o, { keep: false, W, H, t: .2 })); if (!r) throw new Error('셰이더'); kx.drawImage(r, 0, 0); } else kx.drawImage(s, ...rect(m, x.vb, W, H)); }   // 레이어 차례대로 겹쳐요
                c.L = x.L; c.vb = x.vb; c.o = x.L.find(m => m.o).o; c.sec = Math.max(...x.L.filter(m => m.o).map(m => EnvFx.sec(m.o.k))); c.wh = [W, H]; const b = await new Promise(ok => k.toBlob(ok)); c.u = b ? URL.createObjectURL(b) : k.toDataURL();
            } catch (e) { console.warn('🪞 필터 스티커', e); c.u = u; }
            return c;
        })(); return c;
    }
    /* ⚡ 모양 = 페이지 위에서는 그린 캔버스를 바로 겹쳐 보여 주고 · png 파일은 줄 세워 하나씩 (다 되면 그림으로 바꾸고 캔버스는 치워요) */
    const GSQ = []; let gsT = 0;
    const gsKick = () => { clearTimeout(gsT); gsT = setTimeout(function run() { gsT = 0; const f = GSQ.shift(); if (f) f(); if (GSQ.length) gsT = setTimeout(run, 40); }, 1500); };   // png = 페이지가 다 보이고 1.5초 조용하면 하나씩 (보이는 데는 안 끼어들어요)
    function gsOver(im, k) { const el = im.parentElement; if (!el || !el.classList.contains('element-box') || !el.closest('.canvas-area') || el.querySelector(':scope > canvas.gs-live')) return;
        const c = document.createElement('canvas'); c.className = 'gl-live fx-live gs-live'; c._fx = 1; c.width = k.width; c.height = k.height; c.getContext('2d').drawImage(k, 0, 0); el.appendChild(c); im.style.opacity = 0; im._gsv = 1; }
    function gsOff(im) { const el = im.parentElement, c = el && el.querySelector(':scope > canvas.gs-live'); if (c) { c.remove(); im.style.opacity = ''; } }
    /* ◆ 움직이는 모양 스티커 = 📔 페이지 위에서만 1초 15장 (GlShape.frame · 값만 바꿔 다시 그려요) */
    const GSA = new Set(); let rafS = 0;
    function gsAnim(im, v) { const el = im.parentElement; if (!window.GlShape || !GlShape.anim || !GlShape.anim(v) || calm() || !el || !el.classList.contains('element-box') || !el.closest('.canvas-area')) return; if ([...GSA].some(q => q.im === im && q.v === v)) return;
        const c = document.createElement('canvas'); c.className = 'gl-live fx-live gs-live'; c._fx = 1; el.appendChild(c); GSA.add({ im, el, v, c, sec: GlShape.anim(v), lt: 0, busy: 0, n: 0 }); if (!rafS) rafS = requestAnimationFrame(loopS); }
    function loopS(now) { rafS = 0; for (const q of GSA) { if (!q.el.isConnected || q.im._fx !== q.v || calm()) { GSA.delete(q); q.c.remove(); q.im.style.opacity = ''; continue; } if (q.busy || now - q.lt < 1000 / 15) continue; q.lt = now; q.busy = 1;
            GlShape.frame(q.v, (now / 1000 / q.sec) % 1, q.c).then(r => { if (r && !q.n++) q.im.style.opacity = 0; }).catch(() => { GSA.delete(q); q.c.remove(); q.im.style.opacity = ''; }).finally(() => { q.busy = 0; }); }
        if (GSA.size && !document.hidden) rafS = requestAnimationFrame(loopS); }
    /* ---- 길목 ---- */
    function setSrc(im, v) {
        if (!isFx(v)) { if (im._fx) { im._fx = ''; im._fxw = null; gsOff(im); } D.set.call(im, v); return; }
        if (isGm(v)) { if (im._fx === v && im._fxw) return; im._fx = v; const c = pic(v), go = () => { if (im._fx !== v) return; im._fxw = null; if (c.u && ![...GML].some(q => q.im === im && q.on && q.pv)) D.set.call(im, c.u); gmLive(im, c); };   // ⚡ 모션 스티커
            if (c.u) { go(); return; } D.set.call(im, v); im._fxw = c.p.then(() => { if (im._fx !== v) return; if (c.gm) gmLive(im, c); return (c.pu || Promise.resolve()).then(go); }); return; }
        if (isGs(v)) { if (im._fx === v && im._fxw) return; im._fx = v; const c = pic(v); if (c.u) { im._fxw = null; gsOff(im); D.set.call(im, c.u); im._gsv = 1; gsAnim(im, v); return; }   // ⚡ 모양 스티커
            D.set.call(im, v);   // 그동안 = 원래 svg (투명 · 크기만)
            im._fxw = c.p.then(() => { if (im._fx !== v) return; if (c.cv && !c.u) gsOver(im, c.cv); return (c.pu || Promise.resolve()).then(() => { if (im._fx !== v) return; im._fxw = null; D.set.call(im, c.u); gsOff(im); im._gsv = 1; gsAnim(im, v); }); }); return; }
        im._fx = v; const c = pic(v); if (c.u) { im._fxw = null; D.set.call(im, c.u); live(im); return; }
        im._fxw = c.p.then(() => { if (im._fx !== v) return; im._fxw = null; D.set.call(im, c.u); live(im); });
    }
    Object.defineProperty(HTMLImageElement.prototype, 'src', { configurable: true, enumerable: D.enumerable, get() { return this._fx || D.get.call(this); }, set(v) { setSrc(this, v); } });
    Object.defineProperty(HTMLImageElement.prototype, 'complete', { configurable: true, enumerable: DONE.enumerable, get() { return !this._fxw && DONE.get.call(this); } });
    HTMLImageElement.prototype.decode = function () { return this._fxw ? this._fxw.then(() => DEC.call(this)) : DEC.call(this); };
    const see = n => {                                                         // 글로 넣은 그림 (innerHTML) · svg 안 그림 · 페이지에 막 붙은 것 · 베낀 캔버스 (비어 있어요)
        const one = e => {
            if (e.tagName === 'IMG') { const v = e.getAttribute('src'); if (isFx(v)) setSrc(e, v); else if (isFx(e.dataset.src)) live(e); }
            else if (e.tagName === 'CANVAS') { if (e.classList.contains('fx-live') && !e._fx) { const im = e.parentElement && e.parentElement.querySelector(':scope > img'); if (im) im.style.opacity = ''; e.remove(); } }
            else { const v = e.getAttribute('href'); if (isFx(v)) { const c = pic(v); c.p.then(() => { if (e.getAttribute('href') === v) e.setAttribute('href', c.u); }); } } };
        if (n.matches('img, image, canvas.fx-live')) one(n); if (n.firstElementChild) n.querySelectorAll('img, image, canvas.fx-live').forEach(one);
    };
    new MutationObserver(L => { for (const m of L) { if (m.type === 'attributes') { const v = m.target.getAttribute('src'); if (isFx(v)) setSrc(m.target, v); } else m.addedNodes.forEach(n => { if (n.nodeType === 1) see(n); }); } }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });

    /* ---- 📔 페이지 위 = 움직여요 ---- */
    const LIVE = new Set(), BIG = 720, ATL = 2048, REST = 60000; let raf = 0, lv = 0, G = null, act = performance.now(), cost = 0, cT = 0, seq = 0;   // lv 0 = 한 판에 모아서 · 1 = 한 장씩 넘기기 · 2 = 다섯 장만
    const NONE = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', PV = '#ppDonePv', srcOf = im => im.dataset.src || im._fx || '';
    const calm = () => typeof calmMotion === 'function' && calmMotion();
    ['pointerdown', 'pointermove', 'keydown', 'wheel'].forEach(k => addEventListener(k, () => { const r = performance.now() - act > REST; act = performance.now(); if (r) kick(); }, { capture: true, passive: true }));
    document.addEventListener('visibilitychange', () => { if (!document.hidden) { act = performance.now(); kick(); } });
    const kick = () => { if (!raf && LIVE.size && !document.hidden) raf = requestAnimationFrame(loop); if (!rafG && GML.size && !document.hidden) rafG = requestAnimationFrame(loopG); if (!rafS && GSA.size && !document.hidden) rafS = requestAnimationFrame(loopS); };
    function live(im) {
        if (isGm(srcOf(im))) { const c = pic(srcOf(im)); if (c.gm) gmLive(im, c); else c.p.then(() => { if (c.gm) gmLive(im, c); }); return; }   // ⚡ 모션 = 따로 (gmLive)
        const el = im.parentElement, u = srcOf(im); if (!el || !isFx(u) || calm() || !(el.classList.contains('element-box') ? el.closest('.canvas-area') && !el.classList.contains('el-peel-back') : im.closest(PV))) return;   // 📔 페이지 · 👀 도안완성 미리보기 (도련 12-22)
        const old = [...LIVE].find(q => q.im === im); if (old) { if (old.u === u) return; drop(old); }
        const c = pic(u), q = { im, el, u, c, cv: null, n: seq++, last: -1, chk: 0, W: 0, H: 0 }; LIVE.add(q); act = performance.now(); kick();
    }
    function back(q) { if (q.pv) { if (q.on && q.c.u) D.set.call(q.im, q.c.u); } else q.im.style.opacity = ''; q.on = false; }
    function drop(q) { LIVE.delete(q); if (q.cv) q.cv.remove(); q.cv = null; back(q); if (!LIVE.size) board(); }
    function board(n) { if (G) { const x = G.gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); G = null; } if (!n) return null; const c = lv && typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(16, 16) : document.createElement('canvas'); c.width = c.height = n; return (G = EnvFx.make(c)); }
    function canvas(q) { const c = document.createElement('canvas'); c.className = 'gl-live fx-live'; c._fx = 1; q.cv = c; q.flip = lv > 0 && typeof OffscreenCanvas !== 'undefined' && q.c.L.length === 1; q.cx = c.getContext(q.flip ? 'bitmaprenderer' : '2d'); q.W = 0; q.on = false; q.pv = !q.el.classList.contains('element-box'); if (q.pv) q.im.after(c); else q.el.appendChild(c); }
    function size(q, now) {                                                    // 보이는 크기에 맞게 · 안 보이면 false
        q.chk = now + 500 + Math.random() * 200; q.see = false; const im = q.im; if (im.offsetParent === null || (!q.on && !(DONE.get.call(im) && im.naturalWidth))) return; const r = q.el.getBoundingClientRect(); if (r.right < 0 || r.bottom < 0 || r.left > innerWidth || r.top > innerHeight || !r.width) return; q.see = true;
        if (q.pv) q.cv.style.cssText = `position:absolute;pointer-events:none;left:${im.offsetLeft + im.clientLeft}px;top:${im.offsetTop + im.clientTop}px;width:${im.clientWidth}px;height:${im.clientHeight}px`;
        const pg = q.el.closest('.canvas-area'), k = Math.min(devicePixelRatio || 1, 2) * (pg && window.pageK ? pageK(pg).k : 1) * (+q.el.dataset.scale || 1), w = im.offsetWidth * k, h = im.offsetHeight * k, z = Math.min(1, BIG / Math.max(w, h, 1)), W = Math.max(2, Math.round(w * z)), H = Math.max(2, Math.round(h * z));
        if (!q.W || Math.abs(q.W - W) > 3 || Math.abs(q.H - H) > 3) { q.W = W; q.H = H; q.last = -1; if (!q.flip) { q.cv.width = W; q.cv.height = H; } }
    }
    const show = q => { if (!q.on) { q.on = true; if (q.pv) { const g = getComputedStyle(q.im), w = g.width, h = g.height; if (g.position !== 'absolute') { q.im.style.width = w; q.im.style.height = h; } D.set.call(q.im, NONE); } else q.im.style.opacity = 0; } };   // 미리보기 = 그림 칸의 바탕 (체크 · 종이) 은 그대로 두고 그림만 비워요
    function loop() {
        raf = 0; const now = performance.now(); if (now - act > REST || document.hidden) return; const due = []; let n = 0;
        for (const q of [...LIVE]) {
            if (!q.el.isConnected || q.im.parentElement !== q.el || srcOf(q.im) !== q.u) { drop(q); continue; } if (!q.c.o) { if (q.c.u) drop(q); continue; }
            if (lv === 2 && ++n > 5) { if (q.cv) { q.cv.remove(); q.cv = null; back(q); } continue; }
            const f = Math.floor((now / 1000 + (lv ? q.n % 4 / 60 : 0)) * ANIM_FPS) % (q.c.sec * ANIM_FPS); if (f === q.last && q.cv) continue; if (!q.cv) canvas(q); if (now > q.chk || !q.W) size(q, now); if (!q.see) continue; q.last = f; q.f = f; due.push(q);
        }
        if (due.length) try { lv ? each(due) : pack(due); } catch (e) { console.warn('🪞 필터', e); LIVE.forEach(drop); return; }
        cost += performance.now() - now; if (!cT) cT = now; if (now - cT > 2000) { const c = cost / (now - cT); cost = 0; cT = now; if (due.length && lv < 2 && c > (lv ? .9 : .35)) { if (++loop.bad > 1) { loop.bad = 0; lv++; board(); LIVE.forEach(q => { if (q.cv) q.cv.remove(); q.cv = null; back(q); }); } } else loop.bad = 0; }
        if (LIVE.size) raf = requestAnimationFrame(loop);
    }
    loop.bad = 0;
    const draw = (q, m, at0) => EnvFx.run(m.s, Object.assign({}, m.o, { W: q.W, H: q.H, t: q.f / ANIM_FPS / EnvFx.sec(m.o.k) % 1, at0 }), G);
    function put(q, S, from) {                                                 // 겹 차례대로 : 필터 겹 = 그린 판에서 (from) · 그림만인 겹 = 그대로
        q.cx.clearRect(0, 0, q.W, q.H); let j = 0; q.c.L.forEach(m => { if (!m.o) { q.cx.drawImage(m.s, ...rect(m, q.c.vb, q.W, q.H)); return; } const a = S[j++]; if (a) from(a); }); show(q);
    }
    function pack(L) {                                                         // 큰 판 하나에 모두 그리고 → 한 번에 옮겨요 (아이패드 10장 = 1초에 0.02초 · 도련 시험 12-22) · 필터 겹마다 한 칸
        if (!G || G.gl.isContextLost()) if (!board(ATL)) return LIVE.forEach(drop); let x = 0, y = 0, row = 0, P = [];
        const flush = () => { P.forEach(([q, S]) => put(q, S, ([X, Y]) => q.cx.drawImage(G.cv, X, ATL - Y - q.H, q.W, q.H, 0, 0, q.W, q.H))); P = []; x = y = row = 0; };
        const fits = n => { let a = x, b = y, r = row; for (let i = 0; i < n; i++) { if (a + q0.W > ATL) { a = 0; b += r + 2; r = 0; } if (b + q0.H > ATL) return false; a += q0.W + 2; r = Math.max(r, q0.H); } return true; }; let q0 = null;
        L.forEach(q => { const M = q.c.L.filter(m => m.o); q0 = q; if (!fits(M.length)) flush(); const S = M.map(m => { if (x + q.W > ATL) { x = 0; y += row + 2; row = 0; } const at = [x, y], ok = draw(q, m, at); x += q.W + 2; row = Math.max(row, q.H); return ok ? at : null; }); P.push([q, S]); }); flush();
    }
    function each(L) {                                                         // 그래픽 칩이 느린 기기 = 한 장씩 · 번갈아
        if (!G || G.gl.isContextLost()) if (!board(16)) return LIVE.forEach(drop);
        L.forEach(q => { if (q.flip) { if (!draw(q, q.c.L[0], null)) return; q.cx.transferFromImageBitmap(G.cv.transferToImageBitmap()); show(q); return; }
            q.cx.clearRect(0, 0, q.W, q.H); q.c.L.forEach(m => { if (!m.o) q.cx.drawImage(m.s, ...rect(m, q.c.vb, q.W, q.H)); else if (draw(q, m, null)) q.cx.drawImage(G.cv, 0, 0, q.W, q.H, 0, 0, q.W, q.H); }); show(q); });
    }
    /* ⚡ 모션 = 다이어리 페이지 위에서 셰이더가 그때그때 (1초 30장까지 · 보이는 것만 · 1분 동안 안 만지면 쉬어요 · 셰이더가 안 되면 멈춘 한 장) */
    const GML = new Set(), GFPS = 30; let rafG = 0;
    function gmLive(im, c) {
        const el = im.parentElement; if (!el || !c.gm || calm() || !(el.classList.contains('element-box') ? el.closest('.canvas-area') && !el.classList.contains('el-peel-back') : im.closest(PV))) return;
        for (const q of GML) if (q.im === im) { if (q.c === c) return; gmDrop(q); }
        GML.add({ im, el, c, u: srcOf(im), cv: null, W: 0, H: 0, chk: 0, last: -1, flip: false }); act = performance.now(); kick();
    }
    function gmDrop(q) { GML.delete(q); if (q.cv) q.cv.remove(); q.cv = null; back(q); }
    function loopG() {
        rafG = 0; const now = performance.now(); if (now - act > REST || document.hidden) return;
        for (const q of [...GML]) {
            if (!q.el.isConnected || q.im.parentElement !== q.el || srcOf(q.im) !== q.u) { gmDrop(q); continue; }
            const f = Math.floor(now / 1000 * GFPS); if (f === q.last && q.cv) continue;
            if (!q.cv) { const c = document.createElement('canvas'); c.className = 'gl-live fx-live'; c._fx = 1; q.cv = c; q.cx = c.getContext('2d'); q.W = 0; q.on = false; q.pv = !q.el.classList.contains('element-box'); if (q.pv) q.im.after(c); else q.el.appendChild(c); }
            if (now > q.chk || !q.W) size(q, now); if (!q.see) continue; q.last = f;
            try { const x = q.c.gm, z = Math.max(q.W / x.w, q.H / x.h), pw = Math.max(2, Math.round(x.w * z)), ph = Math.max(2, Math.round(x.h * z)), g = GlMotion.paint(x, now / 1000, pw, ph); if (!g) { gmDrop(q); continue; } q.cx.clearRect(0, 0, q.W, q.H); q.cx.drawImage(g, 0, 0, pw, ph, 0, 0, q.W, q.H); show(q); } catch (e) { console.warn('⚡ 모션', e); gmDrop(q); }   // 스티커 비율 그대로 그려서 칸에 맞춰요 (그림과 같게)
        }
        if (GML.size) rafG = requestAnimationFrame(loopG);
    }
    /* ⚡ 모양 = 지금 바로 그림 파일 (떼는 창 · 스티커 엔진 stkLoad 가 그림을 읽어 칼선 · 잡는 곳을 만들어요 · 줄 서지 않아요 · 도련 12-24 '스티커가 안 떼어져') */
    async function gsPng(u) { if (!isFx(u) || !(isGs(u) || isGm(u))) return u; const c = pic(u); await c.p; if (c.u || !c.cv) return c.u || u;
        c.u = await new Promise(ok => c.cv.toBlob(b => ok(b ? URL.createObjectURL(b) : c.cv.toDataURL()))); if (c.ok) c.ok(c); return c.u; }
    window.FxPic = { is: isFx, png: gsPng, make, live: LIVE, lv: v => { if (v != null) { lv = v; board(); LIVE.forEach(q => { if (q.cv) q.cv.remove(); q.cv = null; back(q); }); } return lv; } };
})();
