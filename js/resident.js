/* 말랑달콤 다이어리 - js/resident.js
   🪪 말랑달콤 주민센터 (도련 12-09 '주민센터에서 주민증 발급 · 주민증을 만들어야 닉네임도 만들 수 있어요')
   - 이동 창 🪪 주민센터 → 주민증 창 · 지금은 닉네임만 (사진 · 별 · 공유 수는 인형방을 아바타로 바꾼 뒤)
   - 닉네임 = 말랑달콤 하나뿐인 이름 : 📞 전화기 · 🏆 명예의 전당 · 🌈 스티커 공유 · 🎭 인형극 · 🧸 인형 만든 사람 · 👭 광장 이 모두 이 이름
       한글 완성 글자 · 영어 · 숫자 2~10자 · 한 번 정하면 끝 (두 번 묻기) · 겹치지 않아요 (대소문자는 같은 이름)
       서버 = 말랑달콤 서버 /member action nick (member.js mb.setnick) · 출입증(ft)도 새로 받아요 → 📞 전화기 바로 사용
       관리센터가 지운 닉네임 (불쾌한 이름) = 서버 gone → 다음에 들어올 때 한 번 '새 닉네임을 정해 주세요' (js/fbase.js → residentGone)
   - 📮 민원 접수 · 💌 건의하기 (우체통 건의함 그대로 · 도련 12-09 '어디서 신고하던 한곳에서') · 🚨 reportPick · reportSend = 📞 전화기 · 👭 광장도 같이 써요 → 관리센터 🚨 신고 탭
   - 🍭 개발자 (도련) = 닉네임 '말랑달콤' (관리센터에서만) → 이름 대신 img/dev-badge.svg
   - 이 기기 기억 = js/drive.js nickGet · nickSet (서버 이름을 따라가요) */
(function () {
    const RS = { busy: false, suggest: [], min: false };
    const RP_WHY = ['괴롭혀요', '나쁜 말을 해요', '이상한 닉네임', '남인 척해요', '그 밖에'];   // 🚨 서버 report.js RP_WHY 와 같아요
    const rq = id => document.getElementById(id);
    const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const DEV = '말랑달콤';
    const nickNow = () => (typeof FB !== 'undefined' && FB.on && FB.nick) || nickGet();
    const isDev = n => n === DEV;
    /* 이름 그리기 : 🍭 개발자는 그림 (흉내 낼 수 없어요) */
    function nickHTML(n, cls) { return isDev(n) ? `<img class="rs-dev ${cls || ''}" src="img/dev-badge.svg" alt="말랑달콤 개발자">` : `<b class="${cls || ''}">${esc(n)}</b>`; }
    function why(n) {
        if (/[ㄱ-ㅎㅏ-ㅣ]/.test(n)) return 'ㅋ, ㅏ 처럼 자음이나 모음만은 쓸 수 없어요';
        if (/\s/.test(n)) return '띄어쓰기 없이 지어 주세요';
        if (!/^[가-힣A-Za-z0-9]*$/.test(n)) return '한글 · 영어 · 숫자만 쓸 수 있어요';
        if (n.length < 2 || n.length > 10) return '2~10자로 지어 주세요';
        if (/^\d{6,}$/.test(n)) return '숫자만 길게는 쓸 수 없어요';
        if (n.includes(DEV)) return '사용할 수 없는 닉네임이에요';
        return '';
    }
    function card() {
        const n = nickNow(), on = typeof fbUsable === 'function' && fbUsable();
        const face = `<div class="rs-face" aria-hidden="true"><span>🙂</span><small>사진은 곧</small></div>`;
        let body;
        if (!on) body = `<p class="rs-note">구글로 로그인하면 주민증을 만들 수 있어요</p>`;
        else if (n) body = `<div class="rs-row"><span class="rs-k">닉네임</span>${nickHTML(n, 'rs-name')}</div><p class="rs-badge">🏡 말랑달콤 주민</p><p class="rs-note">한 번 정한 닉네임은 바꿀 수 없어요 ♡</p>`;
        else body = `<div class="rs-row rs-col"><span class="rs-k">닉네임</span>
                <div class="rs-in"><input id="rsNick" maxlength="10" placeholder="닉네임" autocomplete="off" enterkeyhint="done"><button type="button" class="btn btn-primary" id="rsGo" ${RS.busy ? 'disabled' : ''}>정하기</button></div>
                <small class="rs-hint">한글 · 영어 · 숫자 2~10자</small><small class="rs-err" id="rsErr"></small>
                ${RS.suggest.length ? `<div class="rs-chips"><small>이건 어때요?</small>${RS.suggest.map(s => `<button type="button" class="rs-chip" data-n="${esc(s)}">${esc(s)}</button>`).join('')}</div>` : ''}</div>
            <p class="rs-note">📞 전화기 · 👭 광장 · 🌈 스티커 공유 · 🏆 명예의 전당에서 이 닉네임으로 보여요<br>한 번 정하면 바꿀 수 없어요<br>다른 다꾸러가 불쾌할 수 있는 닉네임은 지워질 수 있어요. 그땐 새 닉네임을 정해 주세요.</p>`;
        const desk = on ? `<div class="rs-desk"><button type="button" class="btn" id="rsMinBtn">📮 민원 접수</button><button type="button" class="btn" id="rsFbBtn">💌 건의하기</button></div>
            ${RS.min ? `<div class="rs-min"><b>📮 민원 접수</b><small>불편한 일이 있었나요? 말랑달콤이 확인해 볼게요.<br>편지 · 스티커 공유 · 광장 · 전화기에서는 그 자리 🚨 신고로도 할 수 있어요.</small>
                <div class="rs-whys">${RP_WHY.map((w, i) => `<label><input type="radio" name="rsWhy" value="${w}" ${i ? '' : 'checked'}>${w}</label>`).join('')}</div>
                <input id="rsMinNick" maxlength="10" placeholder="누구인지 알면 닉네임 (안 써도 돼요)" autocomplete="off">
                <textarea id="rsMinText" maxlength="300" rows="3" placeholder="어떤 일이 있었는지 적어 주세요"></textarea>
                <div class="rs-in"><small class="rs-err" id="rsMinErr"></small><button type="button" class="btn btn-primary" id="rsMinGo">보내기</button></div></div>` : ''}` : '';
        return `<div class="rs-card"><div class="rs-top">🪪 말랑달콤 주민증</div><div class="rs-body">${face}<div class="rs-info">${body}</div></div></div>${desk}`;
    }
    function draw() {
        const el = rq('rsPop'); if (!el) return;
        el.querySelector('.rs-wrap').innerHTML = card();
        if (rq('rsMinBtn')) { rq('rsMinBtn').onclick = () => { RS.min = !RS.min; draw(); if (RS.min) rq('rsMinText').focus(); }; rq('rsFbBtn').onclick = () => { closeResident(); openFeedback(); }; }
        if (rq('rsMinGo')) rq('rsMinGo').onclick = sendMin;
        const i = rq('rsNick'); if (!i) return;
        i.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); setNick(i.value); } };
        rq('rsGo').onclick = () => setNick(i.value);
        el.querySelectorAll('.rs-chip').forEach(b => b.onclick = () => { i.value = b.dataset.n; rq('rsErr').textContent = ''; });
    }
    async function setNick(v) {
        const n = String(v || '').normalize('NFC').trim(), err = rq('rsErr');
        const w = why(n); if (w) { err.textContent = w; return; }
        if (!(await showAsk(`🪪 닉네임을 <b>${esc(n)}</b>(으)로 정할까요?<br><span style="font-size:12px;color:#8a5a6b;">한 번 정하면 바꿀 수 없어요</span>`, '정할래요', '다시 생각할래요'))) return;
        if (!(await showAsk(`정말 <b>${esc(n)}</b> 맞나요?<br><span style="font-size:12px;color:#8a5a6b;">마지막으로 한 번 더 확인해요</span>`, '네, 이걸로', '아니요'))) return;
        RS.busy = true; draw();
        try {
            const r = await fbApi('nick', { nick: n });
            if (r && r.ok) {
                RS.suggest = []; nickSet(r.nick);
                try { await fbSignIn(r.ft, r.nick); } catch (e) { console.warn('🔥 새 출입증:', e); }
                window.dispatchEvent(new CustomEvent('nickset'));
                RS.busy = false; draw(); showMsg(`<div class="rs-welcome"><div class="rs-wbig">🪪🎉</div><b>${esc(r.nick)}</b> 님,<br><b>말랑달콤 주민</b>이 되신 걸 환영해요!<br><span>광장에서 만나는 다꾸러들도 모두 같은 말랑달콤 주민이에요.<br>반갑게 인사해 주세요 ♡</span></div>`); return;   // 🎉 주민이 된 걸 환영 (도련 12-09 '앱에 애정 · 광장에서 만났을 때 같은 주민이라는 느낌')
            }
            RS.busy = false;
            if (r && r.error === 'fixed') { nickSet(r.nick); draw(); return; }
            if (r && r.error === 'taken') { RS.suggest = r.suggest || []; draw(); rq('rsNick').value = n; rq('rsErr').textContent = '이미 있는 닉네임이에요'; return; }
            draw(); rq('rsNick').value = n; rq('rsErr').textContent = r && r.error === 'rule' ? '사용할 수 없는 닉네임이에요' : r && r.error === 'banned' ? '주민증을 만들 수 없어요' : '닉네임을 정하지 못했어요';
        } catch (e) { RS.busy = false; draw(); rq('rsErr').textContent = '인터넷 연결을 확인해 주세요'; }
    }
    /* 🚨 신고 보내기 (주민센터 민원 · 📞 전화기) → 서버 /member action report (report.js) */
    const RP_ERR = { nonick: '그런 닉네임을 찾지 못했어요', self: '나 자신은 신고할 수 없어요', empty: '어떤 일이 있었는지 적어 주세요', many: '오늘은 더 접수할 수 없어요. 내일 다시 해 주세요', banned: '접수할 수 없어요' };
    async function reportSend(o) {
        try { const r = await fbApi('report', o); return r && r.ok ? '' : RP_ERR[r && r.error] || '접수하지 못했어요'; }
        catch (e) { return '인터넷 연결을 확인해 주세요'; }
    }
    async function sendMin() {
        const why = (document.querySelector('input[name="rsWhy"]:checked') || {}).value || '그 밖에', nick = rq('rsMinNick').value.normalize('NFC').trim(), text = rq('rsMinText').value.trim();
        if (!nick && !text) { rq('rsMinErr').textContent = RP_ERR.empty; return; }
        rq('rsMinGo').disabled = true;
        const e = await reportSend({ kind: 'min', why, nick, text });
        if (!rq('rsMinGo')) return;
        rq('rsMinGo').disabled = false;
        if (e) { rq('rsMinErr').textContent = e; return; }
        RS.min = false; draw(); showMsg('📮 민원을 받았어요.<br>말랑달콤이 꼭 확인해 볼게요 ♡');
    }
    /* 🚨 까닭 고르기 (📞 전화기 · 👭 광장 공용) → 까닭 또는 null */
    function reportPick(who) {
        return new Promise(res => {
            const el = document.createElement('div'); el.className = 'rs-pop rs-pick';
            el.innerHTML = `<div class="rs-box"><div class="rs-head"><b>🚨 ${who ? esc(who) + " " : ""}신고</b><button type="button" class="rs-x" aria-label="닫기">✕</button></div>
                <p class="rs-note">어떤 일이 있었나요? 말랑달콤이 확인해 볼게요.<br>신고한 사람은 상대에게 알려지지 않아요.</p>
                <div class="rs-picks">${RP_WHY.map(w => `<button type="button" class="btn" data-w="${w}">${w}</button>`).join('')}</div></div>`;
            const done = w => { el.remove(); res(w); };
            el.onclick = e => { const b = e.target.closest('[data-w]'); if (b) done(b.dataset.w); else if (e.target === el || e.target.closest('.rs-x')) done(null); };
            document.body.appendChild(el);
        });
    }
    function openResident() {
        if (typeof closeModal === 'function') try { closeModal('moveModal'); } catch (e) {}
        let el = rq('rsPop');
        if (!el) {
            el = document.createElement('div'); el.id = 'rsPop'; el.className = 'rs-pop';
            el.innerHTML = `<div class="rs-box"><div class="rs-head"><b>🏛 말랑달콤 주민센터</b><button type="button" class="rs-x" aria-label="닫기">✕</button></div><div class="rs-wrap"></div></div>`;
            el.onclick = e => { if (e.target === el) closeResident(); };
            el.querySelector('.rs-x').onclick = closeResident;
            document.body.appendChild(el);
        }
        RS.suggest = []; RS.min = false; draw(); el.hidden = false;
        if (typeof fbStart === 'function' && !(typeof FB !== 'undefined' && FB.on)) fbStart();   // 아직 연결 전이면 서버 이름을 받아 와요
    }
    function closeResident() { const el = rq('rsPop'); if (el) el.hidden = true; }
    /* 관리센터가 닉네임을 지웠어요 → 한 번 알려 주기 */
    async function residentGone() {
        if (await showAsk('🪪 닉네임이 말랑달콤 규칙에 맞지 않아 지워졌어요.<br>주민센터에서 새 닉네임을 정해 주세요.', '🏛 주민센터 가기', '나중에')) openResident();
    }
    window.addEventListener('fbauth', () => { const el = rq('rsPop'); if (el && !el.hidden && !RS.busy) draw(); });
    window.openResident = openResident; window.closeResident = closeResident; window.residentGone = residentGone; window.nickHTML = nickHTML; window.reportPick = reportPick; window.reportSend = reportSend;
})();

/* 이 파일을 끝까지 문제없이 읽었다는 표시 */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['resident'] = true;
