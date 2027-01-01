/* 말랑달콤 다이어리 - js/month.js
   📅 한 달 모아보기 : 이 다이어리에서 꾸민 날을 달력 한 장으로 (다이어리 위쪽 📅 달력 단추)
   - 꾸민 날만 누를 수 있고 나머지는 회색 · 누르면 그날 처음 꾸민 펼침면으로 · 하루에 여러 쪽이면 작은 숫자
   - 대표 그림 : 사진 → 스티커 그림 → 이모지 스티커 → 인형 → 📝(글만)
   쓰는 부품 : 꾸민 날 = 다이어리.json 의 days (js/dypage.js dkNow · dkFilled · dkDayOf) · 대표 그림 = 그날 꾸민 펼침면 파일만 읽어요
   ※ 이 파일이 없어도 다이어리는 정상 동작 (달력을 눌러도 아무 일 없어요) */

        const mo = { built: false, y: 0, m: 0, gen: 0 };
        const moq = id => document.getElementById(id);

        function moBuild() {
            if (mo.built) return;
            mo.built = true;
            const el = document.createElement('div');
            el.id = 'monthRoom'; el.className = 'mo-room';
            el.innerHTML = `
              <div class="mo-bar"><span class="mo-sp"></span><b>📅 한 달 모아보기</b><button class="mo-x win-x" type="button" onclick="closeMonth()" aria-label="닫기">✕</button></div>
              <div class="mo-wrap">
                <div class="mo-head"><button type="button" onclick="moMove(-1)" aria-label="지난달"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button><b id="moTitle"></b><button type="button" onclick="moMove(1)" aria-label="다음 달"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>
                <div class="mo-sum" id="moSum"></div>
                <div class="mo-week"><span>일</span><span>월</span><span>화</span><span>수</span><span>목</span><span>금</span><span>토</span></div>
                <div class="mo-grid" id="moGrid"></div>
                <p class="mo-note">💡 꾸민 날만 눌러져요. 누르면 그날 처음 꾸민 장으로 가요. 숫자는 그날 꾸민 장 수예요.</p>
              </div>`;
            document.body.appendChild(el);
        }

        /* 그날의 대표 그림 */
        function moPreview(date) {
            let items = [];
            try { items = readDayData(date); } catch (e) {}
            if (!items.length) return null;
            const imgs = items.filter(i => i.type === 'image' && i.content);
            const pick = imgs.find(i => !/^data:image\/svg/i.test(i.content))                                  // 사진
                || imgs.find(i => !/malang-tape|malang-draw/.test(i.content))                                       // 스티커 그림
                || null;
            if (pick) return { img: typeof resolveSrc === 'function' ? resolveSrc(pick.content) : pick.content };
            const st = items.find(i => i.type === 'sticker' && i.content);
            if (st) return { emoji: String(st.content).slice(0, 4) };
            if (items.some(i => i.type === 'doll')) return { emoji: '👧' };
            if (imgs.length) return { emoji: '🎨' };
            return { emoji: '📝' };
        }

        /* 그 달에 꾸민 날 → [쪽 번호 …] */
        function moBookDays(y, m) {
            const o = dkNow(), out = new Map();
            dkFilled(o).forEach(n => { const d = dkDayOf(o.days[n]); if (d.getFullYear() === y && d.getMonth() === m) { const a = out.get(d.getDate()) || []; a.push(n); out.set(d.getDate(), a); } });
            return out;
        }
        async function moDraw(gen, y, m) {
            const today = new Date(), last = new Date(y, m + 1, 0).getDate(), first = new Date(y, m, 1).getDay();
            const book = moBookDays(y, m), todo = [];
            const draw = () => {
                if (gen !== mo.gen) return;
                let h = '';
                for (let i = 0; i < first; i++) h += '<span class="mo-c mo-e"></span>';
                for (let d = 1; d <= last; d++) {
                    const ps = book.get(d), tdy = y === today.getFullYear() && m === today.getMonth() && d === today.getDate() ? ' mo-today' : '';
                    if (!ps) { h += `<button type="button" class="mo-c mo-off${tdy}" disabled><i>${d}</i></button>`; continue; }
                    const pd = dkAt(ps[0]), key = getDateKey(pd), ok = drive.guest || drive.loadedDays.has(key);
                    if (!ok) todo.push(pd);
                    const pv = ok ? moPreview(pd) : null;
                    const inner = pv ? (pv.img ? `<img src="${pv.img.replace(/"/g, '&quot;')}" alt="" loading="lazy">` : `<em>${pv.emoji}</em>`) : '<em class="mo-wait">·</em>';
                    h += `<button type="button" class="mo-c mo-has${tdy}" onclick="moGo(${d})"><i>${d}</i>${inner}${ps.length > 1 ? `<span class="mo-cnt">${ps.length}</span>` : ''}</button>`;
                }
                moq('moGrid').innerHTML = h;
                const n = [...book.values()].reduce((a, x) => a + x.length, 0);
                moq('moSum').innerHTML = n ? `이 달에 꾸민 장 <b>${n}</b>장` : '이 달에는 꾸민 장이 없어요';
            };
            draw();
            for (let i = 0; i < todo.length && gen === mo.gen; i += 4) {
                await Promise.all(todo.slice(i, i + 4).map(d => ensureDayLoaded(d).catch(() => false)));
                draw();
            }
        }

        async function moRender() {
            const gen = ++mo.gen, y = mo.y, m = mo.m;
            moq('moTitle').textContent = `${y}년 ${m + 1}월`;
            if (drive.ready && !drive.guest) {                                 // 다이어리.json 을 읽은 뒤에
                moq('moGrid').innerHTML = '<div class="mo-loading">📅 달력을 펼치는 중…</div>';
                try { await ensureKeyLoaded('dkb_' + dkNow().id); } catch (e) {}
                if (gen !== mo.gen) return;
            }
            return moDraw(gen, y, m);
        }
        function moMove(dir) { let m = mo.m + dir, y = mo.y; if (m < 0) { m = 11; y--; } if (m > 11) { m = 0; y++; } mo.y = y; mo.m = m; moRender(); }
        function moGo(d) {
            const ps = moBookDays(mo.y, mo.m).get(d); if (!ps) return;
            closeMonth();
            goToDate(dkAt(ps[0]));                                             // 그날 처음 꾸민 펼침면
        }
        function openMonth() {
            if (!window.dkType || !dkType()) return;
            moBuild();
            const s = isCoverOpen && dkNow().days[dkNo(currentDate)], base = s ? dkDayOf(s) : new Date();   // 지금 쪽을 꾸민 달 (빈 쪽이면 이번 달)
            mo.y = base.getFullYear(); mo.m = base.getMonth();
            if (isCoverOpen) saveData(false);                    // 지금 페이지 내용도 달력에 바로 보이도록
            moq('monthRoom').classList.add('show');
            document.body.classList.add('fc-lock');
            moRender();
        }
        function closeMonth() {
            mo.gen++;
            const r = moq('monthRoom'); if (r) r.classList.remove('show');
            document.body.classList.remove('fc-lock');
        }
        window.openMonth = openMonth;
