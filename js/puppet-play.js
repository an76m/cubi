/* 말랑달콤 다이어리 - js/puppet-play.js
   ▶ 인형극 공연하기
   쓰는 부품 : puppet-data · puppet · ritual */

        /* =====================================================================
           ▶ 공연 : 막 열림 → 제목 → 장면 · 대사 → 끝 → 막 닫힘
           ===================================================================== */
        function psSteps(show, from) {                         // [{ sc, li }] (li = -1 : 대사 없는 장면)
            const out = [];
            show.scenes.forEach((s, i) => { if (i < from) return; if (!s.lines.length) out.push({ sc: i, li: -1 }); else s.lines.forEach((l, j) => out.push({ sc: i, li: j })); });
            return out;
        }
        function psTone(f, d, v) { try { if (typeof ritTone === 'function') ritTone(f, d, v, 'triangle'); } catch (e) {} }
        async function psPlay(from, fromList) {
            if (!PS.show) return;
            psBuild();
            const steps = psSteps(PS.show, from || 0);
            PS.play = { steps, i: -1, timer: 0, typing: 0, paused: false, sc: -1, fromList: !!fromList, ended: false };
            const P = pzq('psPlay'); P.hidden = false; document.body.classList.add('fc-lock');
            pzq('psPStage').innerHTML = ''; pzq('psPPause').textContent = '⏸';
            const L = pzq('psCurL'), R = pzq('psCurR'), card = pzq('psCard');
            L.classList.remove('open'); R.classList.remove('open');
            card.innerHTML = `<b>🎭 ${psEsc(PS.show.title || '이름 없는 인형극')}</b>${PS.show.by ? `<small>by ${psEsc(PS.show.by)}</small>` : ''}`; card.className = 'ps-card show';
            psTone(523, .4, .05); setTimeout(() => psTone(784, .5, .05), 180);
            await waitMs(1500);
            if (!PS.play || PS.play.ended) return;
            card.className = 'ps-card';
            L.classList.add('open'); R.classList.add('open');
            psPlayStep(+1);
        }
        function psPlayStep(dir, user) {
            const p = PS.play; if (!p || p.ended) return;
            if (user && p.typing) { clearInterval(p.typing); p.typing = 0; const b = pzq('psPStage').querySelector('.ps-bub-t'); if (b) b.textContent = b.dataset.full; psPlayWait(); return; }   // 타자 중이면 먼저 끝까지
            clearTimeout(p.timer); clearInterval(p.typing); p.typing = 0;
            p.i += dir;
            if (p.i < 0) p.i = 0;
            if (p.i >= p.steps.length) { psPlayFinish(); return; }
            const st = p.steps[p.i], show = PS.show, s = show.scenes[st.sc], ln = st.li >= 0 ? s.lines[st.li] : null;
            const stage = pzq('psPStage');
            const speak = ln && ln.w >= 0 ? ln.w : -1;
            const draw = () => {
                stage.innerHTML = psStageHtml(show, st.sc, { speak, face: ln && ln.e, tick: 'p' + p.i });
                if (!ln) return psPlayWait(2200);
                const bub = document.createElement('div');
                if (speak >= 0 && s.actors[speak]) {
                    const a = s.actors[speak], top = a.y - 55 * a.s - 3;
                    bub.className = 'ps-bub' + (top < 16 ? ' low' : ''); bub.style.left = Math.max(25, Math.min(75, a.x)) + '%'; bub.style.top = (top < 16 ? 3 : top) + '%';   // 머리가 너무 위면 무대 위쪽에
                    bub.innerHTML = `<small>${psEsc((show.cast[a.c] && show.cast[a.c].role) || '')}</small><span class="ps-bub-t"></span>`;
                } else { bub.className = 'ps-bub nar'; bub.innerHTML = '<span class="ps-bub-t"></span>'; }
                stage.appendChild(bub);
                const t = bub.querySelector('.ps-bub-t'); t.dataset.full = ln.t;
                let k = 0;
                p.typing = setInterval(() => {
                    if (p.paused) return;
                    k++; t.textContent = ln.t.slice(0, k);
                    if (k % 2 === 0 && ln.t[k - 1] !== ' ') psTone(speak < 0 ? 660 : 880 + (speak * 90), .05, .02);
                    if (k >= ln.t.length) { clearInterval(p.typing); p.typing = 0; psPlayWait(); }
                }, 55);
            };
            if (st.sc !== p.sc) {                                           // 장면이 바뀌면 살짝 어두워졌다가
                p.sc = st.sc;
                stage.classList.add('fade');
                setTimeout(() => { if (PS.play === p && !p.ended) { draw(); stage.classList.remove('fade'); } }, 380);
            } else draw();
        }
        function psPlayWait(ms) {
            const p = PS.play; if (!p) return;
            const st = p.steps[p.i], ln = st && st.li >= 0 ? PS.show.scenes[st.sc].lines[st.li] : null;
            clearTimeout(p.timer);
            const wait = ms || Math.min(4200, 1300 + (ln ? ln.t.length * 45 : 0));
            const go = () => { if (PS.play !== p || p.ended) return; if (p.paused) { p.timer = setTimeout(go, 300); return; } psPlayStep(+1); };
            p.timer = setTimeout(go, wait);
        }
        function psPlayPause() {
            const p = PS.play; if (!p || p.ended) return;
            p.paused = !p.paused; pzq('psPPause').textContent = p.paused ? '▶' : '⏸';
        }
        async function psPlayFinish() {
            const p = PS.play; if (!p) return;
            p.ended = true; clearTimeout(p.timer); clearInterval(p.typing);
            const L = pzq('psCurL'), R = pzq('psCurR'), card = pzq('psCard');
            await waitMs(400);
            L.classList.remove('open'); R.classList.remove('open');
            [784, 659, 523].forEach((f, i) => setTimeout(() => psTone(f, .45, .05), 300 + i * 200));
            await waitMs(1100);
            if (PS.play !== p) return;
            card.innerHTML = `<b>🎬 끝</b><small>${psEsc(PS.show.title || '')}</small><div class="ps-card-btns"><button type="button" onclick="psPlay(0, PS.play && PS.play.fromList)">🔁 다시 보기</button><button type="button" onclick="psPlayEnd()">✕ 닫기</button></div>`;
            card.className = 'ps-card show end';
        }
        function psPlayEnd() {
            const p = PS.play;
            if (p) { p.ended = true; clearTimeout(p.timer); clearInterval(p.typing); }
            PS.play = null;
            pzq('psPlay').hidden = true; pzq('psPStage').innerHTML = '';
            document.body.classList.remove('fc-lock');
            if (p && p.fromList) { PS.show = null; }
        }

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['puppet-play'] = true;
