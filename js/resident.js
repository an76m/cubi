/* 말랑달콤 다이어리 - js/resident.js
   🪪 말랑달콤 주민센터 (도련 12-09 '주민센터에서 주민증 발급 · 주민증을 만들어야 닉네임도 만들 수 있어요')
   - 이동 창 🪪 주민센터 → 🏛 주민센터 안 (화면 전체 그림 img/resident-room.webp · 📱 -m) 이 뜨자마자 🎫 번호표 기계가 크게 → 주민증 / 민원 단추
       → 기계가 사라지며 그 창구 전광판 번호가 천천히 두 번 깜박 + 딩 · 동 → 바로 그 절차 (도련 12-29 · 예전 주민증 + 민원 접수 창은 없앴어요 · 주민증 보기 = 👛 지갑)
   - 닉네임 = 말랑달콤 하나뿐인 이름 : 📞 폰 · 🏆 명예의 전당 · 🌈 스티커 공유 · 🎭 인형극 · 🧸 인형 만든 사람 · 👭 광장 이 모두 이 이름
       한글 완성 글자 · 영어 · 숫자 2~10자 · 한 번 정하면 끝 (두 번 묻기) · 겹치지 않아요 (대소문자는 같은 이름)
       서버 = 말랑달콤 서버 /member action nick (member.js mb.setnick) · 출입증(ft)도 새로 받아요 → 📞 폰 바로 사용
       관리센터가 지운 닉네임 (불쾌한 이름) = 서버 gone → 다음에 들어올 때 한 번 '새 닉네임을 정해 주세요' (js/fbase.js → residentGone)
   - 📮 민원 접수 (건의 = 💌 우체통만 · 도련 12-11 · 도련 12-09 '어디서 신고하던 한곳에서') · 🚨 reportPick · reportSend = 📞 폰 · 👭 광장도 같이 써요 → 관리센터 🚨 신고 탭
   - 🍭 개발자 (도련) = 닉네임 '말랑달콤' (관리센터에서만) → 이름 대신 img/dev-badge.svg
   - 이 기기 기억 = js/drive.js nickGet · nickSet (서버 이름을 따라가요)
   - 📝 주민증 발급 (도련 12-11 '신청서 쓰고 · 사진 찍고 · 수수료 내고 · 발급받는 연출') : 📝 말랑달콤 주민증 발급 신청서 (닉네임 · ✍ 확인란 = '닉네임은 바꿀 수 없어요' 따라 쓰기 · 작성방법 및 유의사항)
       → 마지막 확인 (닉네임 크게) → 📷 증명사진 (내 인형돌 모음에서 · 하늘색 배경 · 하나 둘 셋 찰칵) → 💗 수수료 (하트 계산기 · js/heart.js HEART_PRICE.idcard)
       → 🖨 발급 (이때 서버에 닉네임 · 안 되면 하트 돌려주고 신청서로) → 🪪 주민증 · 🔁 재발급 = 프로필 사진만 (사진 → 수수료 → 발급)
       증명사진 = 이 기기 lsSet('malang_id_photo') (작은 그림 한 장 · 주민증에만) */
(function () {
    const RS = { busy: false, suggest: [], at: '', no: 0 };   // at = 'tk' 번호표 기계 · 'call' 번호 깜박 · '' 절차 창
    const RP_WHY = ['괴롭혀요', '나쁜 말을 해요', '이상한 닉네임', '남인 척해요', '그 밖에'];   // 🚨 서버 report.js RP_WHY 와 같아요
    const rq = id => document.getElementById(id);
    const esc = htmlEsc;   // 🧰 js/util.js 한 곳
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
    /* ---------- 🏛 주민센터 안 (도련 12-29) ---------- */
    const ROOM = { pc: { w: 1920, h: 1080, img: 'img/resident-room.webp?v=7349448a58', led: [[449, 408, 38], [1471, 408, 38]], tk: [960, 740] },
        ph: { w: 941, h: 1672, img: 'img/resident-room-m.webp?v=c3049f208e', led: [[256, 642, 33], [685, 642, 33]], tk: [470, 1110] } };   // led = 전광판 글자 자리 · tk = 바닥 번호표 기계 (여기서 커지며 나와요)
    const no3 = n => String(n).padStart(3, '0');
    const nextNo = () => { let n; do n = 1 + Math.floor(Math.random() * 99); while (n === RS.no); return RS.no = n; };
    function roomPaint() {                                                     // 그림 = 화면을 꽉 채워요 (넘치는 쪽만 잘려요) · 💻 📲 가로 / 📱 세로
        const el = rq('rsPop'), ph = UI.tall(), R = ph ? ROOM.ph : ROOM.pc, vw = innerWidth, vh = innerHeight, k = Math.max(vw / R.w, vh / R.h), x = (vw - R.w * k) / 2, y = (vh - R.h * k) / 2, st = rq('rsStage');
        el.classList.toggle('ph', ph);
        if (st.dataset.k !== (ph ? 'ph' : 'pc')) {
            st.dataset.k = ph ? 'ph' : 'pc';
            st.innerHTML = `<img src="${R.img}" alt="" draggable="false"><svg viewBox="0 0 ${R.w} ${R.h}" data-an="1" aria-hidden="true">${R.led.map((l, i) => `<text class="rs-led" x="${l[0]}" y="${l[1]}" font-size="${l[2]}">${no3([3, 12][i])}</text>`).join('')}</svg>`;
        }
        st.style.cssText = `width:${R.w * k}px;height:${R.h * k}px;left:${x}px;top:${y}px`;
        el.style.setProperty('--tx', x + R.tk[0] * k - vw / 2 + 'px'); el.style.setProperty('--ty', y + R.tk[1] * k - vh / 2 + 'px');
    }
    const tkBtn = (k, y, c, d, n, t) => `<g class="rs-tb" data-go="${k}" tabindex="0" role="button" aria-label="${t}"><rect x="62" y="${y + 7}" width="296" height="84" rx="24" fill="${d}"/><g class="rs-tbf"><rect x="62" y="${y}" width="296" height="84" rx="24" fill="${c}" stroke="${d}" stroke-width="4"/><circle cx="108" cy="${y + 42}" r="23" fill="#fffaf3"/><text x="108" y="${y + 52}" font-size="28" fill="${d}">${n}</text><text x="236" y="${y + 53}" font-size="31" fill="#fffdf8">${t}</text></g></g>`;
    function draw() {                                                          // 🎫 번호표 기계 (처음 · 절차가 끝나거나 그만두면 다시 여기)
        const el = rq('rsPop'); if (!el) return;
        RS.at = 'tk'; el.classList.remove('doing', 'calling');
        rq('rsTk').innerHTML = `<svg viewBox="0 0 420 640" data-an="1">
            <rect x="112" y="430" width="196" height="184" rx="18" fill="#fff1e2" stroke="#b98a7c" stroke-width="5"/><rect x="88" y="600" width="244" height="30" rx="13" fill="#d9c6cd" stroke="#93707d" stroke-width="5"/>
            <rect x="26" y="14" width="368" height="438" rx="46" fill="#ffd9a8" stroke="#ae8068" stroke-width="5"/>
            <rect x="62" y="48" width="296" height="104" rx="20" fill="#6f5a66" stroke="#4b3844" stroke-width="4"/><text x="210" y="93" font-size="36" fill="#ffe9c9">번호표</text><text x="210" y="131" font-size="22" fill="#ffd3dc">무슨 일로 오셨어요?</text>
            ${tkBtn('id', 176, '#ff9fb6', '#cf6f89', 1, nickNow() ? '주민증 재발급' : '주민증 발급')}${tkBtn('min', 284, '#7cc9ae', '#4f9a82', 2, '민원 접수')}
            <rect x="130" y="398" width="160" height="16" rx="8" fill="#8a6457"/><path d="M146 406H274V508L261 498L248 508L235 498L222 508L210 498L197 508L184 498L171 508L158 498L146 508Z" fill="#fffdf8" stroke="#d8b9a4" stroke-width="4" stroke-linejoin="round"/><text x="210" y="466" font-size="44" fill="#d5798e">7</text>
            <path transform="translate(210 556) scale(1.7)" d="M0 9C-13 0 -11 -11 -4.5 -11C-1.5 -11 0 -8.5 0 -7C0 -8.5 1.5 -11 4.5 -11C11 -11 13 0 0 9Z" fill="#ffb3c4"/></svg>`;
        rq('rsTk').querySelectorAll('.rs-tb').forEach(b => { b.onclick = () => call(b.dataset.go); b.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); call(b.dataset.go); } }; });
    }
    /* 🔔 기계가 사라지며 그 창구 번호가 천천히 두 번 깜박 (첫 번째 딩 · 두 번째 동) → 절차 */
    function call(go) {
        if (RS.at !== 'tk') return;
        if (!(typeof fbUsable === 'function' && fbUsable())) { showMsg(go === 'id' ? '구글로 로그인하면 주민증을 만들 수 있어요' : '구글로 로그인하면 민원을 접수할 수 있어요'); return; }
        const el = rq('rsPop'), t = el.querySelectorAll('.rs-led')[go === 'id' ? 0 : 1]; RS.at = 'call';
        el.classList.add('calling'); t.textContent = no3(nextNo()); t.classList.remove('on'); void t.getBoundingClientRect(); t.classList.add('on');
        sndTone(880, 1, 'sine', .22); setTimeout(() => { if (RS.at === 'call' && !el.hidden) sndTone(698, 1.2, 'sine', .22); }, 850);
        setTimeout(() => {
            t.classList.remove('on'); if (RS.at !== 'call' || el.hidden) return;
            if (go === 'min') minForm(); else if (nickNow()) issuePhoto(true); else issueForm('');
        }, 1750);
    }
    function minForm() {
        wrap(`<div class="rs-min"><b>📮 민원 접수</b><small>불편한 일이 있었나요? 말랑달콤이 확인해 볼게요.<br>편지 · 스티커 공유 · 광장 · 폰에서는 그 자리 🚨 신고로도 할 수 있어요.</small>
            <div class="rs-whys">${RP_WHY.map((w, i) => `<label><input type="radio" name="rsWhy" value="${w}" ${i ? '' : 'checked'}>${w}</label>`).join('')}</div>
            <input id="rsMinNick" maxlength="10" placeholder="상대 닉네임 (꼭 써 주세요)" autocomplete="off">
            <textarea id="rsMinText" maxlength="300" rows="3" placeholder="어떤 일이 있었는지 적어 주세요"></textarea>
            <small class="rs-err" id="rsMinErr"></small></div>
            <div class="is-btns"><button type="button" class="btn" id="isBack">← 주민센터</button><button type="button" class="btn btn-primary" id="rsMinGo">보내기</button></div>`);
        rq('isBack').onclick = draw; rq('rsMinGo').onclick = sendMin;
        document.querySelectorAll('input[name="rsWhy"]').forEach(r => r.onchange = minWhy); minWhy();
    }
    /* ---------- 📝 주민증 발급 (도련 12-11) ---------- */
    const PHOTO_K = 'malang_id_photo', DATE_K = 'malang_id_date', CQ = '닉네임은 바꿀 수 없어요';
    const ISS = { nick: '', photo: '', tid: '' };
    const wrap = h => { const el = rq('rsPop'), w = el.querySelector('.rs-wrap'); RS.at = ''; el.classList.add('doing'); w.innerHTML = h; return w; };   // 절차 창 (번호표 기계는 숨겨요)
    function issueForm(nick, err) {
        ISS.nick = nick || ISS.nick || '';
        const w = wrap(`<div class="is-paper"><h3>말랑달콤 주민증 발급 신청서</h3>
            <p class="is-lead">※ 아래의 작성방법과 유의사항을 읽고 적어 주세요.</p>
            <div class="is-grid"><div class="is-rows">
                <div class="is-row"><label>닉네임</label><input id="isNick" maxlength="10" placeholder="한글 · 영어 · 숫자 2~10자" autocomplete="off" value="${esc(ISS.nick)}"></div>
                <div class="is-row"><label>신청 종류</label><span>☑ 처음 발급 &nbsp;☐ 재발급 <small>(프로필 사진만 바꿀 수 있어요)</small></span></div>
                <div class="is-row"><label>신청일</label><span>${new Date().toLocaleDateString('ko-KR')}</span></div>
            </div><div class="is-photo">사진<br><small>다음 단계</small></div></div>
            <small class="rs-err" id="isErr">${esc(err || '')}</small>
            ${RS.suggest.length ? `<div class="rs-chips"><small>이건 어때요?</small>${RS.suggest.map(x => `<button type="button" class="rs-chip" data-n="${esc(x)}">${esc(x)}</button>`).join('')}</div>` : ''}
            <div class="is-cf"><b>✍ 확인란</b><small>아래 문장을 그대로 따라 적어 주세요</small><em>${CQ}</em><input id="isCf" maxlength="20" placeholder="여기에 똑같이 적어 주세요" autocomplete="off"><small class="is-ok" id="isOk"></small></div>
            <div class="is-notes"><b>○ 작성방법 및 유의사항</b>
                <p class="is-nb">※ 닉네임은 한 번 정하면 다시 바꿀 수 없어요. 재발급을 받아도 닉네임은 그대로예요.</p>
                <p>· 닉네임은 한글 · 영어 · 숫자로 2~10자까지 적을 수 있어요.</p>
                <p>· 진짜 이름 · 생일 · 주소 · 전화번호는 적지 마세요.</p>
                <p>· 다른 다꾸러가 불쾌할 수 있는 닉네임은 지워질 수 있어요. 그때는 새 닉네임을 정해야 해요.</p>
                <p>· 재발급은 프로필 사진만 바꿀 수 있어요. 재발급 때는 신청서를 다시 쓰지 않아요.</p>
                <p>· 주민증의 닉네임은 광장 · 폰 · 스티커 공유 · 명예의 전당에서 내 이름표가 돼요.</p>
                <p>· 발급 수수료는 하트 ${heartFee()}개예요.</p></div></div>
            <div class="is-btns"><button type="button" class="btn" id="isBack">← 주민센터</button><button type="button" class="btn btn-primary" id="isGo" disabled>📝 제출하기</button></div>`);
        const same = () => rq('isCf').value.replace(/\s+/g, ' ').trim() === CQ;   // ✍ 띄어쓰기 한 칸까지는 봐줘요
        rq('isCf').oninput = () => { const ok = same(); rq('isOk').textContent = ok ? '✅ 확인했어요' : rq('isCf').value ? '문장이 조금 달라요' : ''; rq('isOk').classList.toggle('on', ok); rq('isGo').disabled = !ok; };
        w.querySelectorAll('.rs-chip').forEach(b => b.onclick = () => { rq('isNick').value = b.dataset.n; rq('isErr').textContent = ''; });
        rq('isBack').onclick = () => { RS.suggest = []; draw(); };
        rq('isGo').onclick = async () => {
            const n = String(rq('isNick').value || '').normalize('NFC').trim(), e = why(n);
            if (e) { rq('isErr').textContent = e; rq('isNick').focus(); return; }
            if (!same()) return;
            ISS.nick = n;
            if (!(await showAsk(`<div class="is-last">이 닉네임으로 정할까요?<div class="is-big">${esc(n)}</div><span>닉네임은 <b>한 번 정하면 다시 바꿀 수 없어요.</b><br>글자 하나하나 다시 확인해 주세요.</span></div>`, '이대로 정할게요', '✏️ 다시 쓸게요'))) { rq('isNick').focus(); rq('isNick').select(); return; }
            issuePhoto(false);
        };
    }
    const heartFee = () => (window.heartPrice ? heartPrice('idcard') : 10);
    /* 📷 증명사진 : 내 인형돌 모음에서 · 하늘색 배경 · 하나 둘 셋 찰칵 */
    async function issuePhoto(re) {
        wrap(`<div class="is-studio-wrap"><h3>📷 증명사진</h3><p class="rs-note">어떤 인형돌로 찍을까요?</p><div class="is-pick" id="isPick"><small>☁ 인형돌을 불러오는 중…</small></div>
            <div class="is-studio" id="isStudio"><div class="is-count" id="isCount"></div><div class="is-flash" id="isFlash"></div></div>
            <div class="is-zoom"><button type="button" id="isZo" aria-label="작게">－</button><input type="range" id="isZ" min="1" max="3" step="0.05" value="1" aria-label="확대"><button type="button" id="isZi" aria-label="크게">＋</button></div>
            <div class="is-btns"><button type="button" class="btn" id="isBack">← ${re ? '주민센터' : '신청서'}</button><button type="button" class="btn" id="isSnap" disabled>📷 찰칵</button><button type="button" class="btn btn-primary" id="isUse" disabled>이 사진으로</button></div></div>`);
        rq('isBack').onclick = () => re ? draw() : issueForm();
        let L = []; try { L = typeof listDolls === 'function' ? await listDolls() : []; } catch (e) {}
        if (!rq('isPick')) return;
        let cur = -1, shot = '';
        /* 🔍 확대 · 축소 (도련 12-11 '확대할수록 얼굴 중심으로') : 얼굴 = 그림 위에서 ZF 쯤 · 찍을 때도 같은 모양 (photoOf) */
        const zoom = z => { Z = Math.max(1, Math.min(3, +z || 1)); rq('isZ').value = Z; const im = rq('isStudio').querySelector('img'); if (im) im.style.transform = `translateX(-50%) translateY(${zDy(Z).toFixed(1)}px) scale(${Z})`; if (shot) { shot = ''; rq('isUse').disabled = true; rq('isSnap').textContent = '📷 찰칵'; } };
        rq('isZ').oninput = e => zoom(e.target.value); rq('isZo').onclick = () => zoom(Z - .25); rq('isZi').onclick = () => zoom(Z + .25);
        rq('isStudio').onwheel = e => { e.preventDefault(); zoom(Z + (e.deltaY < 0 ? .1 : -.1)); };
        const pick = i => { cur = i; shot = ''; rq('isUse').disabled = true; rq('isSnap').disabled = false; rq('isSnap').textContent = '📷 찰칵';
            rq('isPick').querySelectorAll('button').forEach((b, k) => b.classList.toggle('on', k === i));
            const st = rq('isStudio'); st.querySelectorAll('img').forEach(x => x.remove()); const im = new Image(); im.alt = ''; im.style.transformOrigin = `50% ${ZF * 100}%`; im.src = dollDataUrl(L[i].doll, { bg: false, crop: true, pfx: 'isp' + i }); st.prepend(im); zoom(Z); };
        if (!L.length) { rq('isStudio').parentNode.querySelector('.is-zoom').hidden = true; rq('isPick').innerHTML = `<small>아직 만든 인형돌이 없어요 · 사진 없이 발급할 수 있어요<br>(🧸 ${TXT.dollShop}에서 만들면 재발급으로 사진을 넣을 수 있어요)</small>`; rq('isUse').disabled = false; rq('isUse').textContent = '사진 없이 할게요'; }
        else { rq('isPick').innerHTML = L.slice(0, 12).map((e, i) => `<button type="button"><img alt="" src="${dollDataUrl(e.doll, { bg: false, crop: true, pfx: 'isk' + i })}"></button>`).join(''); rq('isPick').querySelectorAll('button').forEach((b, i) => b.onclick = () => pick(i)); pick(0); }
        rq('isSnap').onclick = () => {
            rq('isSnap').disabled = true; let k = 0; const W = ['하나', '둘', '셋'];
            const t = setInterval(() => {
                if (!rq('isCount')) return clearInterval(t);
                if (k < 3) { rq('isCount').textContent = W[k++]; return; }
                clearInterval(t); rq('isCount').textContent = ''; const f = rq('isFlash'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on');
                photoOf(rq('isStudio').querySelector('img')).then(u => { shot = u; rq('isUse').disabled = !u; rq('isSnap').disabled = false; rq('isSnap').textContent = '🔁 다시 찍기'; });
            }, 600);
        };
        rq('isUse').onclick = () => { ISS.photo = L.length ? shot : ''; issueFee(re); };
    }
    let Z = 1; const ZF = .2;   // 🔍 확대 (1~3) · 얼굴 자리 (그림 위에서 20%)
    const zDy = z => (125 - (250 + 8 - 270 + 270 * ZF)) * (z - 1) / 2;   // 🔍 확대할수록 얼굴이 사진 가운데로 내려와요 (도련 12-18 · 1배 = 온몸 그대로 · 3배 = 얼굴이 한가운데 · 사진관 200 × 250)
    function photoOf(img) {                                                     // 하늘색 배경 + 인형돌 → 작은 그림 한 장 (120 × 150)
        return new Promise(res => {
            const go = () => { try {
                const c = document.createElement('canvas'); c.width = 120; c.height = 150; const g = c.getContext('2d');
                const gr = g.createLinearGradient(0, 0, 0, 150); gr.addColorStop(0, '#cfe8fb'); gr.addColorStop(1, '#b6dbf6'); g.fillStyle = gr; g.fillRect(0, 0, 120, 150);
                // 사진관 (200 × 250 · 그림 높이 270 · 아래 -8) 과 같은 자리 · 같은 확대 (얼굴 ZF 기준) → 120 × 150 으로 줄여요
                const ar = (img.naturalWidth || 1) / (img.naturalHeight || 1), H0 = 270, W0 = H0 * ar, x0 = (200 - W0) / 2, y0 = 250 + 8 - H0, ox = 100, oy = y0 + H0 * ZF, k = 120 / 200;
                g.drawImage(img, (ox + (x0 - ox) * Z) * k, (oy + (y0 - oy) * Z + zDy(Z)) * k, W0 * Z * k, H0 * Z * k);   // 화면과 같게 얼굴을 가운데로
                res(c.toDataURL('image/webp', .85));
            } catch (e) { res(''); } };
            if (img && img.complete && img.naturalWidth) go(); else if (img) { img.onload = go; img.onerror = () => res(''); } else res('');
        });
    }
    /* 💗 수수료 : 하트 계산기 → 빼기 */
    function issueCancel(re) {                                                 // ✋ 수수료를 안 내면 = 이번 발급은 모두 없던 일 (신청서 · 사진 다 지워요 · 도련 12-11)
        ISS.nick = ''; ISS.photo = ''; ISS.tid = ''; RS.suggest = []; GATE.after = null; Z = 1;
        draw(); if (window.showMsg) showMsg(re ? '🪪 재발급을 그만뒀어요' : '🪪 주민증 발급을 그만뒀어요<br><small>적은 신청서와 사진은 지웠어요</small>');
    }
    async function issueFee(re) {
        const n = heartFee();
        if (!(await showAsk(`🪪 주민증 ${re ? '재발급' : '발급'} 수수료는 <b>💗 하트 ${n}개</b>예요<br>수수료를 내고 ${re ? '재발급' : '발급'}할까요?<br><small>안 내면 ${re ? '재발급' : '발급'}이 모두 취소돼요</small>`, '💗 수수료 낼게요', '안 낼게요'))) return issueCancel(re);
        if (!(await heartAsk(n, re ? '🪪 주민증 재발급' : '🪪 주민증 발급'))) return issueCancel(re);
        const r = await heartSpend(n, re ? 'idcard:re' : 'idcard');
        if (!r || !r.ok) { showMsg(heartErrText(r)); return re ? draw() : issuePhoto(false); }
        ISS.tid = r.tid; issuePrint(re);
    }
    /* 🖨 발급 : 처음 = 이때 서버에 닉네임 (안 되면 하트를 돌려주고 신청서로) */
    async function issuePrint(re) {
        wrap(`<div class="is-print"><p class="is-pt">접수됐어요! 주민증을 만들고 있어요 🖨</p><div class="is-printer"><i></i></div><div class="is-bar"><i id="isBar"></i></div></div>`);
        requestAnimationFrame(() => { const b = rq('isBar'); if (b) b.style.width = '100%'; });
        const wait = new Promise(r => setTimeout(r, 2400));
        let r = { ok: true };
        if (!re) { RS.busy = true; try { r = await fbApi('nick', { nick: ISS.nick }); } catch (e) { r = { ok: false, error: 'net', why: srvErrText(e) }; } RS.busy = false; }
        await wait;
        if (!r || !r.ok) {
            if (r && r.error === 'fixed') { nickSet(r.nick); }
            else { if (ISS.tid) heartRefund(ISS.tid); ISS.tid = '';
                RS.suggest = (r && r.error === 'taken' && r.suggest) || [];
                return issueForm(ISS.nick, r && r.error === 'taken' ? '이미 있는 닉네임이에요 · 하트는 돌려드렸어요' : r && r.error === 'rule' ? '사용할 수 없는 닉네임이에요 · 하트는 돌려드렸어요' : r && r.error === 'banned' ? '주민증을 만들 수 없어요' : (r && r.why || '인터넷 연결을 확인해 주세요') + ' · 하트는 돌려드렸어요'); }
        }
        if (ISS.photo) lsSet(PHOTO_K, ISS.photo);
        lsSet(DATE_K, ymd(new Date()));                                         // 🪪 발급일 (👛 지갑 · js/wallet.js)
        if (!re && r.nick) {
            RS.suggest = []; nickSet(r.nick);
            try { await fbSignIn(r.ft, r.nick); } catch (e) { console.warn('🔥 새 출입증:', e); }
            window.dispatchEvent(new CustomEvent('nickset'));
        }
        ISS.tid = ''; issueDone(re);
    }
    const idDay = () => { const d = lsGet(DATE_K, ''); return d ? d.replace(/^(\d+)-0?(\d+)-0?(\d+)$/, '$1. $2. $3.') : ''; };
    /* 🪪 주민증 받기 */
    function issueDone(re) {
        const n = nickNow(), ph = lsGet(PHOTO_K, '');
        wrap(`<div class="is-done"><div class="is-card"><div class="rs-top">🪪 말랑달콤 주민증</div><div class="is-cbody">
                ${ph ? `<img class="is-cph" src="${esc(ph)}" alt="증명사진">` : '<div class="is-cph is-none">🙂</div>'}
                <div class="is-cinfo">${nickHTML(n, 'is-cname')}<span>발급일 ${idDay()}</span></div></div>
                <div class="is-chief">말랑달콤 주민센터장</div><div class="is-seal">말랑<br>달콤</div><div class="is-shine"></div></div>
            <p class="is-pt">🎉 ${re ? '주민증을 다시 받았어요!' : '주민증이 나왔어요!'}</p>
            ${re ? '' : `<p class="rs-note">${esc(n)} 님, <b>말랑달콤 주민</b>이 되신 걸 환영해요!<br>광장에서 만나는 다꾸러들도 모두 같은 말랑달콤 주민이에요. 반갑게 인사해 주세요 ♡</p>`}
            <button type="button" class="btn btn-primary" id="isFin">확인</button></div>`);
        rq('isFin').onclick = () => { const f = GATE.after; GATE.after = null; if (f && !re) { closeResident(); f(); } else draw(); };   // 🪪 모임터 · 스티커 공유에서 왔으면 = 발급 뒤 바로 거기로 (도련 12-11)
    }
    /* 🚨 신고 보내기 (주민센터 민원 · 📞 폰) → 서버 /member action report (report.js) */
    const RP_ERR = { nonick: '그런 닉네임을 찾지 못했어요', self: '나 자신은 신고할 수 없어요', empty: '어떤 일이 있었는지 적어 주세요', many: '오늘은 더 접수할 수 없어요. 내일 다시 해 주세요', banned: '접수할 수 없어요' };
    async function reportSend(o) {
        try { const r = await fbApi('report', Object.assign({ rq: srvRq() }, o)); return r && r.ok ? '' : RP_ERR[r && r.error] || '접수하지 못했어요'; }   // 🚨 rq = 다시 시도해도 한 번만
        catch (e) { return srvErrText(e); }
    }
    /* 🧑‍⚖️ 상대가 있는 민원 = 닉네임 꼭 (도련 12-18 '닉네임을 모르면 해결해 줄 수 없어 · 말만 믿고 처리하면 상대가 억울해요') · 그 밖에 = 안 써도 돼요
       닉네임을 모르면 = 그 자리 🚨 신고 (편지 · 광장 · 폰 · 스티커 공유는 상대가 저절로 붙어요) */
    const minNeedNick = w => w !== '그 밖에';
    function minWhy() {
        const w = (document.querySelector('input[name="rsWhy"]:checked') || {}).value || '그 밖에', n = rq('rsMinNick'); if (!n) return;
        n.placeholder = minNeedNick(w) ? '상대 닉네임 (꼭 써 주세요)' : '누구인지 알면 닉네임 (안 써도 돼요)';
        if (rq('rsMinErr')) rq('rsMinErr').textContent = '';
    }
    async function sendMin() {
        const why = (document.querySelector('input[name="rsWhy"]:checked') || {}).value || '그 밖에', nick = rq('rsMinNick').value.normalize('NFC').trim(), text = rq('rsMinText').value.trim();
        if (minNeedNick(why) && !nick) { rq('rsMinErr').innerHTML = '상대 닉네임을 적어 주세요.<br>닉네임을 모르면 편지 · 광장 · 폰에서 그 자리 🚨 신고를 눌러 주세요.'; rq('rsMinNick').focus(); return; }
        if (!text && why !== '이상한 닉네임') { rq('rsMinErr').textContent = RP_ERR.empty; return; }   // 어떤 일이 있었는지 = 확인할 때 필요해요 (이상한 닉네임은 닉네임이 곧 근거)
        rq('rsMinGo').disabled = true;
        const e = await reportSend({ kind: 'min', why, nick, text });
        if (!rq('rsMinGo')) return;
        rq('rsMinGo').disabled = false;
        if (e) { rq('rsMinErr').textContent = e; return; }
        draw(); showMsg('📮 민원을 받았어요.<br>말랑달콤이 꼭 확인해 볼게요 ♡');
    }
    /* 🚨 까닭 고르기 (📞 폰 · 👭 광장 공용) → 까닭 또는 null */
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
            el = document.createElement('div'); el.id = 'rsPop'; el.className = 'rs-pop rs-room';
            el.innerHTML = `<div class="rs-stage" id="rsStage"></div><div class="rs-tk" id="rsTk"></div><div class="rs-box"><div class="rs-wrap"></div></div><button type="button" class="rs-x" aria-label="나가기">✕</button>`;
            el.querySelector('.rs-x').onclick = closeResident;
            document.body.appendChild(el);
            window.addEventListener('resize', () => { if (!el.hidden) roomPaint(); });
        }
        RS.suggest = []; el.hidden = false; roomPaint(); draw();
        if (typeof fbStart === 'function' && !(typeof FB !== 'undefined' && FB.on)) fbStart();   // 아직 연결 전이면 서버 이름을 받아 와요
    }
    function closeResident() { const el = rq('rsPop'); if (el) el.hidden = true; }
    /* 관리센터가 닉네임을 지웠어요 → 한 번 알려 주기 */
    async function residentGone() {
        if (await showAsk('🪪 닉네임이 말랑달콤 규칙에 맞지 않아 지워졌어요.<br>주민센터에서 새 닉네임을 정해 주세요.', '🏛 주민센터 가기', '나중에')) openResident();
    }
    window.addEventListener('fbauth', () => { const el = rq('rsPop'); if (el && !el.hidden && RS.at === 'tk') draw(); });   // 이름을 받아 오면 단추 글자만 (쓰던 신청서는 그대로)
    /* 🪪 주민증 확인 (도련 12-11 '다른 다꾸러를 만나는 곳은 주민증 필요') : 외출 ▾ 점선 아래 = 🌈 스티커 공유 · 👭 모임터 · 🎉 이벤트 광장
         있으면 = 카드를 '삑!' 찍는 짧은 연출 → 들어가요 · 없으면 = 주민만 들어갈 수 있어요 + 🪪 주민센터로 가기 (발급하면 바로 거기로) */
    const GATE = { after: null, busy: false, ok: {} };   // ok = 방금 확인한 곳 (걸어서 가는 동안 · 도착해서 다시 누를 때 또 '삑' 하지 않게 · 2분)
    const GATE_NAME = { share: '🌈 스티커 공유', meet: () => '👭 ' + TXT.meet, event: '🎉 이벤트 광장' };
    async function residentGate(what, go) {
        if (GATE.busy || typeof go !== 'function') return;
        const nm = typeof GATE_NAME[what] === 'function' ? GATE_NAME[what]() : (GATE_NAME[what] || '여기'), n = nickNow();
        if (!n) {
            if (!(await showAsk(`<b>${esc(nm)}</b>${josaOf(nm, '은', '는')} 주민만 들어갈 수 있어요<br><small>🪪 주민증을 만들면 바로 들어갈 수 있어요</small>`, '🪪 주민센터로 가기', '다음에'))) return;
            GATE.after = go; if (window.closeModal) try { closeModal('moveModal'); } catch (e) {} openResident(); return;
        }
        if (GATE.ok[what] > Date.now()) { go(); return; }
        /* 👭 모임터 = 사람 없는 모임터 맵을 아주 흐리게 + 옅은 분홍 → 안내원 (img/world/gate-guide.webp) 말풍선 '말랑달콤 주민증을 보여주세요' → 👛 지갑이 반짝반짝 (glow) → 지갑 · 주민증 톡 = '삑' PASS → 연결
             (도련 12-19 '주민증 확인이 필요해요 창은 지우고' · 같은 날 '배경을 아주 흐리게 · 핑크톤 · 첨부한 캐릭터가 작게 말풍선으로 · 지갑에 glow 효과가 강했다 약했다') */
        gateHintClose(); try { closeModal('moveModal'); } catch (e) {}
        const meet = what === 'meet' && !!window.openWorld;
        GATE.pend = { what, nm, go: meet ? () => { if (!(window.worldHoldGo && worldHoldGo())) go(); } : go };
        gateStage(meet);
        if (meet) {
            await openWorld({ hold: true });
            const w2 = document.getElementById('worldRoom'); if (w2 && GATE.pend) w2.classList.add('rg-blur');   // 처음 여는 모임터 = 이제 생겼어요
            if (!window.WORLD || !WORLD.on) gateHintClose(true);                  // 🔒 로그인 안내 등으로 못 열었어요
        }
    }
    /* 🪪 주민 전용 확인 연출 = 하나 (도련 12-19 '주민전용 연출은 방금 만든 거로 통일' · 👭 모임터 · 🌈 스티커 공유 · 🎉 이벤트 광장)
         뒤 화면을 아주 흐리게 + 옅은 분홍 · 안내원 (img/world/gate-guide.webp) 말풍선 '말랑달콤 주민증을 보여주세요' · 👛 지갑 반짝반짝 (glow) → 지갑 · 주민증 톡 = '삑' PASS → 들어가요
         · 👭 모임터 = 뒤에 사람 없는 모임터 맵 (연결 전) · 그 밖 = 지금 화면 그대로 흐리게 · [다음에] = 모임터는 방으로 · 그 밖은 그 자리 (예전 '주민증 확인이 필요해요' 창은 지웠어요) */
    function gateStage(meet) {
        document.body.classList.add('rg-wait', 'rg-glow');                       // 👛 지갑 반짝반짝 (css/world.css rgGlow)
        if (meet) { const wr = document.getElementById('worldRoom'); if (wr) wr.classList.add('rg-blur'); }
        const el = document.createElement('div'); el.id = 'rgMeet'; el.className = 'rg-meet' + (meet ? '' : ' rg-bd');
        el.innerHTML = `<div class="rg-guide"><div class="rg-say">말랑달콤 주민증을 보여주세요</div><img src="img/world/gate-guide.webp?v=61aece8012" alt="안내원" draggable="false"></div><button type="button" class="rg-later" id="rgMeetNo">다음에</button>`;
        document.body.appendChild(el);
        el.querySelector('#rgMeetNo').onclick = () => { gateHintClose(true); if (meet) { if (window.deskGoRoom) deskGoRoom(); else if (window.closeWorld) closeWorld(); } };
    }
    function gateHintClose(cancel) {
        const h = document.getElementById('rgHint'); if (h) h.remove();
        const m = document.getElementById('rgMeet'); if (m) m.remove();        // 👭 모임터 안내원 · 흐림 · 분홍
        const w = document.getElementById('worldRoom'); if (w) w.classList.remove('rg-blur');
        document.body.classList.remove('rg-wait', 'rg-glow'); if (cancel) GATE.pend = null;
    }
    const gatePending = () => !!GATE.pend;
    function gateCancel(what) { if (GATE.pend && (!what || GATE.pend.what === what)) gateHintClose(true); }   // 👭 모임터를 주민증 없이 나가요 (js/world.js closeWorld)
    /* 👛 지갑에서 주민증을 톡 = 확인 연출 (진짜 주민증이 단말기에 '삑' → PASS) → 들어가요 */
    async function gatePass() {
        const p = GATE.pend; if (!p || GATE.busy) return; GATE.busy = true; gateHintClose();
        const card = window.walletIdCard ? walletIdCard(true) : `<div class="wl-id wl-id-big"><b>${esc(nickNow())}</b></div>`;
        const el = document.createElement('div'); el.className = 'rg-dim';
        el.innerHTML = `<div class="rg-stage"><div class="rg-card2">${card}</div><div class="rg-reader2"><i class="rg-led"></i><span>주민 확인</span></div><div class="rg-pass">PASS</div><small>${esc(p.nm)}</small></div>`;
        document.body.appendChild(el);
        setTimeout(() => el.classList.add('rg-tap'), 400);
        setTimeout(() => el.classList.add('rg-ok'), 1100);
        await new Promise(r => setTimeout(r, 2100));
        el.classList.add('rg-out'); setTimeout(() => el.remove(), 250);
        GATE.busy = false; GATE.pend = null; GATE.ok[p.what] = Date.now() + 120000;
        p.go();
    }
    /* 점선 이름표 : 주민증 없음 = '🪪 주민증 필요' (톡 = 주민센터) · 있음 = '🪪 주민 전용' */
    function mvNeedPaint() { const b = document.getElementById('mvNeed'); if (!b) return; const on = !!nickNow(); b.textContent = on ? '🪪 주민 전용' : '🪪 주민증 필요'; b.classList.toggle('on', on); }
    function mvNeedTap() { if (nickNow()) { if (window.showMsg) showMsg('🪪 점선 아래는 다른 다꾸러와 함께하는 곳이에요<br><small>주민증이 있어서 바로 들어갈 수 있어요</small>'); return; } try { closeModal('moveModal'); } catch (e) {} openResident(); }
    window.addEventListener('nickset', mvNeedPaint);
    window.residentGate = residentGate; window.residentGatePending = gatePending; window.residentGatePass = gatePass; window.residentGateCancel = gateCancel; window.mvNeedPaint = mvNeedPaint; window.mvNeedTap = mvNeedTap;
    window.openResident = openResident; window.closeResident = closeResident; window.residentGone = residentGone; window.nickHTML = nickHTML; window.idDay = idDay; window.reportPick = reportPick; window.reportSend = reportSend;
})();

/* 이 파일을 끝까지 문제없이 읽었다는 표시 */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['resident'] = true;
