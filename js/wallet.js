/* 말랑달콤 다이어리 - js/wallet.js
   👛 지갑 (도련 12-11 '지갑을 만들어서 주민증과 하트를 보관') : ⏻ 옆 💗 알약 톡 → 지갑이 열려요
   쓰는 부품 : resident · pref
   - 왼쪽 = 🪪 주민증 (닉네임 · 증명사진 · 발급일 · 톡 = 크게 보기) · 없으면 = 주민센터에서 만들 수 있어요 (톡 = 🏛 주민센터)
   - 오른쪽 = 💗 지금 하트 · 📒 하트 기록 (js/heart.js heartLog · 최근 40줄)
   - 주민증 = js/resident.js 가 만들어요 (닉네임 nickGet · 사진 malang_id_photo · 발급일 idDay) · 지갑은 보여주기만 */
(function () {
    const esc = htmlEsc;   // 🧰 js/util.js 한 곳
    const PHOTO_K = 'malang_id_photo';
    const z = n => String(n).padStart(2, '0');
    const when = t => { const d = new Date(t); return `${d.getMonth() + 1}월 ${d.getDate()}일 ${z(d.getHours())}:${z(d.getMinutes())}`; };
    const nick = () => (typeof nickGet === 'function' ? nickGet() : '') || '';
    function idCard(big) {
        const n = nick(), ph = lsGet(PHOTO_K, ''), day = window.idDay ? idDay() : '';
        return `<div class="wl-id${big ? ' wl-id-big' : ''}"><div class="wl-id-t">🪪 말랑달콤 주민증</div><div class="wl-id-b">
            ${ph ? `<img class="wl-ph" src="${esc(ph)}" alt="증명사진">` : '<div class="wl-ph wl-ph-none">🙂</div>'}
            <div class="wl-id-i">${window.nickHTML ? nickHTML(n, 'wl-nm') : `<b class="wl-nm">${esc(n)}</b>`}${day ? `<span>발급일 ${esc(day)}</span>` : ''}</div></div>
            ${big ? '<div class="wl-chief">말랑달콤 주민센터장</div>' : ''}<div class="wl-seal">말랑<br>달콤</div></div>`;
    }
    function walletOpen() {
        walletClose();
        const n = nick(), L = window.heartLog ? heartLog() : null, h = window.heartNow ? heartNow() : null;
        const el = document.createElement('div'); el.id = 'walletPop'; el.className = 'wl-dim';
        el.innerHTML = `<div class="wl" role="dialog" aria-label="내 지갑"><button type="button" class="wl-x" aria-label="닫기">✕</button>
            <div class="wl-side"><h4>🪪 주민증</h4>
                ${n ? `<button type="button" class="wl-slot" id="wlCard">${idCard(false)}<i class="wl-glare"></i></button><small class="wl-tap">👆 누르면 크게 봐요</small>`
                    : `<button type="button" class="wl-empty" id="wlGo"><b>🪪</b>아직 주민증이 없어요<br>${TXT.out} ▾ → 🏛 주민센터에서<br>만들 수 있어요</button>`}
                <div class="wl-pocket">👛 말랑달콤 지갑${n ? `<br>${esc(n)} 님의 소중한 것들` : ''}</div></div>
            <div class="wl-side"><h4>💗 하트 <small>📅 출석 도장으로 모아요</small></h4>
                <div class="wl-coin"><i class="ht-h"></i><b>${h == null ? '…' : h}</b><span>개</span></div>
                <h4>📒 하트 기록</h4>
                <div class="wl-log">${L == null ? '<p class="wl-none">🔐 로그인하거나 🏠 로그인 없이 다꾸하면<br>하트를 모을 수 있어요</p>'
                    : !L.length ? '<p class="wl-none">아직 기록이 없어요</p>'
                    : L.map(g => `<div><span>${esc(g[2] || '💗')}<em>${when(g[0])}</em></span><b class="${g[1] > 0 ? 'wl-p' : 'wl-m'}">${g[1] > 0 ? '+' : '−'}${Math.abs(g[1])}</b></div>`).join('')}</div></div></div>`;
        document.body.appendChild(el);
        const q = s => el.querySelector(s);
        q('.wl-x').onclick = walletClose;
        el.onclick = e => { if (e.target === el) walletClose(); };
        if (q('#wlGo')) q('#wlGo').onclick = () => { walletClose(); if (window.openResident) openResident(); };
        if (q('#wlCard') && window.residentGatePending && residentGatePending()) { q('#wlCard').classList.add('wl-show'); const t = q('.wl-tap'); if (t) t.textContent = '👆 주민증을 눌러 보여 주세요'; }   // 🪪 모임터 · 스티커 공유 입구에서 왔어요 (js/resident.js)
        if (q('#wlCard')) q('#wlCard').onclick = () => {
            if (window.residentGatePending && residentGatePending()) { walletClose(); residentGatePass(); return; }
            const b = document.createElement('div'); b.className = 'wl-big'; b.innerHTML = idCard(true) + '<p>아무 데나 누르면 지갑으로 돌아가요</p>';
            b.onclick = () => b.remove(); el.appendChild(b);
        };
    }
    function walletClose() { const o = document.getElementById('walletPop'); if (o) o.remove(); }
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.getElementById('walletPop')) walletClose(); });
    Object.assign(window, { walletOpen, walletClose, walletIdCard: idCard });
})();

/* 이 파일을 끝까지 문제없이 읽었다는 표시 */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['wallet'] = true;
