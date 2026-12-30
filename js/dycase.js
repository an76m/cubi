/* 말랑달콤 다이어리 - js/dycase.js
   🧥 다이어리커버 (도련 12-31 · 시안154 '커버를 씌우고 열면 스트랩') = 노트 · 바인더에 씌우는 겉옷 · 서버 상품 '다이어리커버' (상품 하나 = 디자인 하나 · 규격 하나)
   - 상품 그림 = 표지 (덮인 앞모습) · 안 (펼쳤을 때 안쪽 한 쪽 · 왼쪽은 뒤집어 써요) · 끈 (따로 · 끌어서 풀고 잠가요) · 속성 = 이름 · 규격 · mm · 색 [겉, 선]
   - 저장 = 다이어리 목록의 그 권 줄에 ck { id, pid, from } 만 (그림 · 색은 안 적어요) · 벗은 커버 = 다이어리 / _바인더재료목록.json 'diary_case_own' (💤 쓸 때 읽어요 · js/dyown.js dym)
   - 커버 위 스티커 = 그 권 폴더 / 커버-<커버 id>.json (붙였을 때만 생겨요) · 원래 표지에 붙인 것 = 표지.json 그대로 → 벗기면 다시 보여요 (js/drive.js dayCoverKey · js/skins.js dkKey)
   - 그리기 = 있던 자리에 그림만 바꿔 깔아요 : 겉표지 · 펼친 둘레 (js/dyyear.js dyyColorPaint) · 끈 (dyStrapPaint) · 책상 위 권 (js/deskvol.js dkvMake) · 모습 css = css/dycase.css */
        const CK_LIST = [];
        function ckBuild() {
            CK_LIST.length = 0;
            (window.prodList ? prodList('다이어리커버') : []).forEach(x => {
                const P = x.P || {}, u = x.u || {}, wh = x.wh || {}, c = Array.isArray(P.색) ? P.색 : [];
                if (!u.표지 || !u.안 || !u.끈 || !String(P.규격 || '') || !String(P.mm || '') || c.length < 2) { console.warn('🧥 다이어리커버 속성이 모자라요 :', x.id); return; }
                CK_LIST.push({ id: x.id, g: String(P.이름 || '').trim() || '다이어리 커버', n: String(P.규격), mm: String(P.mm), c: c[0], o: c[1], u, css: `url("${u.표지}") center / 100% 100% no-repeat`, in: `url("${u.안}") center / 100% 100% no-repeat`,
                    st: `url("${u.끈}") center / 100% 100% no-repeat`, sw: wh.끈 && wh.표지 ? wh.끈[0] / wh.표지[0] * 100 : 36, sr: wh.끈 ? wh.끈[0] / wh.끈[1] : 2, off: !!P.숨김 });   // sw = 끈 길이 (표지 폭의 %) · sr = 끈 가로 ÷ 세로
            });
        }
        ckBuild(); if (window.prodHook) prodHook(ckBuild);
        const ckDef = pid => CK_LIST.find(x => x.id === pid) || null;
        const ckLine = id => { const l = id && typeof dyoGet === 'function' ? dyoGet(id) : null; return l && l.ck && typeof l.ck === 'object' && /^my\w+$/.test(l.ck.id || '') && ckDef(l.ck.pid) ? l.ck : null; };
        const ckOf = id => { const k = ckLine(id); return k ? ckDef(k.pid) : null; };   // 그 권에 씌운 커버 디자인
        const ckCur = () => typeof dkyCur === 'function' ? dkyCur() : '';
        const ckKeyOf = id => { const k = ckLine(id); return k ? k.id : ''; };        // 커버 위 스티커 파일 이름에 (없으면 원래 표지)
        const ckVars = K => `--ck-c:${K.c};--ck-o:${K.o};--ck-st:${K.st};--ck-sw:${K.sw.toFixed(2)};--ck-sr:${K.sr.toFixed(4)}`;
        function ckPaint() {                                                       // 펼친 권 (js/dyyear.js dyyColorPaint 끝)
            const K = ckOf(ckCur()), r = document.documentElement; r.classList.toggle('dy-ck', !!K); if (!K) return;
            r.style.setProperty('--dy-face', K.css); r.style.setProperty('--dy-face1', K.in);
            [['--ck-c', K.c], ['--ck-o', K.o], ['--ck-st', K.st], ['--ck-sw', K.sw.toFixed(2)], ['--ck-sr', K.sr.toFixed(4)]].forEach(([k, v]) => r.style.setProperty(k, v));
        }
        /* 씌우기 · 벗기기 (k = 커버 재료 · null = 벗기기) */
        async function ckPut(id, k) {
            try { if (!await dymReady()) throw 0; } catch (e) { showMsg('⚠ 커버 목록을 못 읽었어요.<br>잠시 뒤 다시 해 주세요'); return false; }
            const l = dyoGet(id); if (!l) return false;
            const on = id === ckCur(), up = on && window.dkCvUp && dkCvUp(); if (on && isCoverOpen) saveData(false);   // 붙이던 것은 지금 표지 (커버) 에 먼저 저장
            const was = l.ck, line = Object.assign({}, l), L = dymAll('case').filter(x => !k || x.id !== k.id);
            if (was) L.push(Object.assign({ t: 'case' }, was)); dymSet('case', L);
            if (k) line.ck = { id: k.id, pid: k.pid, from: k.from || 'basic' }; else delete line.ck;
            dyoPut(line);
            if (on) { dyyPaint(); if (up) loadData(); refreshLayout(); }
            if (window.dkDeskBooks) dkDeskBooks();
            return true;
        }
        /* 🧥 커버 고르기 창 (기본 창 js/note.js) : 지금 다이어리 (책상 가운데 권) · 같은 크기 커버만 씌워요 */
        const ckArt = K => `<span class="ck-art" style="--ab:${K.css.replace(/"/g, '&quot;')};aspect-ratio:${(MK.mmOf(K.mm) || [105, 148]).join(' / ')};${ckVars(K).replace(/"/g, '&quot;')}"><i class="ck-st"></i></span>`;
        async function ckOpen() {
            const id = ckCur(), b = typeof dkvOf === 'function' ? dkvOf(id) : null;
            if (!id || !dyoGet(id) || !b) { showMsg('🧥 커버를 씌울 다이어리가 없어요.<br>먼저 다이어리를 책상에 꺼내 주세요'); return; }
            try { await dymReady(); } catch (e) { showMsg('⚠ 커버 목록을 못 읽었어요.<br>잠시 뒤 다시 해 주세요'); return; }
            const m = dkvMm(b).join('×'), hold = window.deskBagHold && deskBagHold(), L = dymAll('case').filter(x => ckDef(x.pid) && !(hold && hold.d.has(x.id))), fit = L.filter(x => (MK.mmOf(ckDef(x.pid).mm) || []).join('×') === m), was = ckLine(id), n = L.length - fit.length;
            const card = (x, on) => { const K = ckDef(x.pid); return `<button type="button" class="ck-it${on ? ' on' : ''}" data-ck="${htmlEsc(x.id)}">${ckArt(K)}<b>${htmlEsc(K.g)}</b><small>${on ? '씌웠어요' : htmlEsc(K.n)}</small></button>`; };
            const body = document.createElement('div'); body.className = 'ck-grid';
            body.innerHTML = (was ? card(was, true) : '') + fit.map(x => card(x)).join('') || '<p class="ck-no">이 크기에 맞는 커버가 아직 없어요.<br>🏪 기본상품점 → 다이어리에서 받아요</p>';
            const N = noteOpen({ cls: 'ck-win', w: 460, out: 1, msg: `🧥 다이어리 커버<br>${htmlEsc(dkvName(b))} · ${htmlEsc(m)}mm${n ? ` · 크기가 다른 커버 ${n}개는 빼고 보여요` : ''}`, body,
                btns: [{ t: '닫기' }].concat(was ? [{ t: '커버 벗기기', main: 1, v: 'off' }] : fit.length ? [] : [{ t: '받으러 가기', main: 1, v: 'shop' }]) });
            body.addEventListener('click', e => { const c = e.target.closest('[data-ck]'); if (c && !c.classList.contains('on')) N.close(c.dataset.ck); });
            const v = await N.done; if (!v) return;
            if (v === 'shop') { if (window.SH_SET_CAT) SH_SET_CAT('tool', 'dyk'); openShelf(); if (typeof shOpenKind === 'function') shOpenKind('tool'); return; }
            await ckPut(id, v === 'off' ? null : fit.find(x => x.id === v));
        }
        /* 🏪 기본상품점 (js/dyyear.js dyyShopList · dyyTrySpec) */
        async function ckGive(K) { try { if (!await dymReady()) return 'fail'; } catch (e) { return 'fail'; } dyyMatGot({ id: dymNewId(), t: 'case', pid: K.id, from: 'basic' }); return 'ok'; }
        const ckShop = () => CK_LIST.filter(K => !K.off).map(K => ({ cnt: K.g, desc: `${K.g} · 다이어리 커버 · ${K.n} (${K.mm}) · 같은 크기 노트 · 바인더에 씌워요 · 언제든 벗길 수 있어요`, look: 'dycase', kid: K.id, n: K.n, cat: 'dyk', give: () => ckGive(K), name: K.g }));
        function ckTry(x) {                                                        // 📖 펼쳐보기 = 빈 노트에 씌운 모습
            const K = ckDef(x.kid); if (!K) return null; const end = () => '<div class="bnd-pg" style="background:#fffdf8"></div>';
            return { id: 'try', spread: true, strap: true, cls: 'bk-dy bk-ck', frame: 'thin', mm: MK.mmOf(K.mm), colors: [K.c, K.o], face: K.css, face1: K.in, pages: 4, page: end, blank: end, title: () => htmlEsc(K.g) + ' <small>· 커버</small>',
                cover: () => '<div class="bk-cover bd"><i class="bk-strap" aria-hidden="true"></i><small class="ck-tag">' + htmlEsc(K.g.replace(/ ?커버$/, '') + ' · ' + K.n) + '</small></div>', spine: () => '', vars: Object.assign({ '--dy-c': K.c, '--primary-accent': K.o, '--page-bg': '#fffdf8' }, { '--ck-c': K.c, '--ck-o': K.o, '--ck-st': K.st, '--ck-sw': K.sw.toFixed(2), '--ck-sr': K.sr.toFixed(4) }) };
        }
        window.ckOf = ckOf; window.ckKeyOf = ckKeyOf; window.ckPaint = ckPaint; window.ckPut = ckPut; window.ckOpen = ckOpen; window.ckShop = ckShop; window.ckTry = ckTry;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['dycase'] = true;
