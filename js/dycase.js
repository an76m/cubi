/* 말랑달콤 다이어리 - js/dycase.js
   🧥 다이어리커버 (도련 12-31 · 시안154 '커버를 씌우고 열면 스트랩') · 두 가지 : ① 🗂️ 바인더 커버 = 바인더커버 상품의 제 모습 (링 달린 커버 · 도련 12-31 '바인더는 커버') ② 🧥 노트투명커버 = 노트에 씌우는 투명 비닐 한 겹 (따로 파는 상품 · 규격만 · 표지.svg 하나 · 도련 12-31) : 노트 모습은 그대로 두고 그 위에 비닐만 얹어요 (.ck-vn)
   쓰는 부품 : deskvol · dyown · app · deskbook · deskitem · pagesave · pagesize
     · 씌우기 전에 붙인 스티커 (표지.json) = 비닐 안쪽 (#cvIn · 보기만) · 씌운 뒤 붙인 것 (커버-<id>.json) = 비닐 위 · 벗기면 = 비닐 위 것은 커버를 따라가고 안쪽 것은 노트에 그대로
   - 상품 그림 = 표지 (덮인 앞모습) · 안 (펼쳤을 때 안쪽 한 쪽 · 왼쪽은 뒤집어 써요) · 끈 (앞 · 따로 · 끌어서 풀고 잠가요) · 끈뒤 (넘어갔을 때 보이는 안쪽) · 속성 = 이름 · 규격 · mm · 색 [겉, 선]
   - 저장 = 다이어리 목록의 그 권 줄에 ck { id, pid, from } 만 (그림 · 색은 안 적어요) · 벗은 커버 = 다이어리 / 바인더재료목록.json 'diary_case_own' (💤 쓸 때 읽어요 · js/dyown.js dym)
   - 커버 위 스티커 = 그 권 폴더 / 커버-<커버 id>.json (붙였을 때만 생겨요) · 원래 표지에 붙인 것 = 표지.json 그대로 → 벗기면 다시 보여요 (js/dypage.js dkKey)
   - 그리기 = 있던 자리에 그림만 바꿔 깔아요 : 겉표지 · 펼친 둘레 (js/dycolor.js dyColorPaint) · 끈 (dyStrapPaint) · 책상 위 권 (js/deskvol.js dkvMake) · 모습 css = css/dycase.css */
        const CK_LIST = [], CK_BND = new Map();                                  // CK_BND = 🗂️ 바인더 커버 (바인더커버 상품 id → 같은 모양)
        const ckMake = (x, vn) => {                                             // vn = 🧥 노트투명커버
            const P = x.P || {}, u = x.u || {}, wh = x.wh || {}, c = Array.isArray(P.색) ? P.색 : [];
            const ns = vn ? !u.끈 : P.단추끈 === false; if (!u.표지 || (!vn && !u.안) || (!ns && !(u.끈 && u.끈뒤)) || !String(P.규격 || '') || !String(P.mm || '') || c.length < 2) return null;
            const st = ns ? { ns: 1, st: 'none', sb: 'none', sw: 0, sr: 1 } : { st: `url("${u.끈}") center / 100% 100% no-repeat`, sb: `url("${u.끈뒤}") center / 100% 100% no-repeat`, sw: wh.끈 && wh.표지 && !vn ? wh.끈[0] / wh.표지[0] * 100 : 36.67, sr: wh.끈 ? wh.끈[0] / wh.끈[1] : 1.8333 };
            if (vn) { const ov = `url("${u.표지}") center / 100% 100% no-repeat`; return { id: x.id, vn: 1, g: String(P.이름 || '').trim() || '노트투명커버', n: String(P.규격), mm: String(P.mm), c: c[0], o: c[1], u, ov, css: ov + ', linear-gradient(135deg, #e6eef4, #f7fafc 48%, #dfe9f0)', in: 'linear-gradient(135deg, #eef4f8, #f9fbfd)', ...st, tr: true, off: !!P.숨김 }; }   // ov = 비닐만 (비쳐요) · css = 빈 커버 (서랍 · 샵)
            return { id: x.id, g: String(P.이름 || '').trim() || '다이어리 커버', n: String(P.규격), mm: String(P.mm), c: c[0], o: c[1], u, css: `url("${u.표지}") center / 100% 100% no-repeat`, in: `url("${u.안}") center / 100% 100% no-repeat`,
                ...st, tr: P.재질 === '투명', off: !!P.숨김 };   // ns = 단추끈 없음 (바인더 = 상품 '단추끈' false · 노트투명커버 = 끈 그림이 없을 때 · 덮여 있고 넘기면 열려요 · 🎗️ 밴드를 두를 수 있어요) · tr = 📒 투명 바인더 (끈도 비쳐요) · sw = 끈 길이 (표지 폭의 %) · sr = 끈 가로 ÷ 세로
        };
        function ckBuild() {
            CK_LIST.length = 0; CK_BND.clear(); if (!window.prodList) return;
            prodList('노트투명커버').forEach(x => { const K = ckMake(x, 1); if (K) CK_LIST.push(K); else console.warn('🧥 노트투명커버 속성이 모자라요 :', x.id); });
            ['바인더커버'].forEach(k => prodList(k).forEach(x => { const K = x.u && (x.u.끈 || (x.P || {}).단추끈 === false) && ckMake(x); if (K) CK_BND.set(x.id, K); }));
            document.documentElement.classList.toggle('ck-none', !CK_LIST.some(K => !K.off));   // 씌우는 커버 상품이 없으면 = 보관함 단추도 없어요
        }
        ckBuild(); if (window.prodHook) prodHook(ckBuild);
        const ckDef = pid => CK_LIST.find(x => x.id === pid) || null;
        const ckLine = id => { const l = id && typeof dyoGet === 'function' ? dyoGet(id) : null; return l && l.ck && typeof l.ck === 'object' && /^my\w+$/.test(l.ck.id || '') && ckDef(l.ck.pid) ? l.ck : null; };
        const ckBnd = pid => CK_BND.get(pid) || null;                              // 🗂️ 바인더 커버 디자인 (상품 id)
        function ckOwn(id) {                                                       // 그 권이 바인더면 = 제 커버
            const b = !id || !CK_BND.size || !window.dmkAll ? null : dmkAll().find(d => d.id === id); return b ? ckBnd(b.pid) : null;
        }
        const ckOf = id => ckOwn(id);                                             // 그 권 겉모습을 통째로 바꾸는 것 = 바인더 제 커버
        const ckClear = id => { const k = ckLine(id), K = k && ckDef(k.pid); return K && K.vn ? K : null; };   // 🧥 씌운 투명커버 (노트 모습 위에 얹어요)
        const ckStrapOf = id => ckOf(id) || ckClear(id); window.ckStrapOf = ckStrapOf;   // 끈이 달린 것 = 바인더 커버 · 씌운 노트투명커버
        const ckCur = () => typeof dkyCur === 'function' ? dkyCur() : '';
        let ckRaw = false; const ckKeyOf = id => { const k = ckRaw ? null : ckLine(id); return k ? k.id : ''; };        // 커버 위 스티커 파일 이름에 (없으면 원래 표지)
        const ckVars = K => `--ck-c:${K.c};--ck-o:${K.o};--ck-st:${K.st};--ck-sb:${K.sb};--ck-sw:${K.sw.toFixed(2)};--ck-sr:${K.sr.toFixed(4)}`;
        function ckPaint() {                                                       // 펼친 권 (js/dycolor.js dyColorPaint 끝)
            const K = ckOf(ckCur()), r = document.documentElement, V = K || ckClear(ckCur()); r.classList.toggle('dy-ck', !!K); r.classList.toggle('dy-st', !!V && !V.ns); r.classList.toggle('dy-vn', !!ckClear(ckCur())); { const e = document.getElementById('cvDecoT'); if (e) e.textContent = typeof dyLook === 'function' && (dyNow() || {}).b === 'ring' ? '커버 꾸미기' : ckClear(ckCur()) ? '투명커버 꾸미기' : '표지 꾸미기'; } if (!V) return;
            if (K) { r.style.setProperty('--dy-face', K.css); r.style.setProperty('--dy-face1', K.in); }
            [['--ck-c', V.c], ['--ck-o', V.o], ['--ck-st', V.st], ['--ck-sb', V.sb], ['--ck-sw', V.sw.toFixed(2)], ['--ck-sr', V.sr.toFixed(4)]].forEach(([k, v]) => r.style.setProperty(k, v));
        }
        /* 🧥 덮인 겉표지 위에 : 안쪽 스티커 (#cvIn) → 비닐 (.ck-vn) → 비닐 위 스티커 (#cvDeco · js/dycover.js dkCoverPaint 끝에서 불러요) · 안쪽 = 표지.json 을 씌웠을 때만 한 번 읽어요 */
        const ckBase = f => { ckRaw = true; try { return f(); } finally { ckRaw = false; } };
        function ckVnPaint() {
            const cv = document.getElementById('coverPage'), K = ckClear(ckCur()); if (!cv) return; if (window.krBig) krBig(); if (window.accCover) accCover();   // 🔑 달린 키링 (js/dykey.js)
            let I = document.getElementById('cvIn'), V = cv.querySelector(':scope > .ck-vn'); if (!K) { if (I) I.remove(); if (V) V.remove(); return; }
            const top = document.getElementById('cvDeco');
            if (!I) { I = document.createElement('div'); I.id = 'cvIn'; I.className = 'cv-deco ck-in'; I.setAttribute('aria-hidden', 'true'); } if (!V) { V = document.createElement('i'); V.className = 'ck-vn'; V.setAttribute('aria-hidden', 'true'); }
            cv.insertBefore(I, top); cv.insertBefore(V, top); V.style.background = K.ov;
            const key = ckBase(() => getDateKey(dkAt(0)));
            if (!drive.guest && drive.ready && !drive.loadedDays.has(key)) { I.innerHTML = ''; ensureKeyLoaded(key).then(ok => { if (ok) ckVnPaint(); }).catch(() => {}); return; }
            const ps = getPageSize(), c = canvasOfPage(ps.w, ps.h); Object.assign(I.style, { width: c.w + 'px', height: c.h + 'px', left: (2 - c.w / 2) + 'px', top: '2px' });
            I.innerHTML = ''; ckBase(() => readDayData(dkAt(0))).forEach(d => I.appendChild(createElementFromData(d, false)));
        }
        { let p0 = null;                                                          // 비닐 안쪽 스티커를 톡 = 왜 안 움직이는지 한 번 알려 줘요
            addEventListener('pointerdown', e => { p0 = [e.clientX, e.clientY]; }, true);
            addEventListener('click', e => {
                const I = document.getElementById('cvIn'), t = e.target; if (!I || !I.children.length || !(window.dkCvUp && dkCvUp()) || !p0 || Math.hypot(e.clientX - p0[0], e.clientY - p0[1]) > 6 || !t.closest || !t.closest('#diaryBook') || t.closest('.element-box, button, .cv-band')) return;
                if ([...I.children].some(b => { const r = b.getBoundingClientRect(); return e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom; })) bubbleAt('ckSay', 'twz-say', '비닐 안쪽에 붙은 스티커예요 · 만지려면 커버를 벗겨요', e.clientX, e.clientY, { half: 180, dy: 14, top: 40 });
            }, true); }
        /* 씌우기 · 벗기기 (id = 다이어리 · k = 커버 { id, pid, from } · null = 벗기기 · was0 = 그 커버를 지금 입고 있는 다른 다이어리 → 거기서 벗겨 와요) */
        async function ckPut(id, k, was0) {
            try { if (!await dymReady()) throw 0; } catch (e) { showMsg('⚠ 커버 목록을 못 읽었어요.<br>잠시 뒤 다시 해 주세요'); return false; }
            const l = dyoGet(id); if (!l) return false;
            const cur = ckCur(), on = id === cur || was0 === cur, up = on && window.dkCvUp && dkCvUp(); if (on && isCoverOpen) saveData(false);   // 붙이던 것은 지금 표지 (커버) 에 먼저 저장
            const line = Object.assign({}, l), L = dymAll('case').filter(x => !k || x.id !== k.id);
            if (l.ck) L.push(Object.assign({ t: 'case' }, l.ck)); dymSet('case', L);
            if (k) line.ck = { id: k.id, pid: k.pid, from: k.from || 'basic' }; else delete line.ck;
            if (was0 && was0 !== id) { const o = dyoGet(was0); if (o) { const q = Object.assign({}, o); delete q.ck; dyoPut(q); } }
            dyoPut(line);
            if (on) { dyPaint(); if (up) loadData(); refreshLayout(); }
            if (window.accRefit) accRefit(id);                                   // 🎗️ 단추끈 있는 커버를 씌우면 밴드는 옆에 내려놔요
            if (!k && window.krFree) krFree(id); if (was0 && was0 !== id && window.krFree) krFree(was0);   // 🔑 커버를 벗기면 키링도 떨어져요
            if (window.dkDeskBooks) dkDeskBooks();
            return true;
        }
        /* 📱 폰만 (책상 · 서랍이 없어요 · 도련 12-31) 🧥 커버 보관함 (기본 창 js/note.js · 도련 12-31 '항상 봉투에서 보관함으로 가고 · 보관함에서 씌우고 싶은 다이어리에') : ① 커버를 고르고 → ② 같은 크기 다이어리 중에서 골라 씌워요
           - 가진 커버 모두 (크기 상관없이) · 입고 있는 커버 = 어느 다이어리인지 적혀요 · 🛍️ 봉투 속 커버는 꺼낼 때까지 없어요 */
        const ckArt = (K, st) => `<span class="ck-art" style="${st || ''}--ab:${K.css.replace(/"/g, '&quot;')};aspect-ratio:${(MK.mmOf(K.mm) || [105, 148]).join(' / ')};${ckVars(K).replace(/"/g, '&quot;')}"><i class="ck-st"></i></span>`;
        const ckMini = pid => { const K = ckDef(pid); return K ? `<span class="ck-mini">${ckArt(K)}</span>` : ''; };
        const ckMm = v => (MK.mmOf(v) || []).join('×');
        function ckBookArt(b) {                                                    // 다이어리 작은 그림 = 책상 위 권과 같은 틀 (js/deskvol.js dkvMake)
            const v = { p: 'front', x: 0, y: 0 }, [w, h] = dkvSz(b, 'front'), z = 96 / h, vol = dkvMake(b, v, false), el = document.createElement('span');
            vol.style.left = vol.style.top = '0px'; vol.style.transform = `scale(${z.toFixed(3)})`; vol.style.transformOrigin = '0 0'; vol.removeAttribute('role'); vol.removeAttribute('title');
            el.className = 'ck-vol'; el.style.cssText = `width:${Math.round(w * z)}px;height:96px`; el.appendChild(vol); return el;
        }
        const ckNote = b => !!b && b.t === 'pg' && b.k === '노트';   // 📓 씌우는 커버 = 노트에만 (바인더는 그 자체가 커버 · 도련 12-31)
        async function ckOpen() {
            try { if (!await dymReady()) throw 0; } catch (e) { showMsg('⚠ 커버 목록을 못 읽었어요.<br>잠시 뒤 다시 해 주세요'); return; }
            const body = document.createElement('div'); body.className = 'ck-room'; let sel = '';
            const books = () => dkvEvery().filter(b => dyoGet(b.id) && ckNote(b));
            const list = () => { const H = window.deskBagHold && deskBagHold(); return books().map(b => { const k = ckLine(b.id); return k ? Object.assign({ on: b }, k) : null; }).filter(Boolean).concat(dymAll('case').filter(x => ckDef(x.pid) && !(H && H.d.has(x.id)))).sort((a, b) => CK_LIST.indexOf(ckDef(a.pid)) - CK_LIST.indexOf(ckDef(b.pid)) || (a.id < b.id ? -1 : 1)); };
            const has = list().length;
            const paint = () => {
                const L = list(), s = L.find(x => x.id === sel), old = body.querySelector('.ck-grid'), y = old ? old.scrollTop : 0; body.textContent = '';
                const g = document.createElement('div'); g.className = 'ck-grid';
                g.innerHTML = L.map(x => { const K = ckDef(x.pid); return `<button type="button" class="ck-it${x.id === sel ? ' on' : ''}" data-ck="${htmlEsc(x.id)}">${ckArt(K)}<b>${htmlEsc(K.g)}</b><small>${x.on ? '📔 ' + htmlEsc(dkvName(x.on)) : htmlEsc(K.n)}</small></button>`; }).join('') || '<p class="ck-no">가진 커버가 아직 없어요.<br>🏪 기본상품점 → 다이어리 → 노트투명커버에서 받아요</p>';
                body.appendChild(g); g.scrollTop = y; if (!s) return;
                const K = ckDef(s.pid), F = books().filter(b => dkvMm(b).join('×') === ckMm(K.mm) && !(s.on && s.on.id === b.id)), d = document.createElement('div'); d.className = 'ck-to';
                d.innerHTML = `<div class="ck-h"><b>${s.on ? htmlEsc(dkvName(s.on)) + '에 씌워져 있어요' : '어느 다이어리에 씌울까요?'}</b>${s.on ? '<button type="button" class="btn" data-off>커버 벗기기</button>' : ''}</div>`;
                const r = document.createElement('div'); r.className = 'ck-books';
                F.forEach(b => { const q = document.createElement('button'), o = ckLine(b.id); q.type = 'button'; q.className = 'ck-bk'; q.dataset.b = b.id; q.appendChild(ckBookArt(b)); q.insertAdjacentHTML('beforeend', `<b>${htmlEsc(dkvName(b))}</b>${o ? '<small>지금 커버와 바꿔요</small>' : ''}`); r.appendChild(q); });
                if (!F.length && !s.on) r.innerHTML = `<p class="ck-no">${htmlEsc(K.n)} (${htmlEsc(ckMm(K.mm))}mm) 다이어리가 없어요.<br>같은 크기 다이어리에만 씌울 수 있어요</p>`;
                d.appendChild(r); body.appendChild(d);
            };
            paint();
            const N = noteOpen({ cls: 'ck-win', w: 560, out: 1, msg: '🧥 커버 보관함<br>커버를 고르고, 씌울 다이어리를 눌러요', body, btns: [{ t: '닫기' }].concat(has ? [] : [{ t: '받으러 가기', main: 1, v: 'shop' }]) });
            let busy = false; const run = async f => { if (busy) return; busy = true; try { await f(); } finally { busy = false; } paint(); };
            body.addEventListener('click', e => {
                const c = e.target.closest('[data-ck]'), b = e.target.closest('[data-b]'), s = list().find(x => x.id === sel);
                if (c) { sel = sel === c.dataset.ck ? '' : c.dataset.ck; paint(); const t = body.querySelector('.ck-it.on'); if (t) t.scrollIntoView({ block: 'nearest' }); }
                else if (b && s) run(() => ckPut(b.dataset.b, s, s.on && s.on.id));
                else if (e.target.closest('[data-off]') && s && s.on) run(() => ckPut(s.on.id, null));
            });
            if (await N.done === 'shop') { if (window.SH_SET_CAT) SH_SET_CAT('tool', 'dyk'); openShelf(); if (typeof shOpenKind === 'function') shOpenKind('tool'); }
        }
        /* 🗄️ 서랍 → 🪵 책상 → 📔 다이어리모드에서 끌어다 씌우기 (💻 📲 · 도련 12-31 '커버는 서랍 안에 · 모든 다이어리 작업은 다이어리모드에서 · 커버를 드래그하여 다이어리에 가져다 댄다')
           - 서랍 = 🧩 표지 · 내지 · 커버 칸 (js/deskbook.js) · 톡 · 끌기 = 책상에 꺼내요 (CKO · 한 번에 하나 · 저장 안 해요 = 다시 켜면 서랍 속)
           - 다이어리를 톡 = 꺼내 둔 커버도 같이 떠올라 다이어리 옆에 (.ck-hand) · 끌면 살짝 흐려지고 · 다이어리에 닿은 채 놓으면 그 자리에 맞아떨어지며 선명해져요 (ckLand) · 안 닿으면 놓은 곳에
           - 입고 있던 커버 = 옆으로 벗겨져요 · 벗기기 = 덮인 채 [커버 벗기기] (.ck-off) · ✕ 로 나오면 책상 위에 → 서랍장에 끌어 넣어요 */
        const CKO = { id: '', x: 0, y: 0, el: null, hand: null, busy: false }, CKO_AT = { x: 770, y: 985 };
        const ckMat = x => { const K = ckDef(x.pid); if (!K) return null; const m = MK.mmOf(K.mm) || [105, 148]; return { mat: 1, id: x.id, t: 'case', pid: x.pid, g: K.g, n: K.n, r: m[0] / m[1] }; };
        const ckMats = () => dymAll('case').filter(x => x.id !== CKO.id).map(ckMat).filter(Boolean);   // 서랍 속 = 벗어 둔 커버 (꺼내 둔 것 빼고)
        const ckMatArt = b => ckArt(ckDef(b.pid));
        const ckCase = id => dymAll('case').find(x => x.id === id) || null;
        const ckSaw = () => { if (window.dbkRepaint) dbkRepaint(); if (window.dkSeeSoon) dkSeeSoon(); };
        function ckDesk() {                                                        // 🪵 책상에 누운 커버
            if (CKO.el) { CKO.el.remove(); CKO.el = null; }
            const st = document.getElementById('deskStage'), x = CKO.id && ckCase(CKO.id), K = x && ckDef(x.pid); if (!st || !K) { if (!x) CKO.id = ''; return; }
            const m = MK.mmOf(K.mm), [w, h] = MK.deskVol(m, 'lay'), el = document.createElement('div'); el.className = 'ck-desk'; el.title = '🧥 ' + K.g; el.setAttribute('role', 'button');
            el.style.cssText = `left:${Math.round(CKO.x - w / 2)}px;top:${Math.round(CKO.y - h)}px;width:${w}px;height:${h}px;--sy:${m[1] / 148};--lk:${dkvLk()};--ab:${K.css};${ckVars(K)}`; el.innerHTML = '<i class="dv-cv"><i class="ck-st"></i></i>';
            el.addEventListener('pointerdown', ev => {
                if (ev.button > 0 || DK.edit) return; ev.preventDefault(); ev.stopPropagation();
                dkDrag(ev, el, { ghost: () => { const g = document.createElement('div'); g.className = 'dkm-ghost ck-gh'; g.innerHTML = ckArt(K); return g; }, start: () => { if (window.buzz) buzz(12); },
                    tap: e => bubbleAt('ckSay', 'twz-say', '📔 다이어리를 눌러 펼친 뒤 커버를 끌어다 씌워요', e.clientX, e.clientY, { half: 170, dy: 14, top: 40 }),
                    drop: async (cx, cy) => {
                        const t = document.elementsFromPoint(cx, cy).map(e => e.closest && e.closest('#deskStage .desk-item')).find(Boolean), o = t && DK.items.find(q => q.u === t.dataset.u);
                        if (o && dkSlots(o.id) && dkHoldOk(o.id).includes('bm')) { if (dbkBmAt().split(':')[0] === o.u || await dbkPut(x.id, t, 'bm')) { ckAway(); dkbPulse(t); } return; }   // 🗄️ 서랍장 = 다시 서랍에
                        ckSpot(cx, cy); ckDesk();
                    } });
            });
            st.appendChild(el); CKO.el = el;
        }
        function ckSpot(cx, cy) {
            const R = document.getElementById('deskStage').getBoundingClientRect(), s = DK.s || 1, on = cx != null; CKO.x = on ? clampN((cx - R.left) / s, 70, DESK_W - 70) : CKO_AT.x; CKO.y = on ? clampN((cy - R.top) / s + 50, DESK_EDGE.back + 110, 1040) : CKO_AT.y;   // 벽에 놓아도 = 책상 위
        }
        function ckTake(id, cx, cy) { if (!ckCase(id)) return; CKO.id = id; ckSpot(cx, cy); ckDesk(); rePop(CKO.el, 'ck-pop'); ckSaw(); }   // 서랍에서 꺼내기 (먼저 꺼내 둔 것은 서랍으로)
        function ckAway() { CKO.id = ''; ckDesk(); ckSaw(); }
        /* 📔 다이어리모드 : 옆에 놓인 커버 (진짜 크기 = 지금 떠 있는 표지와 같은 비율) */
        const ckCover = () => document.getElementById('coverPage');
        const ckShutNow = () => !isCoverOpen || !!(window.dkCvUp && dkCvUp());   // 표지가 덮인 채
        function ckHand(K, r) {
            const h = document.createElement('div'); h.className = 'ck-hand'; h.innerHTML = '<i class="ck-st"></i>'; h.style.cssText = `--ab:${K.vn ? K.ov + ', #eaf2f73d' : K.css};${ckVars(K)}`; h._k = K;
            ckPlace(h, r); document.body.appendChild(h); if (!K.ns) { ckImg(K.u.끈); ckImg(K.u.끈뒤); } return h;   // 끈 그림 미리 (씌우는 순간 비지 않게)
        }
        const ckPlace = (h, r) => Object.assign(h.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' });
        function ckSide(K, r) {                                                    // 다이어리 왼쪽 (좁은 화면 = 일부만 보여요)
            const m = MK.mmOf(K.mm), d = dkvMm(dkvOf(ckCur())), k = r.width / d[0], w = m[0] * k, h = m[0] === d[0] && m[1] === d[1] ? r.height : m[1] * k; return { x: Math.max(-w * .55, Math.min((r.left - w) / 2 + 6, r.left - w - 24)), y: r.bottom - h, w, h };
        }
        function ckGlide(h, to, ms, ease) {                                        // 지금 자리 → to (부드럽게)
            const a = h.getBoundingClientRect(); ckPlace(h, to); h.classList.remove('grab');
            if (window.calmMotion && calmMotion()) return Promise.resolve();
            return h.animate([{ transform: `translate(${a.left - to.x}px, ${a.top - to.y}px) scale(${a.width / to.w})`, transformOrigin: '0 0' }, { transform: 'none', transformOrigin: '0 0' }], { duration: ms || 420, easing: ease || 'cubic-bezier(.22, .8, .24, 1)' }).finished.catch(() => 0);
        }
        function ckHandWire(h) {
            h.addEventListener('pointerdown', ev => {
                if (ev.button > 0 || CKO.busy) return; ev.preventDefault(); ev.stopPropagation(); if (window.buzz) buzz(10);
                const r = h.getBoundingClientRect(), dx = ev.clientX - r.left, dy = ev.clientY - r.top; h.classList.add('grab');
                const mv = e => { if (e.pointerId === ev.pointerId) { e.stopPropagation(); h.style.left = e.clientX - dx + 'px'; h.style.top = e.clientY - dy + 'px'; } };
                const up = e => {
                    if (e.pointerId !== ev.pointerId) return; e.stopPropagation(); removeEventListener('pointermove', mv, true); removeEventListener('pointerup', up, true); removeEventListener('pointercancel', up, true);
                    const c = ckCover().getBoundingClientRect(), n = h.getBoundingClientRect(), ow = Math.min(c.right, n.right) - Math.max(c.left, n.left), oh = Math.min(c.bottom, n.bottom) - Math.max(c.top, n.top);
                    if (e.type === 'pointerup' && dkFar(ev.clientX, ev.clientY, e) && ow > n.width * .1 && oh > n.height * .1) ckLand(h); else h.classList.remove('grab');   // 다이어리에 닿았어요
                };
                addEventListener('pointermove', mv, true); addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true);
            });
        }
        /* 놓았어요 : 다이어리 자리에 맞아떨어지며 선명해져요 → 씌우기 (입고 있던 커버는 그 아래에서 옆으로 벗겨져요) */
        async function ckLand(h) {
            const id = ckCur(), x = ckCase(CKO.id), K = h._k, r = ckCover().getBoundingClientRect(); if (!id || !x) return;
            if (!ckNote(dkvOf(id)) || dkvMm(dkvOf(id)).join('×') !== ckMm(K.mm)) { await ckGlide(h, ckSide(K, r)); const b = h.getBoundingClientRect(); bubbleAt('ckSay', 'twz-say', `이 커버는 ${htmlEsc(K.n)} 노트에 씌워요`, Math.max(180, b.left + b.width / 2), Math.max(90, b.top + b.height / 2), { half: 170, dy: 14, top: 40 }); return; }
            CKO.busy = true;
            try {
                const old = ckLine(id), to = { x: r.left, y: r.top, w: r.width, h: r.height }; let h2 = null;
                h.classList.add('land');
                if (old) { const K2 = ckDef(old.pid); h2 = ckHand(K2, to); h2.classList.add('under'); await ckPut(id, null); ckGlide(h2, ckSide(K2, r), 620); }
                await ckGlide(h, to, 460);
                if (!await ckPut(id, x)) { ckGlide(h, ckSide(K, r)); if (h2) h2.remove(); return; }
                if (!K.ns && window.strapSnd) strapSnd(); if (window.buzz) buzz(18);
                CKO.id = old ? old.id : ''; CKO.hand = h2; if (h2) { h2.classList.remove('under'); ckHandWire(h2); } ckDesk(); ckSaw();
                await waitMs(120); await h.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' }).finished.catch(() => 0); h.remove();   // 똑같은 그림이 아래에 깔린 뒤 살며시
            } finally { CKO.busy = false; h.classList.remove('land'); ckSync(); }
        }
        async function ckOff() {                                                   // 🧥 벗기기 = 커버가 들려 옆으로 (✕ 로 나오면 책상 위)
            const id = ckCur(), k = ckLine(id), K = k && ckDef(k.pid); if (!K || CKO.busy || CKO.hand) return; CKO.busy = true;
            try {
                const r = ckCover().getBoundingClientRect(), h = ckHand(K, { x: r.left, y: r.top, w: r.width, h: r.height }); if (!await ckPut(id, null)) { h.remove(); return; }
                CKO.id = k.id; ckSpot(); CKO.hand = h; ckDesk(); ckHandWire(h); ckSaw(); h.classList.add('grab'); await waitMs(120); await ckGlide(h, ckSide(K, r), 620);
            } finally { CKO.busy = false; ckSync(); }
        }
        function ckHandIn() {                                                      // 떠오를 때 (js/deskfly.js deskOpenDiary · 다이어리가 움직이기 전에 불러요)
            if (CKO.hand) { CKO.hand.remove(); CKO.hand = null; } const x = CKO.id && CKO.el && ckCase(CKO.id), K = x && ckDef(x.pid); if (!K) return;
            const h = CKO.hand = ckHand(K, ckSide(K, ckCover().getBoundingClientRect())); ckHandWire(h); dkBookFly(h, CKO.el, h, 'lay', false).onfinish = () => { h.style.transformOrigin = ''; };
        }
        function ckHandOut() {                                                     // 내려앉을 때
            const h = CKO.hand; if (!h) return; CKO.hand = null; h.classList.remove('off'); if (!CKO.el) { h.remove(); return; }
            dkBookFly(h, CKO.el, h, 'lay', true).onfinish = () => { h.remove(); if (!dbkBmAt() && CKO.id) ckBag(); };
        }
        function ckBag() { const x = ckCase(CKO.id), K = x && ckDef(x.pid); if (!K || !window.deskBagAdd) return; ckAway(); deskBagAdd([{ k: 'tool', n: K.g, m: x.id, ck: x.pid }]); }   // 🗄️ 커버 서랍이 없으면 = 봉투에 담아 둬요 (잃어버리지 않게)
        function ckSync() {                                                        // 표지를 펼치거나 덮을 때마다 (js/deskfly.js dkBgSync)
            const H = document.documentElement, up = H.classList.contains('dk-bgon') && H.classList.contains('desk-show'), shut = up && ckShutNow();
            if (CKO.hand) { if (!H.classList.contains('desk-show')) { CKO.hand.remove(); CKO.hand = null; } else CKO.hand.classList.toggle('off', up && !shut); }   // 펼친 동안은 숨어요
            let b = document.getElementById('ckOff'); const on = shut && !CKO.hand && !CKO.busy && !!ckLine(ckCur()); if (!on) { if (b) b.hidden = true; return; }
            if (!b) { b = document.createElement('button'); b.id = 'ckOff'; b.type = 'button'; b.className = 'ck-off'; b.textContent = '커버 벗기기'; b.addEventListener('pointerdown', e => e.stopPropagation()); b.addEventListener('click', e => { e.stopPropagation(); ckOff(); }); document.body.appendChild(b); }
            const r = ckCover().getBoundingClientRect(); b.hidden = false; b.style.left = Math.min(innerWidth - 112, r.right + 22) + 'px'; b.style.top = Math.max(60, r.top + 8) + 'px';
        }
        addEventListener('resize', () => setTimeout(() => { if (CKO.hand && !CKO.busy) ckPlace(CKO.hand, ckSide(CKO.hand._k, ckCover().getBoundingClientRect())); ckSync(); }, 250));
        /* 🧥 말랑한 끈 (도련 12-31 '단추줄은 뒤에서부터 시작해서 부드러운 재질로 휘어져서 앞에 단추에 채워지게 · 휘어지는게 펴지는것처럼') : 뒤표지에서 나와 책 옆을 감고 앞으로 온 띠를 옆에서 본 곡선으로 셈해서 세로로 잘게 잘라 그려요 (캔버스 하나)
           - 자 = 표지 폭 400 · 0 = 표지 오른쪽 끝 · s = 띠를 따라 잰 길이 (뒤에 붙은 곳 → 단추 쪽 끝) · t = 0 잠김 · 1 다 펴짐 · 앞 그림 = 끈 (138 + 옆으로 감긴 9) · 뒤 그림 = 끈뒤 (138) · T = 살짝 위에서 내려다봐요 (앞으로 솟은 만큼 위로 → 휜 모양이 보여요)
           - 당기면 = 단추 쪽 끝이 손가락을 따라오고 (tip) · 놓으면 = 용수철처럼 펴지며 살짝 출렁 (go) */
        const CKX = { R: 9, IN: 12, FL: 138, N: 96, D: 760, L: 170, W: 350, H: 230, T: .4 }, CK_IMG = {};
        CKX.A = Math.PI * CKX.R; CKX.S = CKX.IN + CKX.A + CKX.FL;
        const ckImg = u => CK_IMG[u] || (CK_IMG[u] = new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { delete CK_IMG[u]; ok(null); }; i.src = u; }));
        const ckSm = v => { v = clampN(v, 0, 1); return v * v * (3 - 2 * v); };
        function ckCurve(t, lag) {                                                 // → [[x, z, 각도, s] …] (각도 0 = 오른쪽 · π = 왼쪽 · 앞으로 솟으며 돌아요)
            const X = CKX, n = X.N, ds = X.S / n, P = [], q = clampN(t, 0, 1), o = t - q, peel = Math.sin(Math.PI * Math.pow(q, .62)) * 1.75;   // peel = 단추 쪽 끝부터 말려 올라오는 만큼
            const top = Math.PI * (1 - ckSm((q - .12) / .88)), len = X.A + (X.S * .86 - X.A) * ckSm(q * 1.15);   // 감긴 곳이 점점 넓고 느슨하게
            let x = -X.IN, z = -2 * X.R;
            for (let i = 0; i <= n; i++) {
                const s = i * ds, a = clampN((s - X.IN * (1 - q)) / len, 0, 1), v = s / X.S, k = q < .02 ? a : a + (ckSm(a) - a) * q;
                const th = top * k - peel * Math.pow(clampN((v - .2) / .8, 0, 1), 1.7) * (1 - q * .55) + (lag || 0) * v * v - o * 1.1 * v;
                P.push([x, z, th, s]); x += Math.cos(th) * ds; z += Math.sin(th) * ds;
            }
            return P;
        }
        const CK_TIP = (() => { const L = []; let m = -1e9; for (let i = 0; i <= 60; i++) { const P = ckCurve(i / 60, 0); m = Math.max(m, P[P.length - 1][0]); L.push(m); } return L; })();   // 끝의 x (t 마다 · 손가락 자리 → t)
        const ckTOf = x => { for (let i = 1; i <= 60; i++) if (CK_TIP[i] >= x) { const a = CK_TIP[i - 1], b = CK_TIP[i]; return (i - 1 + (b > a ? clampN((x - a) / (b - a), 0, 1) : 0)) / 60; } return 1; };
        function ckFlex(band, box, K, open) {                                      // band = 손으로 잡는 자리 (안 보여요) · box = 표지 자리
            const X = CKX, cv = document.createElement('canvas'); cv.className = 'ck-flex'; cv.setAttribute('aria-hidden', 'true'); box.insertBefore(cv, band);
            const F = { t: open ? 1 : 0, v: 0, lag: 0, to: null, raf: 0, a: null, b: null, cv };
            const draw = () => {
                const w = cv.clientWidth; if (!w || !F.a || !F.b) return;
                const d = Math.min(3, devicePixelRatio || 1), k = w * d / X.W, W = Math.round(w * d), H = Math.round(X.H * k); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
                const base = cv.getContext('2d'), L = F.lay || (F.lay = document.createElement('canvas')); if (L.width !== W || L.height !== H) { L.width = W; L.height = H; } const c = L.getContext('2d'); base.clearRect(0, 0, W, H); c.clearRect(0, 0, W, H); const fa = F.a.naturalWidth / 147, ha = F.a.naturalHeight, fb = F.b.naturalWidth / 138, hb = F.b.naturalHeight, h0 = 80 * k, cy = H / 2, ox = X.L * k;
                if (F.t < .002 && Math.abs(F.lag) < .002) { base.save(); base.shadowColor = K.tr ? 'rgba(58,32,20,.16)' : 'rgba(58,32,20,.4)'; base.shadowBlur = 5 * k; base.shadowOffsetY = 3 * k; base.drawImage(F.a, ox - 138 * k, cy - h0 / 2, 147 * k, h0); base.restore(); return; }
                const P = ckCurve(F.t, F.lag), Q = P.map(p => { const e = X.D / (X.D - p[1] - 2 * X.R); return [ox + p[0] * e * k, e, (p[1] + 2 * X.R * ckSm(F.t * 1.6)) * X.T * e * k]; }), ord = [];
                for (let i = 0; i < X.N; i++) { const p = P[i], x = (p[0] + P[i + 1][0]) / 2, z = (p[1] + P[i + 1][1]) / 2; if (x < 6.5 && z < -1.5) continue; ord.push([z, i, x]); }   // 책 뒤에 있는 곳은 안 보여요
                ord.forEach(([z, i, x]) => { if (x > 4 || z < 0) return; const a = Q[i][0], b = Q[i + 1][0], l = Math.min(a, b), ww = Math.abs(a - b) + 1, g = clampN(1 - z / 90, .12, 1) * clampN(F.t * 8, 0, 1); for (let j = 0; j < 4; j++) { base.fillStyle = `rgba(58,32,20,${(.075 * g).toFixed(3)})`; const u = (j * 2.4 + z * .05) * k; base.fillRect(l + z * .1 * k, cy - h0 * .46 - u + (3 + z * .1) * k, ww, h0 * .92 + 2 * u); } });   // 표지에 지는 그늘 (뜰수록 옅고 넓게)
                ord.sort((a, b) => a[0] - b[0]).forEach(([z, i]) => {
                    const a = Q[i][0], b = Q[i + 1][0], th = (P[i][2] + P[i + 1][2]) / 2, front = b < a, l = Math.min(a, b), ww = Math.max(Math.abs(a - b) + .8, 1.6 * k), e = (Q[i][1] + Q[i + 1][1]) / 2, hh = h0 * e, y = cy - hh / 2 - (Q[i][2] + Q[i + 1][2]) / 2, s = P[i][3], ds = X.S / X.N, r = s - X.IN - X.A;   // r = 앞쪽 평평한 곳에서 잰 길이
                    let im, sx, sw, sh;
                    if (front) { im = F.a; sh = ha; const u0 = r >= 0 ? 138 - r - ds : 138 + 9 * Math.sin(clampN(-r / (X.A / 2), 0, 1) * Math.PI / 2) - .6; sx = u0 * fa; sw = ds * fa; }
                    else { im = F.b; sh = hb; const u0 = r >= 24 ? r : 48 - r; sx = u0 * fb; sw = ds * fb; }
                    sw = Math.max(1, sw); sx = clampN(sx, 0, im.naturalWidth - sw); if (K.tr) c.clearRect(l, y, ww, hh); c.drawImage(im, sx, 0, sw, sh, l, y, ww, hh);
                    const li = Math.cos(th - (front ? Math.PI : 0)), dk = clampN(.46 * (1 - Math.abs(li)) + (Math.sin(th) > 0 && front ? .05 : 0), 0, .42), up = clampN((Math.sin(th * 2) * (front ? -1 : 1)) * .24, 0, .24);   // 휜 곳 = 그늘 · 빛
                    c.globalCompositeOperation = 'source-atop'; if (dk > .01) { c.fillStyle = `rgba(50,26,18,${dk.toFixed(3)})`; c.fillRect(l, y, ww, hh); } if (up > .01) { c.fillStyle = `rgba(255,255,255,${up.toFixed(3)})`; c.fillRect(l, y, ww, hh); } c.globalCompositeOperation = 'source-over';
                });
                base.save(); base.shadowColor = K.tr ? 'rgba(58,32,20,.14)' : 'rgba(58,32,20,.32)'; base.shadowBlur = 4 * k; base.shadowOffsetY = 2.5 * k; base.drawImage(L, 0, 0); base.restore();
            };
            const step = () => {
                F.raf = 0; let on = false; const t0 = F.t;
                if (F.to != null && F.drag) F.t += (F.to - F.t) * .38;                                    // 손가락을 조금 늦게 따라와요 (말랑)
                else if (F.to != null) { F.v += (F.to - F.t) * (F.to ? .034 : .05); F.v *= F.to ? .865 : .82; F.t += F.v; if (F.to === 0 && F.t <= .004) { F.t = 0; F.v = 0; F.to = null; F.lag = 0; if (F.land) { F.land = false; if (window.strapSnd) strapSnd(); rePop(box, 'ck-snap'); } } }
                const dv = F.t - t0; F.lag += (clampN(dv * 16, -.9, .9) - F.lag) * .3;                       // 빨리 움직이면 끝이 뒤처져 휘어요
                if (F.to != null && !F.drag && Math.abs(F.to - F.t) < .0015 && Math.abs(F.v) < .0008 && Math.abs(F.lag) < .004) { F.t = F.to; F.v = 0; F.lag = 0; F.to = null; } else on = F.to != null || Math.abs(F.lag) > .004;
                draw(); if (on && cv.isConnected) F.raf = requestAnimationFrame(step);
            };
            const run = () => { if (!F.raf) F.raf = requestAnimationFrame(step); };
            F.at = o => { cancelAnimationFrame(F.raf); F.raf = 0; F.t = o ? 1 : 0; F.v = F.lag = 0; F.to = null; F.drag = false; draw(); };
            F.unit = () => cv.clientWidth / X.W;
            F.tip = x => { F.drag = true; F.to = ckTOf(x); run(); };                  // x = 끝이 갈 자리 (표지 오른쪽 끝에서 · 자)
            F.tug = p => { F.drag = true; F.to = p * .035; run(); };                   // 떨어지기 전 = 살짝 들려요
            F.go = o => { F.drag = false; if (window.calmMotion && calmMotion()) { F.at(o); return; } F.land = !o && F.t > .05; F.v = 0; F.to = o ? 1 : 0; run(); };
            F.nudge = () => { if (F.t > .01 || F.raf) return; F.tug(1); setTimeout(() => F.go(false), 150); };
            F.kill = () => { cancelAnimationFrame(F.raf); if (F.ro) F.ro.disconnect(); cv.remove(); };
            Promise.all([ckImg(K.u.끈), ckImg(K.u.끈뒤)]).then(([a, b]) => { F.a = a; F.b = b; draw(); });
            if (window.ResizeObserver) { F.ro = new ResizeObserver(() => draw()); F.ro.observe(cv); }
            return F;
        }
        /* 🏪 기본상품점 (js/dyshop.js dyShopList · dyTrySpec) */
        async function ckGive(K) { if (!dkvPages().some(b => dyoGet(b.id) && ckNote(b) && dkvMm(b).join('×') === ckMm(K.mm)) && !await showAsk(`${htmlEsc(K.n)} 노트가 아직 없어요.<br>그래도 받을까요?`, '받기', '취소')) return 'no'; try { if (!await dymReady()) return 'fail'; } catch (e) { return 'fail'; } dyMatGot({ id: dymNewId(), t: 'case', pid: K.id, from: 'basic' }); return 'ok'; }
        const ckShop = () => CK_LIST.filter(K => !K.off).map(K => ({ cnt: K.g, desc: `${K.n} 노트용 (${K.mm}) · 노트에 씌우는 투명 비닐${K.ns ? '' : ' · 단추 끈'} · 언제든 벗길 수 있어요`, look: 'dycase', kid: K.id, n: K.n, cat: 'dyk', give: () => ckGive(K), name: `${K.g} ${K.n}` }));
        const ckSpec = K => ({ strap: !K.ns, flex: K.ns ? null : (st, box, open) => ckFlex(st, box, K, open), colors: [K.c, K.o], face: K.css, face1: K.in, cvSpine: '',   // 📖 책 엔진에 커버 입히기 (펼쳐보기 · 바인더 조립 같이)
            vars: { '--ck-c': K.c, '--ck-o': K.o, '--ck-st': K.st, '--ck-sb': K.sb, '--ck-sw': K.sw.toFixed(2), '--ck-sr': K.sr.toFixed(4) } });
        const ckCvHtml = (K, tag) => `<div class="bk-cover bd">${K.ns ? '' : '<i class="bk-strap" aria-hidden="true"></i>'}<small class="ck-tag">${htmlEsc(tag || K.g.replace(/ ?커버$/, '') + ' · ' + K.n)}</small></div>`;
        function ckDress(spec, pid, tag) {                                     // 🗂️ 바인더 커버면 그 모습으로 (아니면 그대로)
            const K = ckBnd(pid); if (!K) return spec; const S = ckSpec(K);
            return Object.assign(spec, S, { cls: (spec.cls || '') + ' bk-ck', ck: 1, cover: () => ckCvHtml(K, tag), vars: Object.assign({}, spec.vars, S.vars) });
        }
        function ckTry(x) {                                                        // 📖 펼쳐보기 = 빈 노트에 씌운 모습
            const K = ckDef(x.kid); if (!K) return null; const end = () => '<div class="bnd-pg" style="background:#fffdf8"></div>', S = ckSpec(K);
            return Object.assign(S, { id: 'try', ck: 1, spread: true, cls: 'bk-dy bk-ck' + (K.vn ? ' bk-vn' : '') + (K.ns ? ' bk-ns' : ''), frame: 'thin', mm: MK.mmOf(K.mm), pages: 4, page: end, blank: end, title: () => htmlEsc(K.g) + ` <small>· ${htmlEsc(K.n)} 노트용</small>`, cover: () => K.vn ? `<div class="bk-cover bd">${K.ns ? '' : '<i class="bk-strap" aria-hidden="true"></i>'}<small class="ck-tag">${htmlEsc(K.n)} 노트용</small></div>` : ckCvHtml(K), spine: () => '', vars: Object.assign({ '--dy-c': K.c, '--primary-accent': K.o, '--page-bg': '#fffdf8' }, S.vars) });
        }
        window.ckOf = ckOf; window.ckClear = ckClear; window.ckVnPaint = ckVnPaint; window.ckKeyOf = ckKeyOf; window.ckPaint = ckPaint; window.ckPut = ckPut; window.ckOpen = ckOpen; window.ckMini = ckMini; window.ckMat = ckMat; window.ckMats = ckMats; window.ckMatArt = ckMatArt; window.ckTake = ckTake; window.ckHandIn = ckHandIn; window.ckHandOut = ckHandOut; window.ckSync = ckSync; window.ckFlex = ckFlex; window.ckShop = ckShop; window.ckTry = ckTry; window.ckDress = ckDress; window.ckBnd = ckBnd; window.ckArt = ckArt; window.ckWear = () => CK_LIST.some(K => !K.off);

/* 이 파일을 끝까지 문제없이 읽었다는 표시 */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['dycase'] = true;
