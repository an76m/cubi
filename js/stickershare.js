/* 말랑달콤 다이어리 - js/stickershare.js
   🌈 스티커 공유 (장소 → 🌈 스티커 공유 · 도련 11-29) : 내가 만든 스티커를 올리고 · 다른 사람이 올린 스티커를 썸네일로 보고 받아요
   - 서버 = Cloudflare (도구/말랑달콤서버 share.js · Workers + Durable Objects · 카드 등록 없이) · 주소 SGB_URL
   - 묶음 = 📤 공유 파일과 같은 공용 포장 (js/itemshare.js ishStickerItems · ishPack · ishReceive) → 받을 때마다 그 사람의 새 1개 (몇 번이고 · 그때마다 💗 하트 · 기본상품점과 같게 · 도련 12-30)
   - 🔍 둘러보기 = 누구나 · 최신부터 30개씩 (썸네일 · 이름 · 만든 사람 · 장 수) · 📥 받기 = 구글 로그인만 (도련 11-29) · 내가 올린 것도 받아요 (다 쓴 칸 채우기 · 같은 묶음은 한 번)
   - ⭐ 별 주기 (도련 11-29 '기분 안 나쁘게 반응') = 구글 로그인 + 받은 사람만 · 한 번 · 내 것엔 없어요 · 별 수는 📤 내 공유에서 올린 사람만 봐요
   - 📤 내 공유 = 올리기 (✂️ 내가 만든 스티커만 · 한 장씩 · 이름 · 닉네임 = js/sharebox.js shxAsk) · 내 것 목록 + ⭐ 받은 별 · 내리기 (🔍 둘러보기의 내 카드에도 [내리기])
   - 🚩 신고 (3번이면 서버가 숨겨요 · 관리 = 서버 주소/admin)
   - 🧪 시험 = localhost 에서 window.SGB_URL_TEST · SGB_TOK_TEST (tests/t_stkshare.py · 서버는 wrangler dev) */

        const SGB_URL = MALANG_SERVER + '/share';   // 말랑달콤 서버 /share (도련 12-09 '서버 하나로' · 예전 malang-share)
        const sgbLocal = () => typeof FT_LOCAL !== 'undefined' && FT_LOCAL;
        const sgbUrl = () => (sgbLocal() && window.SGB_URL_TEST) || SGB_URL;
        const sgbGoogle = () => (sgbLocal() && !!window.SGB_TOK_TEST) || (typeof drive !== 'undefined' && drive.ready && !drive.guest && !drive.local);
        const sgbq = id => document.getElementById(id);
        const sgbEsc = htmlEsc;   // 🧰 js/util.js
        const SGB = { tab: 'all', items: [], next: 0, busy: false, mine: null };

        async function sgbTok(fresh) {
            if (sgbLocal() && window.SGB_TOK_TEST) return window.SGB_TOK_TEST;
            if (!sgbGoogle()) return '';
            if (fresh) drive.expiresAt = 0;
            await ensureToken(); return drive.token || '';
        }
        /* 서버에 묻기 : 로그인이 필요한 것 (need) · 토큰이 낡았으면 새 토큰으로 한 번 더 */
        async function sgbApi(op, body, need) {
            let tok = '';
            if (need || sgbGoogle()) { try { tok = await sgbTok(); } catch (e) { if (need) throw Object.assign(new Error('login'), { code: 'login' }); } }
            const go = t => srvFetch(sgbUrl().replace(/\/$/, '') + '/' + op, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(Object.assign({}, body, t ? { tok: t } : {})) });
            let r; try { r = await go(tok); } catch (e) { throw Object.assign(new Error(srvErrText(e)), { code: 'srv', msg: srvErrText(e) }); }   // ☁ 다시 시도해도 안 됨
            if (r.status === 401 && tok && !(sgbLocal() && window.SGB_TOK_TEST)) { try { tok = await sgbTok(true); r = await go(tok); } catch (e) {} }
            const j = await r.json().catch(() => null);
            if (!r.ok) throw Object.assign(new Error((j && j.e) || 'http ' + r.status), { code: (j && j.e) || 'http' });
            return j;
        }
        const sgbErr = e => ({ login: '🔐 구글로 로그인했을 때 할 수 있어요.', day: '📤 오늘은 20개까지 올릴 수 있어요. 내일 또 올려 주세요.', big: '⚠ 스티커가 너무 커서 올릴 수 없어요.', gone: '이 스티커는 내려갔어요.', notgot: '⭐ 받은 스티커에만 별을 줄 수 있어요.', srv: e && e.msg })[e && e.code] || '⚠ 스티커 공유 서버에 닿지 못했어요.<br><small>인터넷 연결을 확인하고 다시 해 주세요.</small>';

        /* ---------- 창 (전체 화면) ---------- */
        function sgbBuild() {
            if (sgbq('sgbWin')) return;
            const w = document.createElement('div'); w.id = 'sgbWin'; w.className = 'sgb-win'; w.hidden = true;
            w.innerHTML = `<div class="sgb-top"><button type="button" class="sgb-back" data-a="back">‹ ${TXT.out}</button><b>🌈 스티커 공유</b><button type="button" class="sgb-x" data-a="x" aria-label="닫기">✕</button></div>
                <div class="sgb-tabs" role="tablist"><button type="button" data-tab="all" role="tab">🔍 둘러보기</button><button type="button" data-tab="mine" role="tab">📤 내 공유</button></div>
                <div class="sgb-body" id="sgbBody"></div>`;
            document.body.appendChild(w);
            w.addEventListener('click', sgbClick);
        }
        function openStickerShare() {
            sgbBuild(); sgbq('sgbWin').hidden = false; document.body.classList.add('sgb-on');
            SGB.items = []; SGB.next = 0; SGB.mine = null; sgbTab('all'); sgbEarn();
        }
        function sgbClose(back) { const w = sgbq('sgbWin'); if (w) w.hidden = true; document.body.classList.remove('sgb-on'); if (back && window.deskMoveOpen) deskMoveOpen(); }
        function sgbTab(t) {
            SGB.tab = t; sgbq('sgbWin').querySelectorAll('[data-tab]').forEach(b => { b.classList.toggle('on', b.dataset.tab === t); b.setAttribute('aria-selected', b.dataset.tab === t); });
            if (t === 'all') { if (SGB.items.length) sgbPaint(); else sgbMore(); } else sgbMine();
        }
        const sgbSay = h => { sgbq('sgbBody').innerHTML = `<div class="sgb-say">${h}</div>`; };

        /* 🔍 둘러보기 */
        async function sgbMore() {
            if (SGB.busy) return; SGB.busy = true;
            if (!SGB.items.length) sgbSay('⏳ 불러오는 중…');
            try { const r = await sgbApi('list', SGB.next ? { before: SGB.next } : {}); SGB.items = SGB.items.concat(r.items || []); SGB.next = r.next || 0; }
            catch (e) { console.warn('🌈 목록', e); if (!SGB.items.length) { SGB.busy = false; sgbSay(sgbErr(e) + '<br><button type="button" class="btn" data-a="retry">다시</button>'); return; } }
            SGB.busy = false; if (SGB.tab === 'all') sgbPaint();
        }
        function sgbCard(it) {
            const id = sgbEsc(it.id), hp = +it.hp || 0, get = `<button type="button" class="sgb-get" data-a="get" data-id="${id}">📥 받기${hp && !it.mine ? ` · 💗 ${hp}` : ''}</button>`;
            const act = !sgbGoogle() ? '<span class="sgb-lock">🔐 구글 로그인하면 받을 수 있어요</span>'
                : it.mine ? (it.got ? '<span class="sgb-done">✓ 받았어요</span>' : get) + `<button type="button" class="sgb-del" data-a="del" data-id="${id}">내리기</button>`   // 내 것 = 받기 (별 없음) + 내리기
                : !it.got ? get
                : it.star ? get + '<span class="sgb-done sgb-st">⭐ 별 줬어요</span>'
                : get + `<button type="button" class="sgb-star" data-a="star" data-id="${id}">⭐ 별 주기</button>`;
            return `<div class="sgb-card" data-id="${sgbEsc(it.id)}"><div class="sgb-th"><img src="${sgbEsc(it.th)}" alt="" loading="lazy" draggable="false"></div>
                <b class="sgb-nm">${sgbEsc(it.nm)}</b><small>${it.mine ? '📤 내 스티커 · ' : it.by ? 'by ' + sgbEsc(it.by) + ' · ' : ''}${+it.n || 1}개 · ${hp ? '💗 ' + hp : '무료'}</small>
                <div class="sgb-act">${act}</div>${it.mine ? '' : `<button type="button" class="sgb-rep" data-a="rep" data-id="${sgbEsc(it.id)}" title="신고">🚩</button>`}</div>`;
        }
        function sgbPaint() {
            if (!SGB.items.length) { sgbSay('아직 공유된 스티커가 없어요.<br>📤 내 공유에서 내가 만든 스티커를 처음으로 올려 보세요!'); return; }
            sgbq('sgbBody').innerHTML = `<div class="sgb-grid">${SGB.items.map(sgbCard).join('')}</div>${SGB.next ? '<button type="button" class="btn sgb-more" data-a="more">더 보기</button>' : ''}
                <p class="sgb-tip">📥 받으면 ✨ 스티커 서랍에 들어가요${sgbGoogle() ? ' · 마음에 들면 ⭐ 별을 주세요 (올린 사람만 별 수를 봐요)' : ' · 받기 · ⭐ 별은 구글로 로그인했을 때 할 수 있어요'}</p>`;
        }
        const sgbIt = id => SGB.items.find(x => x.id === id);
        async function sgbGet(id, b) {
            if (!sgbGoogle()) { showMsg('🔐 구글로 로그인했을 때 받을 수 있어요.'); return; }
            /* 💗 하트 스티커 (도련 12-23) : 먼저 모자란지만 보고 (계산기) → 서랍에 다 넣은 뒤에 하트를 빼요 → 서버에 알려 올린 사람 앞으로 · 내 것 · 안 빼요 · 🛍 같은 것도 살 때마다 새 1개 + 하트 (도련 12-30) */
            const it0 = sgbIt(id), hp = it0 && !it0.mine ? Math.max(0, Math.min(10, +it0.hp || 0)) : 0, hnm = '🌈 ' + String((it0 && it0.nm) || '스티커').slice(0, 20);
            if (hp && window.heartAsk && !await heartAsk(hp, 'share:' + hnm)) return;
            b.disabled = true; b.textContent = '⏳ 받는 중…';
            const g = gaugeWait('📥 스티커를 받고 있어요');                   // ⏳ 가운데 게이지 (js/util.js · 도련 11-30)
            let pack = null; try { pack = await sgbApi('get', { id }, true); } catch (e) { g.close(); b.disabled = false; b.textContent = '📥 받기' + (hp ? ' · 💗 ' + hp : ''); showMsg(sgbErr(e)); if (e.code === 'gone') { SGB.items = SGB.items.filter(x => x.id !== id); sgbPaint(); } return; }
            g.close(); const n = await ishReceive(pack, true, !!it0 && !it0.mine);   // 넣는 동안은 ishReceive 의 게이지
            if (hp && n > 0 && window.heartSpend) { const r = await heartSpend(hp, 'share:' + hnm); if (r && r.ok) { sgbPaidSet(sgbPaid().concat([{ id, buy: ishRid() }])); sgbPaidGo(); } }
            const it = sgbIt(id);
            if (it && n) it.got = 1;                                            // 받았거나 (n > 0) · 이미 받은 묶음 (-1)
            sgbPaint();
        }
        /* 💗 올린 사람 앞으로 하트 알리기 = 구매 번호(buy)마다 하나 · 못 보냈으면 (인터넷이 끊김) 기억해 뒀다가 다음에 다시 (서버는 같은 번호를 한 번만 쌓아요 · 도련 12-30) */
        const sgbPaid = () => { const v = typeof prefGet === 'function' ? prefGet('diary_share_paid', 'malang_share_paid') : null; return Array.isArray(v) ? v : []; };
        const sgbPaidSet = L => { if (typeof prefSet === 'function') prefSet('diary_share_paid', 'malang_share_paid', L.slice(-500)); };
        let sgbPaidOn = false;
        async function sgbPaidGo() {
            if (sgbPaidOn || !sgbGoogle()) return; sgbPaidOn = true;
            try { let p; while ((p = sgbPaid()[0])) { try { await sgbApi('paid', p, true); } catch (e) { if (e.code !== 'gone') throw e; } sgbPaidSet(sgbPaid().filter(x => x.buy !== p.buy)); } }   // gone = 내려간 스티커
            catch (e) { console.warn('🌈 💗 알리기 (다음에 다시)', e); } finally { sgbPaidOn = false; }
        }
        async function sgbStar(id, b) {
            b.disabled = true;
            try { await sgbApi('star', { id }, true); const it = sgbIt(id); if (it) it.star = 1; sgbPaint(); }
            catch (e) { b.disabled = false; showMsg(sgbErr(e)); }
        }
        async function sgbRep(id) {
            if (!sgbGoogle()) { showMsg(sgbErr({ code: 'login' })); return; }
            if (!await showAsk('🚩 이 스티커를 신고할까요?<br><small>나쁜 그림 · 남의 그림을 그대로 올린 것 같을 때 눌러 주세요.<br>신고가 모이면 숨겨져요.</small>', '🚩 신고', '취소')) return;
            try { await sgbApi('report', { id }, true); showMsg('🚩 신고했어요. 고마워요.'); } catch (e) { showMsg(sgbErr(e)); }
        }

        /* 📤 내 공유 */
        async function sgbMine() {
            if (!sgbGoogle()) { sgbSay('📤 스티커를 올리고 받은 ⭐ 별을 보려면<br>구글로 로그인해 주세요.'); return; }
            sgbSay('⏳ 불러오는 중…');
            try { SGB.mine = (await sgbApi('mine', {}, true)).items || []; } catch (e) { sgbSay(sgbErr(e)); return; }
            if (SGB.tab !== 'mine') return;
            const L = SGB.mine;
            sgbq('sgbBody').innerHTML = `<button type="button" class="sgb-up" data-a="up">＋ 내가 만든 스티커 올리기</button>
                ${L.length ? `<p class="sgb-tip">⭐ 별 = 받은 사람이 준 별이에요 (나만 봐요) · 💗 하트 = 받은 사람이 낸 하트가 내 지갑에 들어와요</p><div class="sgb-grid">${L.map(it => `<div class="sgb-card${it.hid ? ' hid' : ''}"><div class="sgb-th"><img src="${sgbEsc(it.th)}" alt="" loading="lazy" draggable="false"></div>
                    <b class="sgb-nm">${sgbEsc(it.nm)}</b><small>${+it.n || 1}개 · ${+it.hp ? '💗 ' + (+it.hp) : '무료'}${it.hid ? ' · 🙈 숨겨졌어요' : ''}</small><div class="sgb-act"><span class="sgb-stars">⭐ ${+it.stars || 0}</span><button type="button" class="sgb-del" data-a="del" data-id="${sgbEsc(it.id)}">내리기</button></div></div>`).join('')}</div>`
                    : '<div class="sgb-say">아직 올린 스티커가 없어요.</div>'}`;
        }
        /* 올리기 : ✂️ 내가 만든 스티커 고르기 → 이름 · 닉네임 → 공용 포장 → 서버 */
        async function sgbPick() {
            if (!sgbGoogle()) { showMsg(sgbErr({ code: 'login' })); return; }
            let L = [];
            try { L = (await ownList(true)).filter(e => e.from === 'mine'); } catch (e) { showMsg('⚠ 서랍을 읽지 못했어요.<br>' + (window.ownErrText ? ownErrText(e) : '')); return; }
            if (!L.length) { showMsg('✂️ 내가 만든 스티커가 아직 없어요.<br><small>📸 포토부스 · 💻 컴퓨터에서 스티커를 만들면 여기서 올릴 수 있어요.</small>'); return; }
            const pop = document.createElement('div'); pop.className = 'sgb-pick';
            pop.innerHTML = `<div class="sgb-pick-in"><b>📤 올릴 스티커를 골라요</b><small>내가 만든 스티커만 보여요 · 받은 사람에게 새 1개가 생기고 내 것은 그대로예요</small>
                <div class="sgb-grid">${L.map(e => `<button type="button" class="sgb-card sgb-pc" data-id="${sgbEsc(e.id)}"><div class="sgb-th"><img src="${sgbEsc(e.th || '')}" alt="" draggable="false"></div><b class="sgb-nm">${sgbEsc(e.nm || '스티커')}</b></button>`).join('')}</div>
                <button type="button" class="btn" data-no>닫기</button></div>`;
            sgbq('sgbWin').appendChild(pop);
            const id = await new Promise(ok => { pop.onclick = ev => { const c = ev.target.closest('.sgb-pc'); if (c) ok(c.dataset.id); else if (ev.target.closest('[data-no]') || ev.target === pop) ok(null); }; });
            pop.remove(); if (!id) return;
            const e = L.find(x => x.id === id), a = await shxAsk('🌈 스티커 공유하기', e.nm || '스티커', '', false, '모두가 보고 받을 수 있어요.<br>나쁜 그림 · 남의 그림을 그대로 따라 그린 것은 올리지 말아 주세요.<br><span class="sgb-warn">🚩 신고가 3번 모이면 숨겨지고, 지워질 수 있어요.</span>', 0);   // 🚩 올리기 전에 한 번 더 생각하게 (도련 11-29)
            if (!a) return;
            const r = await ishStickerItems([id]); if (!r.items.length) { showMsg('📤 내가 만든 스티커만 올릴 수 있어요.'); return; }
            say('⏳ 올리는 중…'); const g = gaugeWait('📤 스티커를 올리고 있어요');   // ⏳ 가운데 게이지 (js/util.js · 도련 11-30)
            try {
                const pack = await ishPack('sticker', r.items, a.by), th = await sgbThumb(r.items[0].th || e.th); g.set(40);
                await sgbApi('up', { nm: a.name, th, n: r.items.reduce((s, it) => s + it.imgs.length, 0), pack, hp: a.hp || 0 }, true); g.close();
                SGB.items = []; SGB.next = 0; showMsg('🌈 올렸어요!<br><small>🔍 둘러보기에서 모두가 볼 수 있어요.</small>'); if (SGB.tab === 'mine') sgbMine();
            } catch (er) { g.close(); console.warn('🌈 올리기', er); showMsg(sgbErr(er)); }
            function say(t) { const b = sgbq('sgbBody').querySelector('.sgb-up'); if (b) { b.disabled = true; b.textContent = t; } }
        }
        /* 썸네일 = 160px webp (서버 80KB 까지) */
        async function sgbThumb(src) {
            const im = new Image(); im.src = src; await im.decode();
            const k = Math.min(1, 160 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(im.width * k)); c.height = Math.max(1, Math.round(im.height * k));
            c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
            const u = c.toDataURL('image/webp', .85); return /^data:image\/webp/.test(u) ? u : c.toDataURL('image/png');
        }
        async function sgbDel(id) {
            if (!await showAsk('📤 이 스티커를 공유에서 내릴까요?<br><small>이미 받은 사람의 스티커는 그대로예요 · 받은 ⭐ 별도 함께 없어져요.</small>', '내리기', '취소')) return;
            try { await sgbApi('del', { id }, true); SGB.items = SGB.items.filter(x => x.id !== id); if (SGB.tab === 'mine') sgbMine(); else sgbPaint(); } catch (e) { showMsg(sgbErr(e)); }
        }

        function sgbClick(ev) {
            const t = ev.target.closest('[data-tab]'); if (t) { sgbTab(t.dataset.tab); return; }
            const b = ev.target.closest('[data-a]'); if (!b) return;
            const a = b.dataset.a, id = b.dataset.id;
            if (a === 'x') sgbClose(); else if (a === 'back') sgbClose(true);
            else if (a === 'more' || a === 'retry') sgbMore();
            else if (a === 'get') sgbGet(id, b); else if (a === 'star') sgbStar(id, b); else if (a === 'rep') sgbRep(id);
            else if (a === 'up') sgbPick(); else if (a === 'del') sgbDel(id);
        }
        /* 💗 올린 스티커로 받은 하트 가져오기 (도련 12-23) : 구글 로그인이 되면 한 번 · 🌈 창을 열 때마다 · 서버는 가져가면 0 */
        let sgbEarnOn = false;
        async function sgbEarn() {
            sgbPaidGo();
            if (sgbEarnOn || !sgbGoogle() || !window.heartAdd) return; sgbEarnOn = true;
            try { const r = await sgbApi('earn', {}, true), n = Math.max(0, Math.floor(+(r && r.n) || 0)); if (n) heartAdd(n, true, '🌈 스티커 공유 하트'); } catch (e) { console.warn('🌈 💗 받은 하트', e); } finally { sgbEarnOn = false; }
        }
        { const t0 = setInterval(() => { if (!sgbGoogle()) return; clearInterval(t0); setTimeout(sgbEarn, 4000); }, 3000); }
        window.openStickerShare = openStickerShare; window.closeStickerShare = () => sgbClose();

/* 이 파일을 끝까지 문제없이 읽었다는 표시 */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['stickershare'] = true;
