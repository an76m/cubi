/* 말랑달콤 다이어리 - js/dycase.js
   🧥 다이어리커버 (도련 12-31 · 시안154 '커버를 씌우고 열면 스트랩') = 노트 · 바인더에 씌우는 겉옷 · 서버 상품 '다이어리커버' (상품 하나 = 디자인 하나 · 규격 하나)
   - 상품 그림 = 표지 (덮인 앞모습) · 안 (펼쳤을 때 안쪽 한 쪽 · 왼쪽은 뒤집어 써요) · 끈 (앞 · 따로 · 끌어서 풀고 잠가요) · 끈뒤 (넘어갔을 때 보이는 안쪽) · 속성 = 이름 · 규격 · mm · 색 [겉, 선]
   - 저장 = 다이어리 목록의 그 권 줄에 ck { id, pid, from } 만 (그림 · 색은 안 적어요) · 벗은 커버 = 다이어리 / _바인더재료목록.json 'diary_case_own' (💤 쓸 때 읽어요 · js/dyown.js dym)
   - 커버 위 스티커 = 그 권 폴더 / 커버-<커버 id>.json (붙였을 때만 생겨요) · 원래 표지에 붙인 것 = 표지.json 그대로 → 벗기면 다시 보여요 (js/drive.js dayCoverKey · js/skins.js dkKey)
   - 그리기 = 있던 자리에 그림만 바꿔 깔아요 : 겉표지 · 펼친 둘레 (js/dyyear.js dyyColorPaint) · 끈 (dyStrapPaint) · 책상 위 권 (js/deskvol.js dkvMake) · 모습 css = css/dycase.css */
        const CK_LIST = [];
        function ckBuild() {
            CK_LIST.length = 0;
            (window.prodList ? prodList('다이어리커버') : []).forEach(x => {
                const P = x.P || {}, u = x.u || {}, wh = x.wh || {}, c = Array.isArray(P.색) ? P.색 : [];
                if (!u.표지 || !u.안 || !u.끈 || !u.끈뒤 || !String(P.규격 || '') || !String(P.mm || '') || c.length < 2) { console.warn('🧥 다이어리커버 속성이 모자라요 :', x.id); return; }
                CK_LIST.push({ id: x.id, g: String(P.이름 || '').trim() || '다이어리 커버', n: String(P.규격), mm: String(P.mm), c: c[0], o: c[1], u, css: `url("${u.표지}") center / 100% 100% no-repeat`, in: `url("${u.안}") center / 100% 100% no-repeat`,
                    st: `url("${u.끈}") center / 100% 100% no-repeat`, sb: `url("${u.끈뒤}") center / 100% 100% no-repeat`, sw: wh.끈 && wh.표지 ? wh.끈[0] / wh.표지[0] * 100 : 36, sr: wh.끈 ? wh.끈[0] / wh.끈[1] : 2, off: !!P.숨김 });   // sw = 끈 길이 (표지 폭의 %) · sr = 끈 가로 ÷ 세로
            });
        }
        ckBuild(); if (window.prodHook) prodHook(ckBuild);
        const ckDef = pid => CK_LIST.find(x => x.id === pid) || null;
        const ckLine = id => { const l = id && typeof dyoGet === 'function' ? dyoGet(id) : null; return l && l.ck && typeof l.ck === 'object' && /^my\w+$/.test(l.ck.id || '') && ckDef(l.ck.pid) ? l.ck : null; };
        const ckOf = id => { const k = ckLine(id); return k ? ckDef(k.pid) : null; };   // 그 권에 씌운 커버 디자인
        const ckCur = () => typeof dkyCur === 'function' ? dkyCur() : '';
        const ckKeyOf = id => { const k = ckLine(id); return k ? k.id : ''; };        // 커버 위 스티커 파일 이름에 (없으면 원래 표지)
        const ckVars = K => `--ck-c:${K.c};--ck-o:${K.o};--ck-st:${K.st};--ck-sb:${K.sb};--ck-sw:${K.sw.toFixed(2)};--ck-sr:${K.sr.toFixed(4)}`;
        function ckPaint() {                                                       // 펼친 권 (js/dyyear.js dyyColorPaint 끝)
            const K = ckOf(ckCur()), r = document.documentElement; r.classList.toggle('dy-ck', !!K); if (!K) return;
            r.style.setProperty('--dy-face', K.css); r.style.setProperty('--dy-face1', K.in);
            [['--ck-c', K.c], ['--ck-o', K.o], ['--ck-st', K.st], ['--ck-sb', K.sb], ['--ck-sw', K.sw.toFixed(2)], ['--ck-sr', K.sr.toFixed(4)]].forEach(([k, v]) => r.style.setProperty(k, v));
        }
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
            if (on) { dyyPaint(); if (up) loadData(); refreshLayout(); }
            if (window.dkDeskBooks) dkDeskBooks();
            return true;
        }
        /* 🧥 커버 보관함 (기본 창 js/note.js · 도련 12-31 '항상 봉투에서 보관함으로 가고 · 보관함에서 씌우고 싶은 다이어리에') : ① 커버를 고르고 → ② 같은 크기 다이어리 중에서 골라 씌워요
           - 가진 커버 모두 (크기 상관없이) · 입고 있는 커버 = 어느 다이어리인지 적혀요 · 🛍️ 봉투 속 커버는 꺼낼 때까지 없어요 */
        const ckArt = K => `<span class="ck-art" style="--ab:${K.css.replace(/"/g, '&quot;')};aspect-ratio:${(MK.mmOf(K.mm) || [105, 148]).join(' / ')};${ckVars(K).replace(/"/g, '&quot;')}"><i class="ck-st"></i></span>`;
        const ckMini = pid => { const K = ckDef(pid); return K ? `<span class="ck-mini">${ckArt(K)}</span>` : ''; };
        const ckMm = v => (MK.mmOf(v) || []).join('×');
        function ckBookArt(b) {                                                    // 다이어리 작은 그림 = 책상 위 권과 같은 틀 (js/deskvol.js dkvMake)
            const v = { p: 'front', x: 0, y: 0 }, [w, h] = dkvSz(b, 'front'), z = 96 / h, vol = dkvMake(b, v, false), el = document.createElement('span');
            vol.style.left = vol.style.top = '0px'; vol.style.transform = `scale(${z.toFixed(3)})`; vol.style.transformOrigin = '0 0'; vol.removeAttribute('role'); vol.removeAttribute('title');
            el.className = 'ck-vol'; el.style.cssText = `width:${Math.round(w * z)}px;height:96px`; el.appendChild(vol); return el;
        }
        async function ckOpen() {
            try { if (!await dymReady()) throw 0; } catch (e) { showMsg('⚠ 커버 목록을 못 읽었어요.<br>잠시 뒤 다시 해 주세요'); return; }
            const body = document.createElement('div'); body.className = 'ck-room'; let sel = '';
            const books = () => dkvEvery().filter(b => (b.t === 'dy' || b.t === 'pg') && dyoGet(b.id));
            const list = () => { const H = window.deskBagHold && deskBagHold(); return books().map(b => { const k = ckLine(b.id); return k ? Object.assign({ on: b }, k) : null; }).filter(Boolean).concat(dymAll('case').filter(x => ckDef(x.pid) && !(H && H.d.has(x.id)))).sort((a, b) => CK_LIST.indexOf(ckDef(a.pid)) - CK_LIST.indexOf(ckDef(b.pid)) || (a.id < b.id ? -1 : 1)); };
            const has = list().length;
            const paint = () => {
                const L = list(), s = L.find(x => x.id === sel), old = body.querySelector('.ck-grid'), y = old ? old.scrollTop : 0; body.textContent = '';
                const g = document.createElement('div'); g.className = 'ck-grid';
                g.innerHTML = L.map(x => { const K = ckDef(x.pid); return `<button type="button" class="ck-it${x.id === sel ? ' on' : ''}" data-ck="${htmlEsc(x.id)}">${ckArt(K)}<b>${htmlEsc(K.g)}</b><small>${x.on ? '📔 ' + htmlEsc(dkvName(x.on)) : htmlEsc(K.n)}</small></button>`; }).join('') || '<p class="ck-no">가진 커버가 아직 없어요.<br>🏪 기본상품점 → 다이어리 → 다이어리 커버에서 받아요</p>';
                body.appendChild(g); g.scrollTop = y; if (!s) return;
                const K = ckDef(s.pid), F = books().filter(b => dkvMm(b).join('×') === ckMm(K.mm) && !(s.on && s.on.id === b.id)), d = document.createElement('div'); d.className = 'ck-to';
                d.innerHTML = `<div class="ck-h"><b>${s.on ? htmlEsc(dkvName(s.on)) + '에 씌워져 있어요' : '어느 다이어리에 씌울까요?'}</b>${s.on ? '<button type="button" class="btn" data-off>커버 벗기기</button>' : ''}</div>`;
                const r = document.createElement('div'); r.className = 'ck-books';
                F.forEach(b => { const q = document.createElement('button'), o = ckOf(b.id); q.type = 'button'; q.className = 'ck-bk'; q.dataset.b = b.id; q.appendChild(ckBookArt(b)); q.insertAdjacentHTML('beforeend', `<b>${htmlEsc(dkvName(b))}</b>${o ? '<small>지금 커버와 바꿔요</small>' : ''}`); r.appendChild(q); });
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
        const ckKept = (x, y) => { if (window.bubbleAt) bubbleAt('ckSay', 'twz-say', '🧥 커버 보관함에 넣었어요 · 오른쪽 위 메뉴에서 열어요', x, y, { half: 170, dy: 14, top: 40 }); };   // 🛍️ 봉투에서 꺼냈을 때 (js/deskbag.js)
        /* 🏪 기본상품점 (js/dyyear.js dyyShopList · dyyTrySpec) */
        async function ckGive(K) { try { if (!await dymReady()) return 'fail'; } catch (e) { return 'fail'; } dyyMatGot({ id: dymNewId(), t: 'case', pid: K.id, from: 'basic' }); return 'ok'; }
        const ckShop = () => CK_LIST.filter(K => !K.off).map(K => ({ cnt: K.g, desc: `${K.g} · 다이어리 커버 · ${K.n} (${K.mm}) · 같은 크기 노트 · 바인더에 씌워요 · 언제든 벗길 수 있어요`, look: 'dycase', kid: K.id, n: K.n, cat: 'dyk', give: () => ckGive(K), name: K.g }));
        function ckTry(x) {                                                        // 📖 펼쳐보기 = 빈 노트에 씌운 모습
            const K = ckDef(x.kid); if (!K) return null; const end = () => '<div class="bnd-pg" style="background:#fffdf8"></div>';
            return { id: 'try', spread: true, strap: true, cls: 'bk-dy bk-ck', frame: 'thin', mm: MK.mmOf(K.mm), colors: [K.c, K.o], face: K.css, face1: K.in, pages: 4, page: end, blank: end, title: () => htmlEsc(K.g) + ' <small>· 커버</small>',
                cover: () => '<div class="bk-cover bd"><i class="bk-strap" aria-hidden="true"></i><small class="ck-tag">' + htmlEsc(K.g.replace(/ ?커버$/, '') + ' · ' + K.n) + '</small></div>', spine: () => '', vars: Object.assign({ '--dy-c': K.c, '--primary-accent': K.o, '--page-bg': '#fffdf8' }, { '--ck-c': K.c, '--ck-o': K.o, '--ck-st': K.st, '--ck-sb': K.sb, '--ck-sw': K.sw.toFixed(2), '--ck-sr': K.sr.toFixed(4) }) };
        }
        window.ckOf = ckOf; window.ckKeyOf = ckKeyOf; window.ckPaint = ckPaint; window.ckPut = ckPut; window.ckOpen = ckOpen; window.ckMini = ckMini; window.ckKept = ckKept; window.ckShop = ckShop; window.ckTry = ckTry;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['dycase'] = true;
