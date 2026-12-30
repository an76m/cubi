/* 말랑달콤 다이어리 - js/stickershare.js
   🌈 스티커 공유 (장소 → 🌈 스티커 공유 · 도련 11-29) : 내가 만든 스티커를 올리고 · 다른 사람이 올린 스티커를 썸네일로 보고 받아요
   - 서버 = Cloudflare (도구/말랑달콤서버 share.js · Workers + Durable Objects · 카드 등록 없이) · 주소 SGB_URL
   - 묶음 = 📤 공유 파일과 같은 공용 포장 (js/itemshare.js ishStickerItems · ishPack · ishReceive) → 받을 때마다 그 사람의 새 1개 (몇 번이고 · 그때마다 💗 하트 · 기본상품점과 같게 · 도련 12-30)
   - 🛍 쇼핑몰 모양 (시안 140 · 도련 12-30) : 🔍 둘러보기 = 썸네일 · 제목 · 하트만 (누구나 · 최신부터 30개씩) → 누르면 상세페이지 (sgbView · 서버 /one · 낱장 미리보기 = 올릴 때 만든 작은 그림 sgbPv) · 📥 받기 = 구글 로그인만 (도련 11-29) · 🙅 내가 올린 것은 못 받아요 = [내리기] 만 (다 쓰면 📐 내 도안 → 🖨 뽑기 · 도련 12-30)
   - ⭐ 별 주기 (도련 11-29 '기분 안 나쁘게 반응') = 구글 로그인 + 받은 사람만 · 한 번 · 내 것엔 없어요 · 별 수는 📤 내 공유에서 올린 사람만 봐요 · 받기 · 별 · 신고 · 내리기 = 상세페이지에
   - 📤 내 공유 = 올리기 (✂️ 내가 만든 스티커만 · 한 장씩 · 이름 · 닉네임 = js/sharebox.js shxAsk) · 내 것 목록 + ⭐ 받은 별 · 내리기 (내 상세페이지에도 [내리기])
   - 📋 요청게시판 (도련 12-30 · 시안 146 나 쪽지판 · 2311 '시키는 느낌 말고 부탁하는 쪽으로') = 작가님께 부탁하는 스티커 글 (누구나 구경 · 쓰기 · 누르기 = 구글 로그인) : 글씨만 · 1 ~ 4주 · 한 사람 3개 · 🙋 나도 갖고 싶어요 · 🎨 만들어 볼게요 (수만) → 🎨 누른 작가에게 [스티커 올리기] → 올리면 글에 🎁 나왔어요 (스티커는 둘러보기에도 그대로) · 내 글 = 삭제
       요청 아끼기 = 탭을 누를 때 한 번 (내용까지 다 와서 글마다 안 물어요) · 🙋 🎨 는 잠깐 모았다가 마지막 모습만 보내요 · 빨간 점 = 둘러보기 답의 bd (본 때는 이 기기에만)
   - 🚩 신고 (3번이면 서버가 숨겨요 · 관리 = 서버 주소/admin)
   - 🧪 시험 = localhost 에서 window.SGB_URL_TEST · SGB_TOK_TEST (tests/t_stkshare.py · 서버는 wrangler dev) */

        const SGB_URL = MALANG_SERVER + '/share';   // 말랑달콤 서버 /share (도련 12-09 '서버 하나로' · 예전 malang-share)
        const sgbLocal = () => typeof FT_LOCAL !== 'undefined' && FT_LOCAL;
        const sgbUrl = () => (sgbLocal() && window.SGB_URL_TEST) || SGB_URL;
        const sgbGoogle = () => (sgbLocal() && !!window.SGB_TOK_TEST) || (typeof drive !== 'undefined' && drive.ready && !drive.guest && !drive.local);
        const sgbq = id => document.getElementById(id);
        const sgbEsc = htmlEsc;   // 🧰 js/util.js
        const SGB = { tab: 'all', items: [], next: 0, busy: false, mine: null, view: '', pic: -1, top: 0, one: {}, asks: null, anext: 0, bd: 0 };   // view = 보는 상세페이지 · pic = 크게 보는 낱장 (-1 = 전체) · top = 목록 자리 · one = 받아 둔 상세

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
            /* ⚠ content-type 을 적지 않아요 = 적으면 브라우저가 '물어봐도 되나요 (OPTIONS)' 를 먼저 보내서 요청이 2번이 돼요 (도련 12-30) */
            const go = t => srvFetch(sgbUrl().replace(/\/$/, '') + '/' + op, { method: 'POST', body: JSON.stringify(Object.assign({}, body, t ? { tok: t } : {})) });
            let r; try { r = await go(tok); } catch (e) { throw Object.assign(new Error(srvErrText(e)), { code: 'srv', msg: srvErrText(e) }); }   // ☁ 다시 시도해도 안 됨
            if (r.status === 401 && tok && !(sgbLocal() && window.SGB_TOK_TEST)) { try { tok = await sgbTok(true); r = await go(tok); } catch (e) {} }
            const j = await r.json().catch(() => null);
            if (!r.ok) throw Object.assign(new Error((j && j.e) || 'http ' + r.status), { code: (j && j.e) || 'http' });
            return j;
        }
        const sgbErr = e => ({ login: '🔐 구글로 로그인했을 때 할 수 있어요.', day: '📤 오늘은 20개까지 올릴 수 있어요. 내일 또 올려 주세요.', big: '⚠ 스티커가 너무 커서 올릴 수 없어요.', gone: '이 스티커는 내려갔어요.', mine: '📤 내가 올린 스티커예요.', notgot: '⭐ 받은 스티커에만 별을 줄 수 있어요.', srv: e && e.msg, three: '📋 요청은 3개까지 올려 둘 수 있어요.<br>지난 요청을 삭제하면 또 쓸 수 있어요.', nopost: '📋 이 요청은 없어졌어요.', mypost: '📋 내가 쓴 요청이에요.', blocked: '🚫 지금은 쓸 수 없어요.' })[e && e.code] || '⚠ 스티커 공유 서버에 닿지 못했어요.<br><small>인터넷 연결을 확인하고 다시 해 주세요.</small>';

        /* ---------- 창 (전체 화면) ---------- */
        function sgbBuild() {
            if (sgbq('sgbWin')) return;
            const w = document.createElement('div'); w.id = 'sgbWin'; w.className = 'sgb-win'; w.hidden = true;
            w.innerHTML = `<div class="sgb-top"><button type="button" class="sgb-back" data-a="back"></button><b>스티커 공유</b><div class="sgb-tabs" role="tablist"><button type="button" data-tab="all" role="tab">둘러보기</button><button type="button" data-tab="ask" role="tab">요청게시판</button><button type="button" data-tab="mine" role="tab">내 공유</button></div><button type="button" class="sgb-x" data-a="x" aria-label="닫기">✕</button></div>
                <div class="sgb-body" id="sgbBody"></div>`;
            document.body.appendChild(w);
            w.addEventListener('click', sgbClick);
        }
        function openStickerShare() {
            sgbBuild(); sgbq('sgbWin').hidden = false; document.body.classList.add('sgb-on');
            SGB.items = []; SGB.next = 0; SGB.mine = null; SGB.one = {}; SGB.asks = null; SGB.made = null; SGB.bd = 0; sgbTab('all'); sgbPaidGo();
        }
        function sgbClose(back) { const w = sgbq('sgbWin'); if (w) w.hidden = true; document.body.classList.remove('sgb-on'); if (back && window.deskMoveOpen) deskMoveOpen(); }
        function sgbTab(t) {
            SGB.tab = t; SGB.sub = 'up'; SGB.made = null; sgbShow(''); sgbq('sgbWin').querySelectorAll('[data-tab]').forEach(b => { b.classList.toggle('on', b.dataset.tab === t); b.setAttribute('aria-selected', b.dataset.tab === t); });
            if (t === 'all') { if (SGB.items.length) sgbPaint(); else sgbMore(); } else if (t === 'ask') sgbAsks(); else sgbMine();
        }
        function sgbShow(id) { SGB.view = id; SGB.pic = -1; sgbq('sgbWin').classList.toggle('det', !!id); sgbq('sgbWin').querySelector('.sgb-back').textContent = '‹ ' + (id || SGB.made ? (SGB.tab === 'ask' ? '요청게시판' : '둘러보기') : TXT.out); }
        const sgbSay = h => { sgbq('sgbBody').innerHTML = `<div class="sgb-say">${h}</div>`; };

        /* 🔍 둘러보기 */
        async function sgbMore() {
            if (SGB.busy) return; SGB.busy = true;
            if (!SGB.items.length) sgbSay('⏳ 불러오는 중…');
            try { const r = await sgbApi('list', SGB.next ? { before: SGB.next } : { earn: 1 }); if (r.earn) sgbEarnIn(r.earn); if (r.bd) { SGB.bd = r.bd; sgbDot(); } SGB.items = SGB.items.concat(r.items || []); SGB.next = r.next || 0; }
            catch (e) { console.warn('🌈 목록', e); if (!SGB.items.length) { SGB.busy = false; sgbSay(sgbErr(e) + '<br><button type="button" class="btn" data-a="retry">다시</button>'); return; } }
            SGB.busy = false; if (SGB.tab === 'all' && !SGB.view) sgbPaint();
        }
        const SGB_H = '<svg class="sgb-h" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C3 15 1 10 2 6.500 3 3 8 2 12 7c4-5 9-4 10-.5 1 3.500-1 8.500-10 14.500z"/></svg>';
        const SGB_BG = ['#fdeef3', '#fff3dc', '#e9e6fb', '#e8f5ea', '#faecdd', '#ffe6ee', '#fdf1d8', '#eaf2fc', '#f3ecfb'];   // 썸네일 바탕 = 번호로 늘 같은 색
        const sgbBg = id => SGB_BG[[...String(id)].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7) % SGB_BG.length];
        const sgbImg = u => imgOk(u) ? `<img src="${sgbEsc(u)}" alt="" loading="lazy" draggable="false">` : '';
        const sgbPrice = it => { const n = +it.hp || 0; return `<span class="sgb-pr">${n ? SGB_H + n : '무료'}</span>`; };
        const sgbCard = it => `<button type="button" class="sgb-it" data-a="view" data-id="${sgbEsc(it.id)}"><span class="sgb-pic" style="background:${sgbBg(it.id)}">${sgbImg(it.th)}</span><b>${sgbEsc(it.nm)}</b>${sgbPrice(it)}</button>`;
        function sgbPaint() {
            if (SGB.view) { sgbDraw(); return; }
            if (SGB.tab === 'ask') { sgbAskDraw(); return; }
            if (!SGB.items.length) { sgbSay('아직 공유된 스티커가 없어요.<br>내 공유에서 내가 만든 스티커를 처음으로 올려 보세요!'); return; }
            sgbq('sgbBody').innerHTML = `<div class="sgb-in"><div class="sgb-shop">${SGB.items.map(sgbCard).join('')}</div>${SGB.next ? '<button type="button" class="btn sgb-more" data-a="more">더 보기</button>' : ''}</div>`;
        }
        /* 🛍 상세페이지 (시안 140) : 아는 것부터 바로 그리고 → 서버 /one 이 오면 낱장 · 다른 스티커까지 */
        const sgbIt = id => (SGB.one[id] && SGB.one[id].it) || SGB.items.concat(SGB.made || []).find(x => x.id === id) || Object.values(SGB.one).flatMap(o => o.more || []).find(x => x.id === id);
        const sgbMark = (id, o) => { [SGB.one[id] && SGB.one[id].it, ...SGB.items, ...(SGB.made || []), ...Object.values(SGB.one).flatMap(v => v.more || [])].forEach(x => { if (x && x.id === id) Object.assign(x, o); }); };
        const sgbGone = id => { SGB.items = SGB.items.filter(x => x.id !== id); delete SGB.one[id]; Object.values(SGB.one).forEach(o => { o.more = (o.more || []).filter(x => x.id !== id); }); if (SGB.made) SGB.made = SGB.made.filter(x => x.id !== id); (SGB.asks || []).forEach(p => { p.g = p.g.filter(x => x !== id); }); if (SGB.view === id) sgbShow(''); };
        async function sgbView(id) {
            const body = sgbq('sgbBody'); if (!SGB.view) SGB.top = body.scrollTop;
            sgbShow(id); if (sgbIt(id)) sgbDraw(); else sgbSay('⏳ 불러오는 중…'); body.scrollTop = 0;   // 📋 게시판의 🎁 = 아직 모르는 스티커
            if (SGB.one[id]) return;
            try { const r = await sgbApi('one', { id }); if (r.e) throw Object.assign(new Error(r.e), { code: r.e }); SGB.one[id] = r; }
            catch (e) { console.warn('🌈 상세', e); if (e.code === 'gone') { const on = SGB.view === id; sgbGone(id); if (on) { sgbPaint(); showMsg(sgbErr(e)); } } if (SGB.view === id && !sgbIt(id)) { sgbBack(); showMsg(sgbErr(e)); } return; }   // 못 받아도 아는 것 (썸네일 · 제목 · 받기) 은 그대로
            if (SGB.view === id) sgbDraw();
        }
        function sgbBack() { sgbShow(''); sgbPaint(); sgbq('sgbBody').scrollTop = SGB.top; }
        const SGB_PG = [[13, 58, 15, -8], [31, 33, 11, 8], [36, 74, 12, -4], [66, 40, 17, 6], [84, 68, 13, -7], [60, 80, 10, 4]];   // 📔 붙이면 이런 느낌 = 자리 · 크기 · 기울기
        function sgbDraw() {
            const it = sgbIt(SGB.view); if (!it) { sgbBack(); return; }
            const o = SGB.one[it.id] || {}, pv = o.pv || {}, S = Array.isArray(pv.s) ? (pv.s.length ? pv.s : [it.th]).filter(imgOk) : [], id = sgbEsc(it.id), hp = +it.hp || 0, bg = `style="background:${sgbBg(it.id)}"`, d = new Date(+it.at || Date.now()), n = +it.n || 1;
            const kind = (pv.k && window.BK_KINDS && BK_KINDS[pv.k]) || '', many = S.length > 1, big = SGB.pic >= 0 && S[SGB.pic] ? sgbImg(S[SGB.pic]) : many ? sgbSheet(S) : sgbImg(it.th);
            const act = it.mine ? `<p class="sgb-own">내가 올린 스티커예요</p><button type="button" class="sgb-off" data-a="del" data-id="${id}">공유에서 내리기</button>`   // 🙅 내 것 = 내리기만 (도련 12-30)
                : !sgbGoogle() ? '<p class="sgb-own">🔐 구글로 로그인하면 받을 수 있어요</p>'
                : `<button type="button" class="sgb-buy" data-a="get" data-id="${id}">${hp ? SGB_H + hp + ' 하트로 받기' : '무료로 받기'}</button>`
                    + (it.star ? '<p class="sgb-own">⭐ 작가에게 별을 보냈어요</p>' : it.got ? `<button type="button" class="sgb-star" data-a="star" data-id="${id}">⭐ 작가에게 별 주기</button>` : '');
            sgbq('sgbBody').innerHTML = `<div class="sgb-in"><div class="sgb-det"><div><span class="sgb-pic sgb-big" ${bg}>${big}</span>${many ? `<div class="sgb-strip"><button type="button" data-a="pic" data-p="-1" class="${SGB.pic < 0 ? 'on' : ''}" ${bg} aria-label="전체 보기">${sgbImg(it.th)}</button>${S.map((u, i) => `<button type="button" data-a="pic" data-p="${i}" class="${SGB.pic === i ? 'on' : ''}" ${bg} aria-label="${i + 1}번 스티커">${sgbImg(u)}</button>`).join('')}</div>` : ''}</div>
                <div class="sgb-inf"><h2>${sgbEsc(it.nm)}</h2>${sgbPrice(it)}
                    <dl><div><dt>들어 있는 것</dt><dd>${n}개</dd></div>${kind ? `<div><dt>종류</dt><dd>${sgbEsc(kind)}</dd></div>` : ''}<div><dt>올린 날</dt><dd>${d.getFullYear()}. ${d.getMonth() + 1}. ${d.getDate()}</dd></div><div><dt>작가</dt><dd>${sgbEsc(it.by || '닉네임 없음')}</dd></div></dl>
                    ${act}${it.mine ? '' : `<button type="button" class="sgb-rep" data-a="rep" data-id="${id}">이 스티커 신고하기</button>`}</div></div>
                ${many ? `<section><h3>들어 있는 스티커</h3><div class="sgb-all">${S.map(u => `<span ${bg}>${sgbImg(u)}</span>`).join('')}</div></section>` : ''}
                ${S.length ? `<section><h3>다이어리에 붙이면 이런 느낌</h3><div class="sgb-page"><p>오늘의 기록</p>${S.slice(0, 6).map((u, i) => { const q = SGB_PG[S.length === 1 ? 3 : i]; return `<span style="left:${q[0] - q[2] / 2}%;top:${q[1] - q[2] * 1.05}%;width:${q[2]}%;rotate:${q[3]}deg">${sgbImg(u)}</span>`; }).join('')}</div></section>` : ''}
                ${it.mine ? '' : `<section><h3>받기 전에 알아 두세요</h3><ul><li>받은 스티커는 스티커 서랍에 들어가고, 쓰면 없어져요.</li><li>몇 번이고 받을 수 있어요. 받을 때마다 새 스티커가 생기${hp ? '고 하트가 들어요' : '어요'}.</li>${hp ? '<li>낸 하트는 작가에게 가고, 돌려받을 수 없어요.</li>' : ''}</ul></section>`}
                ${o.more && o.more.length ? `<section><h3>${o.same ? (it.by ? sgbEsc(it.by) + '님의 다른 스티커' : '이 사람의 다른 스티커') : '이런 스티커도 있어요'}</h3><div class="sgb-shop">${o.more.map(sgbCard).join('')}</div></section>` : ''}</div>`;
        }
        async function sgbGet(id, b) {
            if (!sgbGoogle()) { showMsg('🔐 구글로 로그인했을 때 받을 수 있어요.'); return; }
            /* 💗 하트 스티커 (도련 12-23) : 먼저 모자란지만 보고 (계산기) → 서랍에 다 넣은 뒤에 하트를 빼요 → 서버에 알려 올린 사람 앞으로 · 🛍 같은 것도 살 때마다 새 1개 + 하트 (도련 12-30) */
            const it0 = sgbIt(id); if (it0 && it0.mine) return;                  // 🙅 내가 올린 것 (서버도 막아요)
            const hp = it0 ? Math.max(0, Math.min(10, +it0.hp || 0)) : 0, hnm = '🌈 ' + String((it0 && it0.nm) || '스티커').slice(0, 20);
            if (hp && window.heartAsk && !await heartAsk(hp, hnm)) return;
            b.disabled = true; b.textContent = '⏳ 받는 중…';
            const g = gaugeWait('📥 스티커를 받고 있어요');                   // ⏳ 가운데 게이지 (js/util.js · 도련 11-30)
            let pack = null; try { pack = await sgbApi('get', { id }, true); } catch (e) { g.close(); if (e.code === 'gone') sgbGone(id); if (SGB.tab !== 'mine') sgbPaint(); showMsg(sgbErr(e)); return; }
            g.close(); const n = await ishReceive(pack, true);   // 넣는 동안은 ishReceive 의 게이지
            if (hp && n > 0 && window.heartSpend) { const r = await heartSpend(hp, 'share:' + hnm); if (r && r.ok) { sgbPaidSet(sgbPaid().concat([{ id, buy: ishRid() }])); sgbPaidGo(); } }
            if (n > 0) sgbMark(id, { got: 1 });
            if (SGB.tab !== 'mine') sgbPaint();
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
            try { await sgbApi('star', { id }, true); sgbMark(id, { star: 1 }); if (SGB.tab !== 'mine') sgbPaint(); }
            catch (e) { b.disabled = false; showMsg(sgbErr(e)); }
        }
        /* 📋 게시판 = 쪽지판 (시안 146 나) */
        const BD_LS = 'malang_share_bd', BD_C = [['#fde6ec', '#fbccd9'], ['#fff2cd', '#ffe194'], ['#e3f4ec', '#bfe5d3'], ['#ece6fa', '#d5c8f3'], ['#e2f0fa', '#bedcf1'], ['#ffeadb', '#ffd2b3']];
        const sgbDot = () => { const b = sgbq('sgbWin') && sgbq('sgbWin').querySelector('[data-tab="ask"]'); if (b) b.classList.toggle('dot', SGB.bd > (+lsGet(BD_LS, 0) || 0)); };   // 🔴 내 글 · 내가 🙋 한 글에 새로 나왔어요
        const sgbPost = id => (SGB.asks || []).find(p => p.id === id);
        async function sgbAsks(more) {
            if (SGB.bd) { lsSet(BD_LS, SGB.bd); sgbDot(); }
            if (SGB.asks && !more) { sgbAskDraw(); return; }
            if (SGB.abusy) return; SGB.abusy = true; if (!more) sgbSay('⏳ 불러오는 중…');
            try { const r = await sgbApi('asks', more ? { before: SGB.anext } : {}); SGB.asks = (more && SGB.asks || []).concat(r.items || []); SGB.anext = r.next || 0; }
            catch (e) { SGB.abusy = false; console.warn('🌈 게시판', e); if (more) showMsg(sgbErr(e)); else if (SGB.tab === 'ask') sgbSay(sgbErr(e) + '<br><button type="button" class="btn" data-a="bretry">다시</button>'); return; }
            SGB.abusy = false; if (SGB.tab === 'ask' && !SGB.view && !SGB.made) sgbAskDraw();
        }
        const sgbNote = p => { const c = BD_C[[...p.id].reduce((n, x) => (n * 31 + x.charCodeAt(0)) >>> 0, 7) % 997 % BD_C.length], id = sgbEsc(p.id), g = p.g.length, say = (k, t, n, on) => `<button type="button" class="sgb-r${k === 'm' ? ' mk' : ''}" data-a="say" data-k="${k}" data-id="${id}" aria-pressed="${!!on}"${p.mine ? ' disabled' : ''}>${t}<b>${+n || 0}</b></button>`;
            return `<article class="sgb-w" style="--a:${c[0]};--b:${c[1]}"><b class="sgb-wt">${sgbEsc(p.nm)}</b><button type="button" class="sgb-wx" data-a="${p.mine ? 'bdel' : 'brep'}" data-id="${id}">${p.mine ? '삭제' : '신고'}</button><p>${sgbEsc(p.d)}</p><small>${p.hid ? '🙈 신고가 모여 숨겨졌어요<br>' : ''}${p.mine ? '내가 쓴 요청' : sgbEsc(p.by || '닉네임 없음')}<br>끝나는 날 ${dayTime(p.till)}</small>
                <div class="sgb-acts">${say('w', '🙋 나도 갖고 싶어요', p.w, p.iw)}${say('m', '🎨 만들어 볼게요', p.m, p.im)}${g ? `<button type="button" class="sgb-r out" data-a="made" data-id="${id}" aria-label="나온 스티커 ${g}개 보러 가기">🎁 나왔어요<b>${g}</b></button>` : ''}${p.im && !p.mine ? `<button type="button" class="sgb-r mkup" data-a="upfor" data-id="${id}">스티커 올리기</button>` : ''}</div></article>`; };
        const sgbCols = () => Math.max(1, Math.min(3, Math.floor((Math.min(1192, sgbq('sgbBody').clientWidth - 32) + 20) / 340)));   // 쪽지 줄 수 = 너비 따라 1 ~ 3 · 새 글부터 왼쪽 → 오른쪽
        function sgbAskDraw() {
            const body = sgbq('sgbBody'), y = body.scrollTop, L = SGB.asks || [], n = SGB.cols = sgbCols();
            if (SGB.made) { body.innerHTML = `<div class="sgb-in"><div class="sgb-mhd"><h2>이 요청을 보고 나온 스티커</h2></div><div class="sgb-shop">${SGB.made.map(sgbCard).join('')}</div></div>`; return; }
            body.innerHTML = `<div class="sgb-in"><div class="sgb-mhd"><p class="sgb-bp">작가님께 갖고 싶은 스티커를 부탁해 보세요. 마음이 닿은 작가님이 만들어 주실 수 있어요.</p><button type="button" class="sgb-up" data-a="bnew">요청하기</button></div>${L.length ? `<div class="sgb-bd">${Array.from({ length: n }, (_, c) => `<div>${L.filter((_, i) => i % n === c).map(sgbNote).join('')}</div>`).join('')}</div>${SGB.anext ? '<button type="button" class="btn sgb-more" data-a="bmore">더 보기</button>' : ''}` : '<div class="sgb-say">아직 요청이 없어요.<br>작가님께 처음으로 부탁해 보세요!</div>'}</div>`; body.scrollTop = y;
        }
        window.addEventListener('resize', () => { const w = sgbq('sgbWin'); if (w && !w.hidden && SGB.tab === 'ask' && !SGB.view && !SGB.made && SGB.asks && sgbCols() !== SGB.cols) sgbAskDraw(); });
        const sgbNeed = () => { if (sgbGoogle()) return true; showMsg(sgbErr({ code: 'login' })); return false; };
        async function sgbNew() {
            if (!sgbNeed()) return;
            const cnt = (i, n) => `<span class="shx-cnt" id="${i}">0 / ${n}</span>`;
            const N = noteOpen({ cls: 'shx-pop', cardCls: 'shx-card', w: 580, msg: '💌 작가님께 스티커를 요청해 보세요<br>이런 스티커가 있었으면 좋겠다 싶을 때 부탁하는 곳이에요. 마음이 닿은 작가님이 만들어 주실 수 있어요.', body: `<div class="sgb-ask"><b>함께 지켜 주세요</b><ul><li>작가님이 시간을 내어 만들어 주시는 거예요. 고운 말로 부탁해 주세요.</li><li>꼭 만들어지는 것은 아니에요. 재촉하지 말고 기다려 주세요.</li><li>캐릭터, 로고, 남의 그림을 따라 그려 달라는 요청은 하지 말아 주세요.</li><li>이름, 전화번호 같은 개인정보는 적지 말아 주세요.</li><li>신고가 모이면 요청이 숨겨져요.</li></ul></div><label><span>제목 ${cnt('sgbC1', 30)}</span><input type="text" id="sgbNm" maxlength="30" enterkeyhint="next"></label><label><span>설명 ${cnt('sgbC2', 200)}</span><textarea id="sgbD" maxlength="200"></textarea></label>${shxWkHtml('보이는 기간', 4)}`,
                btns: [{ t: '취소' }, { t: '요청 올리기', main: 1, ok: () => { const a = sgbq('sgbNm'), b = sgbq('sgbD'), nm = a.value.trim(), d = b.value.trim(); if (!nm || !d) { (nm ? b : a).focus(); return undefined; } return { nm, d, wk: shxWkGet(N.el) }; } }] });
            shxWkOn(N.el); [['sgbNm', 'sgbC1', 30], ['sgbD', 'sgbC2', 200]].forEach(([i, c, n]) => { sgbq(i).oninput = e => { sgbq(c).textContent = e.target.value.length + ' / ' + n; }; });
            const v = await N.done; if (!v) return;
            const g = gaugeWait('📋 요청을 올리고 있어요');
            try { const r = await sgbApi('ask', v, true); g.close(); SGB.asks = [r.it].concat(SGB.asks || []); if (SGB.tab === 'ask' && !SGB.view && !SGB.made) { sgbAskDraw(); sgbq('sgbBody').scrollTop = 0; } }
            catch (e) { g.close(); showMsg(sgbErr(e)); }
        }
        /* 🙋 🎨 = 화면은 바로 · 서버에는 0.7초 모았다가 마지막 모습만 (눌렀다 취소하면 요청 0번) */
        const SAY = new Map();
        function sgbSayGo(id, k) {
            if (!sgbNeed()) return; const p = sgbPost(id); if (!p || p.mine) return;
            const f = 'i' + k, key = id + k, s = SAY.get(key) || { was: !!p[f] }; p[f] = p[f] ? 0 : 1; p[k] = Math.max(0, (+p[k] || 0) + (p[f] ? 1 : -1)); sgbAskDraw();
            const nb = sgbq('sgbBody').querySelector(`[data-a="say"][data-k="${k}"][data-id="${id}"]`); if (nb) nb.focus({ preventScroll: true });
            clearTimeout(s.t); SAY.set(key, s);
            s.t = setTimeout(async () => {
                SAY.delete(key); const on = !!p[f]; if (on === s.was) return;
                try { const r = await sgbApi('say', { id, k, on: on ? 1 : 0 }, true); if (r.e) throw Object.assign(new Error(r.e), { code: r.e }); if (!SAY.has(id + 'w') && !SAY.has(id + 'm')) { p.w = r.w; p.m = r.m; } }
                catch (e) { if (e.code === 'nopost') SGB.asks = SGB.asks.filter(x => x.id !== id); else { p[f] = s.was ? 1 : 0; p[k] = Math.max(0, p[k] + (s.was ? 1 : -1)); } showMsg(sgbErr(e)); }
                if (SGB.tab === 'ask' && !SGB.view && !SGB.made) sgbAskDraw();
            }, 700);
        }
        async function sgbMade(id) {                                         // 🎁 하나면 바로 상세페이지 · 여러 개면 고르기
            const p = sgbPost(id); if (!p || !p.g.length) return; if (p.g.length === 1) { sgbView(p.g[0]); return; }
            try { const r = await sgbApi('made', { id }); SGB.atop = sgbq('sgbBody').scrollTop; SGB.made = r.items || []; sgbShow(''); sgbAskDraw(); sgbq('sgbBody').scrollTop = 0; } catch (e) { showMsg(sgbErr(e)); }
        }
        async function sgbAskDel(id) {
            if (!await showAsk('🗑 이 요청을 삭제할까요?<br>요청과 누른 표시가 서버에서 영구 삭제돼요. 되살릴 수 없어요.', '삭제', '취소')) return;
            try { await sgbApi('del', { id }, true); SGB.asks = SGB.asks.filter(p => p.id !== id); if (SGB.tab === 'ask') sgbPaint(); } catch (e) { showMsg(sgbErr(e)); }
        }
        async function sgbRep(id, post) {
            if (!sgbGoogle()) { showMsg(sgbErr({ code: 'login' })); return; }
            if (!await showAsk(post ? '🚩 이 요청을 신고할까요?<br><small>나쁜 말 · 다른 사람을 괴롭히는 글일 때 눌러 주세요.<br>신고가 모이면 숨겨져요.</small>' : '🚩 이 스티커를 신고할까요?<br><small>나쁜 그림 · 남의 그림을 그대로 올린 것 같을 때 눌러 주세요.<br>신고가 모이면 숨겨져요.</small>', '🚩 신고', '취소')) return;
            try { await sgbApi('report', { id }, true); showMsg('🚩 신고했어요. 고마워요.'); } catch (e) { showMsg(sgbErr(e)); }
        }

        /* 📤 내 공유 = 관리 목록 (시안 143 나 · 도련 12-30) : 한 줄에 하나 · 끝나는 날 시각 (서버 till · 끝나면 서버가 모두 영구 삭제하고 글 기록만 남겨요) · 하트 · 받아 간 수 (서버 dl) · 별 · 내리기 */
        async function sgbMine() {
            if (!sgbGoogle()) { sgbSay('📤 스티커를 올리고 받은 ⭐ 별을 보려면<br>구글로 로그인해 주세요.'); return; }
            sgbSay('⏳ 불러오는 중…');
            let r; try { r = await sgbApi('mine', {}, true); } catch (e) { sgbSay(sgbErr(e)); return; }
            if (SGB.tab !== 'mine') return;
            SGB.mine = r.items || []; SGB.log = r.log || []; if (SGB.mine.length) sgbUpSet();
            sgbMineDraw();
        }
        /* 올린 스티커 ↔ 삭제 기록 = 따로 (도련 12-30 '삭제기록은 따로') · 이미 받은 것으로 바꿔 그려요 (서버에 다시 안 물어요) */
        function sgbMineDraw() {
            const L = SGB.mine || [], G = SGB.log || [], lg = SGB.sub === 'log', seg = (k, t, n) => `<button type="button" role="tab" data-a="sub" data-id="${k}" aria-selected="${lg === (k === 'log')}">${t} <b>${n}</b></button>`;
            const hd = `<div class="sgb-mhd"><div class="sgb-seg" role="tablist">${seg('up', '올린 스티커', L.length)}${seg('log', '삭제 기록', G.length)}</div>${lg ? (G.length ? '<button type="button" class="sgb-ld" data-a="logall">모두 지우기</button>' : '') : L.length ? '<button type="button" class="sgb-up" data-a="up">스티커 올리기</button>' : ''}</div>`;
            const top = L.length ? `
                <div class="sgb-list"><div class="sgb-row hdr"><span></span><span>스티커</span><span>하트</span><span>받아 간 수</span><span>별</span><span></span></div>${L.map(it => `<div class="sgb-row${it.hid ? ' hid' : ''}"><span class="sgb-pic" style="background:${sgbBg(it.id)}">${sgbImg(it.th)}</span><div class="sgb-rnm"><b>${sgbEsc(it.nm)}</b><small>${it.hid ? '🙈 신고가 모여 숨겨졌어요<br>' : ''}끝나는 날 ${dayTime(it.till)}</small></div>
                        <div class="sgb-rv">${sgbPrice(it)}<span>${+it.dl || 0}번</span><span class="sgb-stars">⭐ ${+it.stars || 0}</span></div><button type="button" class="sgb-del" data-a="del" data-id="${sgbEsc(it.id)}">내리기</button></div>`).join('')}</div>`
                : `<div class="sgb-em"><span class="sgb-empic">${SGB_EM}</span><b>스티커를 올려 보세요</b><p>내가 만든 스티커를 나누면<br>받아 간 사람이 낸 하트가 나에게 와요.</p><button type="button" class="sgb-up" data-a="up">스티커 올리기</button></div>`;
            /* 🧾 삭제 기록 (도련 12-30) = 글씨로만 (그림은 서버에서 영구 삭제) · 올린 사람만 보고 지워요 */
            const why = { end: '기간이 끝나 삭제', del: '내가 내려서 삭제', admin: '관리자가 삭제' }, kd = k => (window.BK_KINDS && BK_KINDS[k]) || '스티커';
            const log = G.length ? `<div class="sgb-log">${G.map(g => `<div class="sgb-lr"><div><b>${sgbEsc(g.nm)}</b><p>${sgbEsc(kd(g.k))} ${+g.n || 1}개 · ${+g.hp ? `하트 ${+g.hp}` : '무료'} · 받아 간 수 ${+g.dl || 0}번 · 별 ${+g.stars || 0}</p><p>${dayTime(g.at)} 올림<br>${dayTime(g.end)} ${why[g.why] || '삭제'}</p></div><button type="button" class="sgb-ld" data-a="logdel" data-id="${sgbEsc(g.id)}">지우기</button></div>`).join('')}</div>` : '<div class="sgb-say">삭제 기록이 없어요.<br>기간이 끝나거나 내린 스티커가 여기에 글로만 남아요.</div>';
            sgbq('sgbBody').innerHTML = `<div class="sgb-in">${hd}${lg ? log : top}</div>`;
        }
        async function sgbLogDel(id) {
            if (!await showAsk(id === 'all' ? '🧾 삭제 기록을 모두 지울까요?<br>지운 기록은 되살릴 수 없어요.' : '🧾 이 삭제 기록을 지울까요?<br>지운 기록은 되살릴 수 없어요.', '지우기', '취소')) return;
            try { await sgbApi('logdel', { id }, true); SGB.log = id === 'all' ? [] : SGB.log.filter(g => g.id !== id); if (SGB.tab === 'mine') sgbMineDraw(); } catch (e) { showMsg(sgbErr(e)); }
        }
        const SGB_EM = '<svg viewBox="0 0 200 200" aria-hidden="true"><g opacity=".3"><g transform="translate(18 24) rotate(-7 50 50)"><ellipse cx="37" cy="24" rx="8" ry="20" fill="#fff" stroke="#8a5a66" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="63" cy="24" rx="8" ry="20" fill="#fff" stroke="#8a5a66" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="37" cy="25" rx="3.5" ry="13" fill="#ffc2d3"/><ellipse cx="63" cy="25" rx="3.5" ry="13" fill="#ffc2d3"/><ellipse cx="50" cy="62" rx="34" ry="29" fill="#fff" stroke="#8a5a66" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="41" cy="60" r="2.8" fill="#5b3d45"/><circle cx="59" cy="60" r="2.8" fill="#5b3d45"/><path d="M46 65q4 4 8 0" fill="none" stroke="#8a5a66" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="32" cy="69" rx="5" ry="3.4" fill="#ffb3c6"/><ellipse cx="68" cy="69" rx="5" ry="3.4" fill="#ffb3c6"/></g><g transform="translate(98 90) scale(.8)"><ellipse cx="50" cy="24" rx="12" ry="18" fill="#fff" stroke="#8a5a66" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" transform="rotate(0 50 50)"/><ellipse cx="50" cy="24" rx="12" ry="18" fill="#fff" stroke="#8a5a66" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" transform="rotate(45 50 50)"/><ellipse cx="50" cy="24" rx="12" ry="18" fill="#fff" stroke="#8a5a66" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" transform="rotate(90 50 50)"/><ellipse cx="50" cy="24" rx="12" ry="18" fill="#fff" stroke="#8a5a66" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" transform="rotate(135 50 50)"/><ellipse cx="50" cy="24" rx="12" ry="18" fill="#fff" stroke="#8a5a66" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" transform="rotate(180 50 50)"/><ellipse cx="50" cy="24" rx="12" ry="18" fill="#fff" stroke="#8a5a66" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" transform="rotate(225 50 50)"/><ellipse cx="50" cy="24" rx="12" ry="18" fill="#fff" stroke="#8a5a66" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" transform="rotate(270 50 50)"/><ellipse cx="50" cy="24" rx="12" ry="18" fill="#fff" stroke="#8a5a66" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" transform="rotate(315 50 50)"/><circle cx="50" cy="50" r="15" fill="#ffd45e" stroke="#8a5a66" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/></g></g></svg>';
        /* 올리기 : ✂️ 내가 만든 스티커 고르기 → 이름 · 닉네임 → 공용 포장 → 서버 */
        async function sgbPick(ask) {   // ask = 📋 이 글을 보고 만든 것 (글 번호)
            if (!sgbGoogle()) { showMsg(sgbErr({ code: 'login' })); return; }
            let L = [];
            try { L = (await ownList(true)).filter(e => e.from === 'mine'); } catch (e) { showMsg('⚠ 서랍을 읽지 못했어요.<br>' + (window.ownErrText ? ownErrText(e) : '')); return; }
            if (!L.length) { showMsg('✂️ 내가 만든 스티커가 아직 없어요.<br><small>📸 포토부스 · 💻 컴퓨터에서 스티커를 만들면 여기서 올릴 수 있어요.</small>'); return; }
            const N = noteOpen({ cls: 'sgb-pick', w: 640, out: 1, msg: '📤 올릴 스티커를 골라요<br>내가 만든 스티커만 보여요. 올려도 내 것은 그대로 있어요.', btns: [{ t: '닫기' }],
                body: `<div class="sgb-grid">${L.map(e => `<button type="button" class="sgb-card sgb-pc" data-id="${sgbEsc(e.id)}"><div class="sgb-th"><img src="${sgbEsc(e.th || '')}" alt="" draggable="false"></div><b class="sgb-nm">${sgbEsc(e.nm || '스티커')}</b></button>`).join('')}</div>` });
            N.el.addEventListener('click', ev => { const c = ev.target.closest('.sgb-pc'); if (c) N.close(c.dataset.id); });
            const id = await N.done; if (!id) return;
            const e = L.find(x => x.id === id), a = await shxAsk('🌈 스티커 공유하기', e.nm || '스티커', '', false, '나쁜 그림 · 남의 그림을 그대로 따라 그린 것은 올리지 말아 주세요.<br><span class="sgb-warn">🚩 신고가 3번 모이면 숨겨지고, 지워질 수 있어요.</span>', 0);   // 🚩 올리기 전에 한 번 더 생각하게 (도련 11-29)
            if (!a) return;
            const r = await ishStickerItems([id]); if (!r.items.length) { showMsg('📤 내가 만든 스티커만 올릴 수 있어요.'); return; }
            say('⏳ 올리는 중…'); const g = gaugeWait('📤 스티커를 올리고 있어요');   // ⏳ 가운데 게이지 (js/util.js · 도련 11-30)
            try {
                const pack = await ishPack('sticker', r.items, a.by), { th, pv } = await sgbPv(r.items[0]); g.set(40);
                const up = await sgbApi('up', { ask: ask || undefined, nm: a.name, th, n: r.items.reduce((s, it) => s + it.imgs.length, 0), pack, pv, hp: a.hp || 0, wk: a.wk }, true); g.close();
                SGB.items = []; SGB.next = 0; sgbUpSet(); const p = ask && sgbPost(ask); if (p) { p.g.unshift(up.id); if (SGB.tab === 'ask') sgbPaint(); } showMsg('🌈 올렸어요!<br><small>' + (p ? '요청에 🎁 나왔어요가 붙었어요. ' : '') + '🔍 둘러보기에서 모두가 볼 수 있어요.</small>'); if (SGB.tab === 'mine') sgbMine();
            } catch (er) { g.close(); console.warn('🌈 올리기', er); showMsg(sgbErr(er)); }
            function say(t) { const b = ask ? null : sgbq('sgbBody').querySelector('.sgb-up'); if (b) { b.disabled = true; b.textContent = t; } }
        }
        /* 🖼 올릴 때 미리보기 (시안 140 · 서버 용량을 아껴 작게 · 도련 12-30) → { th : 목록 썸네일 (여러 장 = 256px · 한 장 = 320px), pv : { k 종류, s : 낱장 200px · 24장까지 · 한 장짜리는 비워요 (th 로 보여요) } }
           · 상세페이지 큰 그림은 저장하지 않아요 = 낱장을 같은 자리에 놓아서 그려요 (sgbSheet) · 같은 그림은 한 번 · 진짜 그림은 묶음 안에만 (받아야 열려요)
           전체 그림 = 낱장을 흩어 놓은 모습 (4 ~ 6장 = 시안 자리 · 그 밖 = 줄 맞춰) */
        const SGB_LAY = { 1: [[50, 50, 80, 0]], 2: [[31, 36, 52, -7], [69, 65, 52, 6]], 3: [[30, 30, 46, -7], [71, 36, 44, 7], [48, 73, 46, -3]], 4: [[29, 29, 44, -8], [71, 31, 42, 7], [30, 71, 42, 6], [71, 71, 44, -6]],
            5: [[30, 31, 46, -6], [74, 26, 36, 10], [23, 73, 36, -8], [54, 71, 34, 5], [82, 66, 30, -6]], 6: [[28, 27, 38, -8], [69, 26, 36, 8], [19, 64, 30, 6], [50, 57, 30, -4], [81, 60, 30, 6], [50, 85, 25, 0]] };
        const sgbPos = n => { const g = Math.ceil(Math.sqrt(n)), rows = Math.ceil(n / g); return SGB_LAY[n] || Array.from({ length: n }, (_, i) => [(i % g + .5) * 92 / g + 4, (Math.floor(i / g) + .5) * 92 / g + 4 + (g - rows) * 46 / g, 82 / g, 0]); };   // 낱장 자리 [가운데 x · y · 크기 · 기울기] (%)
        const sgbSheet = S => { const P = sgbPos(S.length); return `<span class="sgb-lay">${S.map((u, i) => `<span style="left:${P[i][0] - P[i][2] / 2}%;top:${P[i][1] - P[i][2] / 2}%;width:${P[i][2]}%;rotate:${P[i][3]}deg">${sgbImg(u)}</span>`).join('')}</span>`; };
        async function sgbPv(it) {
            const L = []; for (const u of [...new Set(it.imgs)].slice(0, 24)) { const im = new Image(); im.src = u; try { await im.decode(); L.push(im); } catch (e) { console.warn('🌈 미리보기', e); } }
            if (!L.length) throw new Error('미리보기 그림이 없어요');
            const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
            const wh = im => [im.naturalWidth || 200, im.naturalHeight || 200];
            const put = (x, im, cx, cy, s, r) => { const [w0, h0] = wh(im), k = s / Math.max(w0, h0); x.save(); x.translate(cx, cy); x.rotate(r * Math.PI / 180); x.imageSmoothingQuality = 'high'; x.drawImage(im, -w0 * k / 2, -h0 * k / 2, w0 * k, h0 * k); x.restore(); };
            const out = async (c, max) => { for (let k = c; ; ) { const u = await imgWebp(k, .72); if (u.length <= max || Math.max(k.width, k.height) < 40) return u;   // 크면 = 넘친 만큼 한 번에 줄여서 다시
                const f = Math.min(.85, Math.sqrt(max / u.length) * .92), n = mk(k.width * f, k.height * f), x = n.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(k, 0, 0, n.width, n.height); k = n; } };
            const P = sgbPos(L.length), z = L.length > 1 ? 256 : 320, c = mk(z, z), x = c.getContext('2d');
            L.forEach((im, i) => put(x, im, P[i][0] * z / 100, P[i][1] * z / 100, P[i][2] * z / 100, P[i][3]));
            const one = im => { const [w0, h0] = wh(im), k = Math.min(1, 200 / Math.max(w0, h0)), c = mk(w0 * k, h0 * k), x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, c.width, c.height); return out(c, 16000); };
            const s = []; if (L.length > 1) for (const im of L) s.push(await one(im));
            return { th: await out(c, 40000), pv: { k: it.k, s } };
        }
        async function sgbDel(id) {
            if (!await showAsk('🗑 이 스티커를 내릴까요?<br>그림과 별, 모든 정보가 서버에서 영구 삭제돼요. 되살릴 수 없어요.<br>이미 받은 사람의 스티커는 그대로예요.', '내리기', '취소')) return;
            try { await sgbApi('del', { id }, true); sgbGone(id); if (SGB.tab === 'mine') sgbMine(); else sgbPaint(); } catch (e) { showMsg(sgbErr(e)); }
        }

        function sgbClick(ev) {
            const t = ev.target.closest('[data-tab]'); if (t) { sgbTab(t.dataset.tab); return; }
            const b = ev.target.closest('[data-a]'); if (!b) return;
            const a = b.dataset.a, id = b.dataset.id;
            if (a === 'x') sgbClose(); else if (a === 'back') { if (SGB.view) sgbBack(); else if (SGB.made) { SGB.made = null; sgbShow(''); sgbAskDraw(); sgbq('sgbBody').scrollTop = SGB.atop || 0; } else sgbClose(true); }
            else if (a === 'view') sgbView(id); else if (a === 'pic') { SGB.pic = +b.dataset.p; const y = sgbq('sgbBody').scrollTop; sgbDraw(); sgbq('sgbBody').scrollTop = y; }
            else if (a === 'say') sgbSayGo(id, b.dataset.k); else if (a === 'made') sgbMade(id); else if (a === 'upfor') sgbPick(id); else if (a === 'bnew') sgbNew(); else if (a === 'bdel') sgbAskDel(id); else if (a === 'brep') sgbRep(id, 1); else if (a === 'bmore') sgbAsks(1); else if (a === 'bretry') sgbAsks();
            else if (a === 'more' || a === 'retry') sgbMore();
            else if (a === 'get') sgbGet(id, b); else if (a === 'star') sgbStar(id, b); else if (a === 'rep') sgbRep(id);
            else if (a === 'up') sgbPick(); else if (a === 'del') sgbDel(id); else if (a === 'sub') { SGB.sub = id; sgbMineDraw(); } else if (a === 'logdel') sgbLogDel(id); else if (a === 'logall') sgbLogDel('all');
        }
        /* 💗 올린 스티커로 받은 하트 (도련 12-23 · 12-30 '서버 요청 수 줄이기' = 따로 묻지 않아요) : 🌈 둘러보기 목록 (list earn) · 앱을 켤 때 '들어왔어요' (js/presence.js here sh = 올린 적 있는 사람만) 의 답에 같이 와요
             서버는 가져가면 0 → 먼저 이 기기에 적어 두고 (꺼져도 안 잃어버려요) 지갑이 열리면 넣어요 · 올린 적 있음 = 설정 diary_share_up (다른 기기도) */
        const EARN_LS = 'malang_share_earn', sgbUpOnce = () => typeof prefGet === 'function' && !!prefGet('diary_share_up', 'malang_share_up');
        function sgbUpSet() { if (!sgbUpOnce() && typeof prefSet === 'function') prefSet('diary_share_up', 'malang_share_up', 1); }
        const earnMe = () => String((window.memberMe && memberMe()) || '');
        function sgbEarnIn(n) { n = Math.max(0, Math.floor(+n || 0)); if (!n) return; let o = {}; try { o = JSON.parse(localStorage.getItem(EARN_LS)) || {}; } catch (e) {} const me = earnMe(); lsSet(EARN_LS, me === o.me ? { me, n: (+o.n || 0) + n } : { me, n }); sgbEarnPut(); }
        async function sgbEarnPut() {
            let o = null; try { o = JSON.parse(localStorage.getItem(EARN_LS)); } catch (e) {} if (!o || !o.n) return;
            if (!sgbGoogle() || !window.heartAdd || (o.me && earnMe() && o.me !== earnMe())) return;   // 다른 계정 것 = 그 계정으로 켤 때
            const r = await heartStatus(); if (!r.ok) { setTimeout(sgbEarnPut, 3000); return; }
            try { if (JSON.stringify(o) !== localStorage.getItem(EARN_LS)) return sgbEarnPut(); localStorage.removeItem(EARN_LS); } catch (e) {}
            heartAdd(+o.n, false, '🌈 스티커 공유 하트'); heartGain(+o.n, '🌈 공유된 스티커에서 들어온 하트예요', 1);   // ✨ 화면 가운데 연출 (📅 출석 도장과 같은 것 하나 · js/heart.js)
        }
        { const t0 = setInterval(() => { if (!sgbGoogle()) return; clearInterval(t0); setTimeout(() => { sgbEarnPut(); if (sgbPaid().length) sgbPaidGo(); }, 4000); }, 3000); }   // 켤 때 = 서버에 안 물어요 (밀린 것이 있을 때만)
        window.sgbUpOnce = sgbUpOnce; window.sgbEarnIn = sgbEarnIn;
        window.openStickerShare = openStickerShare; window.closeStickerShare = () => sgbClose();

/* 이 파일을 끝까지 문제없이 읽었다는 표시 */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['stickershare'] = true;
