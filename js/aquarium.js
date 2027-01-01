/* 말랑달콤 다이어리 - js/aquarium.js
   🐠 수족관 (도련 12-08 '거실어항 → 수족관 · 수족관에서 받아 와서 책상 어항에서 키우기 · 밥 · 물 갈기 · 기계 · 새끼 · 자라고 · 잘못 키우면 죽기도' · 첫 판 = 보면서 고쳐요)
   쓰는 부품 : deskitem · deskmenu · deskown · app · deskview
   - 🏪 장소 '수족관' (이동 창 칸 · data-place="aqua") = 물고기 · 먹이 · 기계 받기 (무료) → 고른 책상 어항에 바로 들어가요
   - 🐟 어항 = 책상 소품 종류 '어항' (또는 3D 보기가 있는 소품) · 키우는 기록 = 그 소품 o.aq (소품 목록 diary_desk_own · 🎨 꾸미기 cs 와 같은 곳 · dkPersist) · 💤 읽기 · 쓰기 전에 늘 deskOwnReady (목록을 아직 안 읽었으면 먼저)
       o.aq = { t: 마지막 계산 시각, dirt: 물 더러움 0~100, food: 먹이 횟수, mc: { 기계: 1 켬 · 0 끔 (없으면 안 달림) }, fish: [{ i, k: 종, sx: 'm' | 'f', g: 자란 날, hp, ful: 배부름 }],
                gone: [{ k, sx, b, d, why }] (🪦 떠난 물고기 = 지우지 않고 남겨요), br: { 종: 마지막으로 새끼 낳은 시각 }, log: [{ t, m }], seen: 마지막으로 본 시각 }
   - ⏱ 시간 = 앱을 안 켜도 흘러요 : 열 때 aqTick 이 지난 시간을 한 시간씩 (최대 90일) 계산 = 배고픔 · 물 더러움 · 건강 · 자라기 · 새끼 · 떠나기 · 자동 먹이통
   - 🧊 톡 = 3D 크게 보기 (js/deskview.js dvOpen 의 side) + 아래 돌보기 판 (밥 · 물 갈기 · 기계 · 물고기) · 3D 창(상품 3D.html)과 말 : aq-state (지금 모습) · aq-feed (먹이 떨어뜨리기) · aq-tap (물 톡 = 밥 주기)
   - 종 이름 키 (neon · betta …) = 상품 3D.html 의 물고기 모양 이름과 같아요 */
(function () {
    const H = 3600000, DAY = 24 * H, CAP = 24, SPAN = 90 * DAY, FOOD_ADD = 20, FOOD_MAX = 99;
    const AQ_FISH = {
        neon: { n: '네온테트라', ic: '🐟', d: '여럿이 무리 지어 헤엄쳐요', adult: 4, warm: 1, brood: [2, 4] },
        betta: { n: '베타', ic: '🐠', d: '긴 지느러미가 하늘하늘', adult: 5, warm: 1, brood: [1, 3] },
        clown: { n: '흰동가리', ic: '🐠', d: '주황 줄무늬 씩씩이', adult: 6, warm: 1, brood: [1, 3] },
        tang: { n: '노랑탱', ic: '🐡', d: '납작하고 노란 물고기', adult: 7, warm: 1, brood: [1, 2] },
        angel: { n: '엔젤피시', ic: '🐠', d: '줄무늬가 멋진 큰 물고기', adult: 7, warm: 1, brood: [1, 2] },
        cory: { n: '코리도라스', ic: '🐟', d: '바닥 청소부 · 물이 덜 더러워져요', adult: 5, warm: 0, brood: [1, 3], clean: 1 }
    };
    const AQ_MC = {
        filter: { n: '여과기', ic: '🌀', d: '물이 천천히 더러워져요' },
        heater: { n: '히터', ic: '🌡️', d: '따뜻한 물 · 열대어가 건강해요' },
        air: { n: '기포기', ic: '🫧', d: '여럿 키울 때 숨쉬기 편해요' },
        light: { n: '조명', ic: '💡', d: '새끼가 더 빨리 자라요' },
        feeder: { n: '자동 먹이통', ic: '🍽️', d: '배고프면 먹이를 줘요 (먹이가 있어야 해요)' }
    };
    const aq$ = id => document.getElementById(id);
    const rnd = ([a, b]) => a + Math.floor(Math.random() * (b - a + 1));
    const sayMsg = m => { if (window.showMsg) showMsg(m); };

    /* ---------- 🐟 어항 찾기 · 기록 ---------- */
    const tanks = () => window.dkTanks ? dkTanks() : [];
    function aqOf(o) {
        let a = o.aq; if (!a || typeof a !== 'object') a = o.aq = { t: Date.now(), dirt: 0, food: 10, mc: {}, fish: [], gone: [], log: [] };
        if (!a.mc || typeof a.mc !== 'object') a.mc = {}; ['fish', 'gone', 'log'].forEach(k => { if (!Array.isArray(a[k])) a[k] = []; });
        a.dirt = +a.dirt || 0; a.food = +a.food || 0; if (!a.t) a.t = Date.now();
        return a;
    }
    window.aqSample = o => { const a = aqOf(o); Object.keys(AQ_FISH).slice(0, 2).forEach((k, i) => a.fish.push(newFish(k, i ? 'f' : 'm', AQ_FISH[k].adult))); };   // 🏪 적용해보기 = 물고기 두 마리를 넣어 둬요 (js/desktry.js)
    const keep = o => { if (window.dkPersist) dkPersist(o); };
    const ownReady = async () => { if (!window.deskOwnReady) return true; try { return !!(await deskOwnReady()); } catch (e) { return false; } };   // 💤 가진 소품 목록 먼저 (js/desk.js)
    const noList = () => sayMsg('🐠 어항 기록을 읽지 못했어요.<br>인터넷 연결을 확인한 뒤 다시 해 주세요.');
    const newFish = (k, sx, g) => ({ i: Math.random().toString(36).slice(2, 8), k, sx, g: g || 0, hp: 100, ful: 80 });
    const stage = f => { const A = (AQ_FISH[f.k] || {}).adult || 5; return f.g < A * .4 ? '치어' : f.g < A ? '어린 물고기' : '어른'; };
    const grown = f => Math.min(1, f.g / ((AQ_FISH[f.k] || {}).adult || 5));
    const fname = k => (AQ_FISH[k] || {}).n || '물고기';
    function aqLog(a, m, t) { a.log.push({ t: t || Date.now(), m }); if (a.log.length > 40) a.log.splice(0, a.log.length - 40); }

    /* ---------- ⏱ 시간 흐르기 (지난 시간을 한 시간씩) ---------- */
    function aqTick(a, now) {
        now = now || Date.now();
        let t = Math.max(a.t || now, now - SPAN), fed = 0;
        const on = k => a.mc[k] === 1;
        while (now - t > 1000) {
            const dt = Math.min(H, now - t), h = dt / H; t += dt;
            const L = a.fish;
            if (on('feeder') && a.food > 0 && L.some(f => f.ful < 40)) { a.food--; fed++; L.forEach(f => { f.ful = Math.min(100, f.ful + 55); }); }   // 🍽️ 자동 먹이통
            const cl = L.filter(f => (AQ_FISH[f.k] || {}).clean).length;
            a.dirt = Math.min(100, a.dirt + Math.max(.05, .25 + .06 * L.length - .05 * cl) * (on('filter') ? .35 : 1) * h);   // 💧 물 더러워짐 (🌀 여과기 = 천천히)
            for (const f of L) {
                const S = AQ_FISH[f.k] || {};
                f.ful = Math.max(0, f.ful - 2.8 * h);                              // 🍤 하루 반이면 배가 다 꺼져요
                f.g += h / 24 * (on('light') ? 1.3 : 1);                           // 🌱 자라기 (💡 조명 = 더 빨리)
                const hurt = { '배가 고파서': f.ful <= 0 ? 3 : 0, '물이 더러워서': a.dirt > 60 ? (a.dirt - 60) * .04 : 0, '물이 차가워서': S.warm && !on('heater') ? .15 : 0, '숨이 차서': L.length > 8 && !on('air') ? .25 : 0 };
                const sum = Object.values(hurt).reduce((x, y) => x + y, 0);
                if (sum) { f.hp -= sum * h; f.why = Object.keys(hurt).reduce((x, y) => hurt[y] > hurt[x] ? y : x); }
                else if (f.ful > 25 && a.dirt < 50) f.hp = Math.min(100, f.hp + .8 * h);
            }
            for (let i = L.length; i--;) if (L[i].hp <= 0) {                     // 🪦 떠나요 (기록은 남겨요)
                const f = L.splice(i, 1)[0]; a.gone.push({ k: f.k, sx: f.sx, d: t, why: f.why || '' });
                aqLog(a, `🪦 ${fname(f.k)} 한 마리가 ${f.why || '아파서'} 떠났어요`, t);
            }
            if (L.length < CAP && a.dirt < 40) for (const k of new Set(L.map(f => f.k))) {   // 🐣 새끼 (어른 암수 · 건강 · 배부름 · 맑은 물 · 열대어는 히터)
                const S = AQ_FISH[k]; if (!S || (S.warm && !on('heater'))) continue;
                if (t - ((a.br || {})[k] || 0) < 3 * DAY) continue;
                const ok = f => f.k === k && f.g >= S.adult && f.hp > 70 && f.ful > 40;
                if (!L.some(f => ok(f) && f.sx === 'm') || !L.some(f => ok(f) && f.sx === 'f')) continue;
                if (Math.random() > h / 36) continue;                              // 평균 하루 반에 한 번
                const c = Math.min(CAP - L.length, rnd(S.brood)); if (c <= 0) continue;
                for (let j = 0; j < c; j++) L.push(newFish(k, Math.random() < .5 ? 'm' : 'f', 0));
                (a.br = a.br || {})[k] = t; aqLog(a, `🐣 ${S.n} 새끼 ${c}마리가 태어났어요`, t);
            }
        }
        if (fed) aqLog(a, `🍽️ 자동 먹이통이 ${fed}번 먹이를 줬어요`, now);
        a.t = now;
    }

    /* ---------- 🍤 돌보기 ---------- */
    function aqFeed(a) {
        if (!a.fish.length) return '어항에 물고기가 없어요';
        if (a.food <= 0) return '먹이가 없어요 · 🐠 수족관에서 받아 오세요';
        const full = a.fish.reduce((s, f) => s + f.ful, 0) / a.fish.length > 80;
        a.food--; a.fish.forEach(f => { f.ful = Math.min(100, f.ful + 55); });
        if (full) { a.dirt = Math.min(100, a.dirt + 6); return '🍤 배부른데 또 줬어요 · 남은 먹이로 물이 조금 더러워졌어요'; }
        return '🍤 냠냠! 맛있게 먹었어요';
    }
    function aqWater(a) { const was = a.dirt; a.dirt = Math.max(0, a.dirt - 70); return was < 5 ? '💧 물이 이미 깨끗해요' : '💧 물을 갈았어요 · 맑아졌어요'; }

    /* ---------- 🧊 3D 크게 보기 + 돌보기 판 (책상 어항 톡 · js/desktouch.js dkItemTap) ---------- */
    let V = null;
    function state3d(a) {
        return { t: 'aq-state', fish: a.fish.map(f => ({ i: f.i, k: f.k, s: +(.85 * (.35 + .65 * grown(f))).toFixed(3), sick: f.hp < 35 })), dirt: Math.round(a.dirt), mc: Object.assign({}, a.mc), food: a.food };
    }
    function panHtml() {
        return `<div class="aq-pan" id="aqPan"><div class="aq-say" id="aqSay"></div>
            <div class="aq-st" id="aqSt"></div>
            <div class="aq-acts"><button type="button" data-a="feed">🍤 밥 주기</button><button type="button" data-a="water">💧 물 갈기</button><button type="button" data-a="mc">⚙ 기계</button><button type="button" data-a="list">🐟 물고기</button><button type="button" data-a="gone">🪦</button></div>
            <div class="aq-more" id="aqMore" hidden></div></div>`;
    }
    const vo = () => V && window.dkItem ? dkItem(V.u) : null;             // 지금 그 어항 (목록을 다시 읽으면 새 것)
    function panPaint() {
        const o = vo(); if (!o) return; const a = aqOf(o), st = aq$('aqSt'); if (!st) return;
        const clean = Math.round(100 - a.dirt), hung = a.fish.length ? Math.round(a.fish.reduce((s, f) => s + f.ful, 0) / a.fish.length) : 0;
        st.innerHTML = `<span>💧 물 <i class="aq-bar ${clean < 40 ? 'bad' : ''}"><b style="width:${clean}%"></b></i></span>
            <span>🍤 배부름 <i class="aq-bar ${a.fish.length && hung < 30 ? 'bad' : ''}"><b style="width:${hung}%"></b></i></span>
            <span>🍤 먹이 <b>${a.food}</b></span><span>🐟 <b>${a.fish.length}</b>마리</span>`;
        if (V.more) more(V.more, true);
    }
    function say(m) { const s = aq$('aqSay'); if (!s) return; s.textContent = m; s.classList.remove('on'); void s.offsetWidth; s.classList.add('on'); clearTimeout(say.t); say.t = setTimeout(() => s.classList.remove('on'), 2600); }
    function more(w, keepOpen) {
        const m = aq$('aqMore'); if (!m || !V) return;
        if (!keepOpen && V.more === w) { V.more = null; m.hidden = true; return; }
        const o = vo(); if (!o) return; V.more = w; m.hidden = false; const a = aqOf(o);
        if (w === 'mc') {
            const have = Object.keys(AQ_MC).filter(k => k in a.mc);
            m.innerHTML = have.length ? have.map(k => `<button type="button" class="aq-mc ${a.mc[k] === 1 ? 'on' : ''}" data-mc="${k}">${AQ_MC[k].ic} ${AQ_MC[k].n}<small>${a.mc[k] === 1 ? '켜짐' : '꺼짐'}</small></button>`).join('') : '<p>달린 기계가 없어요 · 🐠 수족관에서 받아 오세요</p>';
        } else if (w === 'list') {
            m.innerHTML = a.fish.length ? a.fish.map(f => `<div class="aq-f"><b>${(AQ_FISH[f.k] || {}).ic || '🐟'} ${fname(f.k)} ${f.sx === 'm' ? '♂' : '♀'}</b><small>${stage(f)}</small>
                <i class="aq-bar sm ${f.hp < 35 ? 'bad' : ''}" title="건강"><b style="width:${Math.max(0, Math.round(f.hp))}%"></b></i><i class="aq-bar sm ${f.ful < 25 ? 'bad' : ''}" title="배부름"><b style="width:${Math.round(f.ful)}%"></b></i></div>`).join('') + '<p class="aq-lg">막대 = ❤️ 건강 · 🍤 배부름</p>' : '<p>물고기가 없어요 · 🐠 수족관에서 받아 오세요</p>';
        } else if (w === 'gone') {
            const L = a.gone.slice(-30).reverse();
            m.innerHTML = L.length ? '<p>🪦 떠난 물고기 (기억해요)</p>' + L.map(g => `<div class="aq-f"><b>${fname(g.k)} ${g.sx === 'm' ? '♂' : '♀'}</b><small>${new Date(g.d).toLocaleDateString('ko-KR', { month: 'numeric', day: 'numeric' })} · ${g.why || ''}</small></div>`).join('') : '<p>아직 떠난 물고기가 없어요</p>';
        }
    }
    function act(w) {
        const o = vo(); if (!o) return; const a = aqOf(o);
        aqTick(a);
        if (w === 'feed') { const m = aqFeed(a); say(m); if (/냠냠|또 줬/.test(m)) V.send({ t: 'aq-feed' }); }
        else if (w === 'water') say(aqWater(a));
        else { more(w); return; }
        keep(o); V.send(state3d(a)); panPaint();
    }
    function aqView(el, v) {
        if (!window.dvOpen || !window.dkItem) return false;
        const u = el.dataset.u;
        ownReady().then(ok => {
            if (!ok) { noList(); return; }
            const e2 = el.isConnected ? el : dkElOf(u);   // 목록을 읽으면 책상을 다시 그려요
            if (e2) aqView0(e2, v, u);
        });
        return true;
    }
    function aqView0(el, v, u) {
        const o = dkItem(u); if (!o) return;
        const a = aqOf(o); aqTick(a);
        const news = a.log.filter(x => x.t > (a.seen || 0)).map(x => x.m); a.seen = Date.now(); keep(o);
        dvOpen(v, el, {
            ready: send => { V = { u, send, more: null }; send(state3d(aqOf(dkItem(u) || o))); },
            mount: ov => {
                ov.insertAdjacentHTML('beforeend', panHtml());
                const p = ov.querySelector('.aq-pan');
                p.addEventListener('click', e => {
                    const b = e.target.closest('button'); if (!b) return;
                    if (b.dataset.a) act(b.dataset.a);
                    else if (b.dataset.mc) { const O = vo(); if (!O) return; const A = aqOf(O); aqTick(A); A.mc[b.dataset.mc] = A.mc[b.dataset.mc] === 1 ? 0 : 1; keep(O); V.send(state3d(A)); panPaint(); }
                });
                panPaint();
                if (news.length) say(news.slice(-3).join(' · ')); else if (!a.fish.length) say('🐠 수족관에서 물고기를 받아 오세요');
                V.iv = setInterval(() => { const O = vo(); if (!O) return; const A = aqOf(O); aqTick(A); V.send(state3d(A)); panPaint(); }, 60000);
            },
            msg: d => { if (d.t === 'aq-tap') act('feed'); },
            close: () => { if (V) { clearInterval(V.iv); const O = vo(); if (O) { aqTick(aqOf(O)); keep(O); } } V = null; }
        });
        return true;
    }

    /* ---------- 🏪 장소 '수족관' (받기) ---------- */
    const AQR = { u: null };
    const aqrOn = () => !!aq$('aquaRoom') && aq$('aquaRoom').classList.contains('show');
    function curTank() { const T = tanks(); let o = T.find(x => x.u === AQR.u); if (!o) { o = T[0] || null; AQR.u = o ? o.u : null; } return o; }
    function card(ic, n, d, btn, data, off) { return `<div class="aq-card"><div class="aq-ic">${ic}</div><b>${n}</b><small>${d}</small><button type="button" ${data}${off ? ' disabled' : ''}>${btn}</button></div>`; }
    function aqrPaint() {
        const el = aq$('aquaRoom'); if (!el) return;
        const T = AQR.ok ? tanks() : [], o = AQR.ok ? curTank() : null, a = o ? aqOf(o) : null;
        if (a) aqTick(a);
        el.querySelector('.aq-tanks').innerHTML = T.length ? '<span>넣을 어항</span>' + T.map((x, i) => `<button type="button" class="${x.u === AQR.u ? 'on' : ''}" data-tank="${x.u}">🐠 ${htmlEsc((window.dkCat && (dkCat(x.id) || {}).name) || '어항')}${T.length > 1 ? ' ' + (i + 1) : ''}</button>`).join('')
            : `<span class="aq-none">${AQR.ok ? '🐠 책상에 어항이 없어요 · 어항이 있어야 받을 수 있어요' : '⏳ 어항을 찾고 있어요'}</span>`;
        const cnt = k => a ? a.fish.filter(f => f.k === k) : [];
        el.querySelector('[data-s="fish"]').innerHTML = Object.keys(AQ_FISH).map(k => { const c = cnt(k), m = c.filter(f => f.sx === 'm').length;
            return card(AQ_FISH[k].ic, AQ_FISH[k].n, AQ_FISH[k].d + (c.length ? `<br>우리 어항 ♂${m} ♀${c.length - m}` : ''), a && a.fish.length >= CAP ? '어항이 가득' : '🧺 한 마리 받기', `data-fish="${k}"`, !a || a.fish.length >= CAP); }).join('');
        el.querySelector('[data-s="food"]').innerHTML = card('🍤', '물고기 먹이', `한 번 받으면 ${FOOD_ADD}번 줄 수 있어요` + (a ? `<br>지금 ${a.food}번` : ''), a && a.food >= FOOD_MAX ? '먹이가 가득' : '🧺 받기', 'data-food="1"', !a || a.food >= FOOD_MAX);
        el.querySelector('[data-s="mc"]').innerHTML = Object.keys(AQ_MC).map(k => card(AQ_MC[k].ic, AQ_MC[k].n, AQ_MC[k].d, a && k in a.mc ? '✅ 달려 있어요' : '🧺 받아서 달기', `data-mc="${k}"`, !a || k in a.mc)).join('');
    }
    function aqrTake(b) {
        const o = AQR.ok ? curTank() : null; if (!o) return;
        if (window.shopTryOn && shopTryOn()) { sayMsg('🏪 상품점 시연 중에는 저장되지 않아요.'); return; }
        const a = aqOf(o); aqTick(a); let m = '';
        if (b.dataset.fish) {
            const k = b.dataset.fish; if (a.fish.length >= CAP) return;
            const same = a.fish.filter(f => f.k === k), males = same.filter(f => f.sx === 'm').length;
            a.fish.push(newFish(k, males <= same.length - males ? 'm' : 'f', AQ_FISH[k].adult));   // 암수를 번갈아 · 다 큰 물고기로
            m = `${AQ_FISH[k].ic} ${AQ_FISH[k].n}를 어항에 넣었어요`; aqLog(a, `🧺 ${AQ_FISH[k].n} 한 마리를 데려왔어요`);
        } else if (b.dataset.food) { a.food = Math.min(FOOD_MAX, a.food + FOOD_ADD); m = `🍤 먹이를 받았어요 (${a.food}번)`; }
        else if (b.dataset.mc) { const k = b.dataset.mc; if (k in a.mc) return; a.mc[k] = 1; m = `${AQ_MC[k].ic} ${AQ_MC[k].n}를 어항에 달았어요`; }
        a.seen = Date.now(); keep(o); aqrPaint();
        const t = aq$('aquaRoom').querySelector('.aq-toast'); t.textContent = m; t.classList.remove('on'); void t.offsetWidth; t.classList.add('on');
    }
    function aqrBuild() {
        let el = aq$('aquaRoom'); if (el) return el;
        el = document.createElement('div'); el.id = 'aquaRoom'; el.className = 'aq-room';
        let bub = ''; for (let i = 0; i < 26; i++) bub += `<i style="left:${(Math.random() * 100).toFixed(1)}%;--d:${(6 + Math.random() * 8).toFixed(1)}s;--l:-${(Math.random() * 14).toFixed(1)}s;--s:${(6 + Math.random() * 14).toFixed(0)}px"></i>`;
        el.innerHTML = `<div class="aq-sea">${bub}</div>
            <div class="aq-in"><div class="aq-ttl">🐠 수족관<small>받아 가서 책상 어항에서 키워요 · 밥 · 물 갈기를 잊지 마세요</small></div>
            <div class="aq-tanks"></div>
            <h3>🐟 물고기</h3><div class="aq-cards" data-s="fish"></div>
            <h3>🍤 먹이</h3><div class="aq-cards" data-s="food"></div>
            <h3>⚙ 기계</h3><div class="aq-cards" data-s="mc"></div>
            <p class="aq-tip">책상 위 어항을 톡 = 크게 보며 돌보기 · 앱을 꺼 둬도 시간은 흘러요</p></div>
            <div class="aq-toast"></div>
            ${outMenuHtml('aq-go')}`;
        document.body.appendChild(el);
        el.addEventListener('click', e => {
            const b = e.target.closest('button'); if (!b || b.disabled) return;
            if (b.dataset.tank) { AQR.u = b.dataset.tank; aqrPaint(); return; }
            if (b.dataset.fish || b.dataset.food || b.dataset.mc) aqrTake(b);
        });
        return el;
    }
    async function openAquaRoom() {
        if (window.deskLeave) deskLeave();
        const el = aqrBuild(); AQR.ok = false; aqrPaint(); el.classList.add('show'); placeIn('cal-on', 'aqua-on');
        AQR.ok = await ownReady(); if (!AQR.ok) noList(); if (aqrOn()) aqrPaint();   // 💤 가진 소품 목록을 읽은 뒤 받을 수 있어요
    }
    function closeAquaRoom() { const el = aq$('aquaRoom'); if (!el || !el.classList.contains('show')) return; el.classList.remove('show'); placeOut('cal-on', 'aqua-on'); }
    placeAdd({ on: aqrOn, fit: () => {}, close: closeAquaRoom });

    window.openAquaRoom = openAquaRoom; window.closeAquaRoom = closeAquaRoom; window.aqView = aqView;
    window.aqTest = { aqOf, aqTick, aqFeed, aqWater, AQ_FISH, AQ_MC, state3d };   // 🧪 시험용
})();

/* 이 파일을 끝까지 문제없이 읽었다는 표시 */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['aquarium'] = true;
