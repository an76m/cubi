/* 말랑달콤 다이어리 - js/stopgame.js
   ⏱️ 10초 맞추기 장소 (도련 12-09 '일단 장소쪽에 버튼 하나 만들어서 추가') : 스톱워치를 10.00 에 딱 멈추기
   - 장소 창 → ⏱️ 10초 맞추기 → 화면 가득 (오른쪽 위 장소) · placeIn('cal-on', 'stop-on') · js/desk.js deskHere 'stop' · deskLeave
   - 재기 = 손가락이 닿는 순간 (pointerdown · 떼는 순간 X) 의 시각 · 화면이 늦게 바뀌어도 손해 없어요 · ⌨ 스페이스도
   - 딱 10.00 = 대박 · 9.95~10.05 = 아깝다 · 그 밖 = 다시 · 3초 뒤 숫자 숨기기 (어려움)
   - 기록은 이 창 메모리만 (나가면 처음부터) · 💗 하트 · 보상은 아직 없어요 (도련이 정하면 js/heart.js HEART_PRICE.play 에 한 줄) */
(function () {
    const sg$ = id => document.getElementById(id);
    const S = { on: false, t0: 0, raf: 0, tries: 0, near: 0, hit: 0 };
    const fmt = ms => { const c = Math.floor(ms / 10), s = Math.floor(c / 100), cc = c % 100; return String(s).padStart(2, '0') + '.' + String(cc).padStart(2, '0'); };
    const sgOn = () => !!(sg$('stopRoom') && sg$('stopRoom').classList.contains('show'));

    function build() {
        const el = document.createElement('div'); el.id = 'stopRoom'; el.className = 'stop-room';
        el.innerHTML = `<button type="button" class="stop-go desk-shop-go" onclick="deskMoveOpen()">${TXT.out}</button>
            <div class="sg-wrap">
              <h2 class="sg-h">⏱️ 10초 딱 맞추기</h2>
              <p class="sg-sub">10.00에서 딱 멈춰 보세요!</p>
              <div class="sg-watch"><i class="sg-crown"></i><div class="sg-face"><i class="sg-ring"></i><span class="sg-goal">목표 10.00</span><b class="sg-num" id="sgNum">00.00</b><span class="sg-verdict" id="sgVerdict"></span></div></div>
              <button type="button" class="sg-btn" id="sgBtn">시작</button>
              <label class="sg-opt"><input type="checkbox" id="sgBlind"> 3초 뒤 숫자 숨기기 (어려움)</label>
              <div class="sg-board"><b class="sg-bh">🎯 내 기록</b>
                <div class="sg-stats"><div><b id="sgTry">0</b>도전</div><div><b id="sgNear">0</b>아깝다 (±0.05)</div><div><b id="sgHit">0</b>딱 10.00</div></div>
                <div class="sg-hist" id="sgHist"></div></div>
            </div><div class="sg-burst" id="sgBurst"></div>`;
        document.body.appendChild(el);
        sg$('sgBtn').addEventListener('pointerdown', e => { e.preventDefault(); press(performance.now()); });
        return el;
    }
    function press(at) { if (S.on) stop(at); else start(); }
    function tick() { const ms = performance.now() - S.t0; const n = sg$('sgNum'); n.textContent = fmt(ms); n.classList.toggle('hide', sg$('sgBlind').checked && ms > 3000); S.raf = requestAnimationFrame(tick); }
    function start() {
        S.on = true; S.t0 = performance.now();
        sg$('sgNum').className = 'sg-num'; sg$('sgVerdict').textContent = '';
        const b = sg$('sgBtn'); b.textContent = '멈춰!'; b.classList.add('stop');
        tick();
    }
    function stop(at) {
        S.on = false; cancelAnimationFrame(S.raf);
        const c = Math.floor((at - S.t0) / 10), txt = fmt(at - S.t0), d = Math.abs(c - 1000), n = sg$('sgNum');
        n.textContent = txt; n.className = 'sg-num';
        let v, cls = '';
        if (d === 0) { v = '🎉 대박! 딱 10.00!'; cls = 'hit'; S.hit++; burst(); }
        else if (d <= 5) { v = `😆 아깝다! ${c < 1000 ? '-' : '+'}0.0${d}`; cls = 'near'; S.near++; }
        else v = `${c < 1000 ? '조금 빨랐어요' : '조금 늦었어요'} (${((c - 1000) / 100).toFixed(2)})`;
        void n.offsetWidth; if (cls) n.classList.add(cls);
        sg$('sgVerdict').textContent = v; S.tries++;
        sg$('sgTry').textContent = S.tries; sg$('sgNear').textContent = S.near; sg$('sgHit').textContent = S.hit;
        const h = document.createElement('span'); h.textContent = txt; if (cls) h.className = cls;
        const H = sg$('sgHist'); H.prepend(h); while (H.children.length > 12) H.lastChild.remove();
        const b = sg$('sgBtn'); b.textContent = '다시'; b.classList.remove('stop');
        if (window.buzz) buzz(cls === 'hit' ? [60, 40, 120] : 10);
    }
    function burst() {
        const b = sg$('sgBurst'), C = ['#ff9bb9', '#ffd166', '#9be7c4', '#b7a6ff', '#ff6f91'];
        for (let i = 0; i < 40; i++) {
            const e = document.createElement('i'), a = Math.random() * 6.28, r = 150 + Math.random() * 220;
            e.style.background = C[i % 5]; e.style.setProperty('--x', Math.cos(a) * r + 'px'); e.style.setProperty('--y', Math.sin(a) * r + 'px');
            b.appendChild(e); setTimeout(() => e.remove(), 1200);
        }
    }
    function reset() {
        cancelAnimationFrame(S.raf); Object.assign(S, { on: false, tries: 0, near: 0, hit: 0 });
        ['sgTry', 'sgNear', 'sgHit'].forEach(id => { sg$(id).textContent = '0'; });
        sg$('sgHist').innerHTML = ''; sg$('sgNum').textContent = '00.00'; sg$('sgNum').className = 'sg-num'; sg$('sgVerdict').textContent = '';
        const b = sg$('sgBtn'); b.textContent = '시작'; b.classList.remove('stop');
    }
    addEventListener('keydown', e => { if (!sgOn() || e.code !== 'Space' || e.repeat || document.querySelector('.modal[style*="flex"]')) return; e.preventDefault(); press(performance.now()); });

    function openStopRoom() {
        if (window.deskLeave) deskLeave();
        const el = sg$('stopRoom') || build();
        reset(); el.classList.add('show'); placeIn('cal-on', 'stop-on');
    }
    function closeStopRoom() {
        const el = sg$('stopRoom'); if (!el || !el.classList.contains('show')) return;
        cancelAnimationFrame(S.raf); S.on = false;
        el.classList.remove('show'); placeOut('cal-on', 'stop-on');
    }
    placeAdd({ on: sgOn, fit: () => {}, close: closeStopRoom });
    window.openStopRoom = openStopRoom; window.closeStopRoom = closeStopRoom;
})();

/* 이 파일을 끝까지 문제없이 읽었다는 표시 */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['stopgame'] = true;
