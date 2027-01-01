/* 말랑달콤 다이어리 - js/search.js
   🔍 일기 검색 : 지금까지 쓴 일기에서 낱말을 찾아요 (다이어리 위쪽 날짜 뒤의 🔍)
   쓰는 부품 : dypage · page · drive · drvload · drvfile · drvkey · drvsave
   - 글상자 · 이모지 스티커 · 운세/꿈해몽/행운 카드 글까지 찾아요
   - 빠르게 찾으려고 '검색 목록'을 다이어리마다 품고 있어요 (글만 담겨요 · 도련 10-18 : 이름 = '검색-' + 담긴 폴더 이름)
       말랑달콤 / 다이어리 / <그 권 폴더> / 검색.json (한 권에 파일 1개)
     일기를 저장하면 검색 목록도 고쳐 두었다가, 20초 뒤(또는 화면을 닫을 때) 한 번에 올려요
     올리기 전에 다른 기기가 그 파일을 고쳤으면 : 그 파일 위에 이 기기에서 바뀐 날만 얹어서 올려요
   - 검색 창을 열 때 그 권의 꾸민 쪽과 맞춰 봐요 · 목록에 없는 쪽만 그 파일을 읽어서 채워요 (다른 기기에서 꾸민 쪽)
   - 게스트(로그인 안 함)는 지금 기기에 있는 일기에서만 찾아요
   - 지금 펼친 다이어리에서만 찾아요 (다이어리끼리 기록을 나누지 않아요)
   ※ 이 파일이 없어도 다이어리는 정상 동작 (검색 버튼만 '준비 중') */

        const SR_MAX = 2000, SR_SAVE_MS = 20000;
        const sr = { years: new Map(), timer: 0, built: false, q: '' };
        const srq = id => document.getElementById(id);
        const srOn = () => typeof drive !== 'undefined' && drive.ready && !drive.guest;
        const srEsc = htmlEsc;   // 🧰 js/util.js

        /* 하루치 일기 → 찾을 수 있는 글 */
        function srText(raw) {
            if (!raw) return '';
            const out = [];
            (Array.isArray(raw.i) ? raw.i : []).forEach(it => {
                if (it.t === 't' && it.c) out.push(String(it.c));
                else if (it.t === 's' && it.c) out.push(String(it.c));
                else if (it.t === 'd' && it.c && it.c.name) out.push(String(it.c.name));
                else if (it.t === 'i' && /^data:image\/svg/i.test(slimDec(it.c) || '') && !/malang-(tape|draw)/.test(slimDec(it.c))) {
                    try {                                                        // 운세 · 꿈해몽 · 행운 카드에 적힌 글
                        const svg = decodeURIComponent(String(slimDec(it.c)).replace(/^data:image\/svg\+xml(;charset=utf-8)?,/i, ''));
                        const t = (svg.match(/<text[^>]*>[^<]*<\/text>/g) || []).map(x => x.replace(/<[^>]+>/g, '')).join(' ');
                        if (t) out.push(t.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'"));
                    } catch (e) {}
                }
            });
            return out.join('\n').replace(/[ \t]+/g, ' ').slice(0, SR_MAX);
        }
        /* 키 → 목록 안의 이름 ('p3' = 3번째 펼침면) · 키 → 그 권 · 📕 표지(0)는 검색에 안 넣어요 */
        const srDayOf = key => { const q = parsePageKey(key); return q ? 'p' + q.n : ''; };
        const srScope = key => { const q = parsePageKey(key); return q && q.n ? q.b : ''; };
        /* 목록 파일 자리 : { dir, name } (create : 폴더가 없으면 만들기) */
        async function srLoc(s, create) {
            const b = await getBookIndex(s, create);
            return { dir: b ? b.folderId : null, name: b ? '검색.json' : '' };
        }

        /* ---------- 다이어리마다 검색 목록 (드라이브 파일 · sr.years 는 권 id → 목록) ---------- */
        async function srYear(s) {
            let Y = sr.years.get(s);
            if (Y && Y.ready) return Y;
            if (Y && Y.loading) return Y.loading;
            Y = { ready: false, d: {}, fileId: null, mt: '', dirty: false, pend: [], touched: new Set(), synced: false };
            sr.years.set(s, Y);
            Y.loading = (async () => {
                try {
                    const { dir, name } = await srLoc(s, false);
                    const f = dir && await findFile(dir, name);
                    if (f) { Y.fileId = f.id; Y.mt = f.modifiedTime || ''; const o = JSON.parse(await readFileText(f.id) || '{}'); if (o && o.d && typeof o.d === 'object') Y.d = o.d; }
                } catch (e) {}
                Y.ready = true; Y.loading = null;
                Y.pend.splice(0).forEach(k => srApply(Y, k));
                return Y;
            })();
            return Y.loading;
        }
        function srApply(Y, key) {
            const day = srDayOf(key); if (!day) return;
            let raw = null; try { raw = JSON.parse(store.getItem(key)); } catch (e) {}
            const t = srText(raw);
            const old = Y.d[day];
            if (!t) { if (old) srSet(Y, day, null); }
            else if (!old || old[0] !== t) srSet(Y, day, [t, '']);                          // '' = 드라이브 파일 시각은 다음에 맞춰 볼게요
        }
        /* 이 기기에서 바꾼 날 (올릴 때 다른 기기 것과 합치려고 기억) */
        function srSet(Y, day, v) {
            if (v) Y.d[day] = v; else delete Y.d[day];
            Y.touched.add(day); Y.dirty = true; srSchedule();
        }
        /* 일기를 저장할 때마다 (js/pagesave.js 의 saveData 에서 불러요) */
        function searchTouch(key) {
            if (!srOn()) return;
            const s = srScope(key); if (!s) return;
            const Y = sr.years.get(s);
            if (Y && Y.ready) { srApply(Y, key); return; }
            if (Y) { if (!Y.pend.includes(key)) Y.pend.push(key); return; }
            srYear(s).then(Y2 => srApply(Y2, key));
        }
        function srSchedule() { clearTimeout(sr.timer); sr.timer = setTimeout(srUpload, SR_SAVE_MS); }
        async function srUpload() {
            clearTimeout(sr.timer);
            if (!srOn()) return;
            for (const [s, Y] of sr.years) {
                if (!Y.ready || !Y.dirty) continue;
                Y.dirty = false;
                const mine = new Set(Y.touched); Y.touched.clear();
                try {
                    const { dir, name } = await srLoc(s, true);
                    let id = Y.fileId; if (!id) { const f = await findFile(dir, name); id = f && f.id; }   // 📱 한 기기 기준 (도련 11-17) : 올리기 직전 확인 · 합치기 없이 바로 (다른 기기 것은 켤 때 · 돌아올 때 changes)
                    const saved = await driveUpsert(dir, name, id || null, JSON.stringify({ v: 1, d: Y.d }));
                    Y.fileId = saved.id; Y.mt = saved.modifiedTime || '';
                } catch (e) { Y.dirty = true; mine.forEach(d => Y.touched.add(d)); if (e && e.code === 'gone') Y.fileId = null; srSchedule(); }
            }
        }
        document.addEventListener('visibilitychange', () => { if (document.hidden) srUpload(); });

        /* ---------- 검색 화면 ---------- */
        function srBuild() {
            if (sr.built) return;
            sr.built = true;
            const el = document.createElement('div');
            el.id = 'searchRoom'; el.className = 'sr-room';
            el.innerHTML = `
              <div class="sr-bar"><span class="sr-sp"></span><b>🔍 일기 검색</b><button class="sr-x win-x" type="button" onclick="closeSearch()" aria-label="닫기">✕</button></div>
              <div class="sr-wrap">
                <div class="sr-box"><span>🔍</span><input id="srInput" type="search" placeholder="찾고 싶은 낱말 (예: 떡볶이, 생일)" autocomplete="off" enterkeyhint="search"></div>
                <div class="sr-status" id="srStatus"></div>
                <div class="sr-list" id="srList"></div>
              </div>`;
            document.body.appendChild(el);
            const inp = srq('srInput'); let t = 0;
            inp.addEventListener('input', () => { clearTimeout(t); t = setTimeout(srRun, 250); });
            inp.addEventListener('keydown', e => { if (e.key === 'Enter') { clearTimeout(t); srRun(); inp.blur(); } });
        }
        /* 📕 지금 권의 목록과 꾸민 장 맞춰 보기 (검색 창을 열 때 · 목록에 없는 장만 읽어요 · 다 지운 장은 빼요) */
        async function srSync(progress) {
            const Y = await srYear(dkId(true));
            if (Y.synced) return;
            const o = dkNow(), filled = new Set(dkFilled(o).map(n => 'p' + n));
            Object.keys(Y.d).forEach(day => { if (!filled.has(day)) srSet(Y, day, null); });
            const need = [...filled].filter(day => !Y.d[day]).map(day => getDateKey(dkAt(+day.slice(1))));
            for (let i = 0; i < need.length; i += 4) {
                if (progress) progress(i, need.length);
                await Promise.all(need.slice(i, i + 4).map(async key => {
                    if (drive.loadedDays.has(key) || drive.dirtyKeys.has(key)) { srApply(Y, key); return; }
                    try { let raw = null; try { raw = JSON.parse(await fetchKey(key)); } catch (e) {} const t = srText(raw); srSet(Y, srDayOf(key), t ? [t, ''] : null); } catch (e) {}
                }));
            }
            Y.synced = true;
            srSchedule();
        }
        function srAll() {                                                          // [{ day: 'p3', text }] (뒤쪽 펼침면 먼저)
            const cur = dkId(true), map = new Map(), Y0 = sr.years.get(cur);
            if (Y0) Object.keys(Y0.d).forEach(day => map.set(day, Y0.d[day][0]));
            store.keys().forEach(k => { const day = srDayOf(k); if (day && srScope(k) === cur && (!srOn() || drive.loadedDays.has(k) || drive.dirtyKeys.has(k))) { let raw = null; try { raw = JSON.parse(store.getItem(k)); } catch (e) {} const t = srText(raw); if (t) map.set(day, t); else map.delete(day); } });
            return [...map.entries()].sort((a, b) => +b[0].slice(1) - +a[0].slice(1)).map(([day, text]) => ({ day, text }));
        }
        function srRun() {
            const q = srq('srInput').value.trim(), list = srq('srList');
            if (!q) { list.innerHTML = ''; srq('srStatus').textContent = `📕 이 다이어리 ${srAll().length}장 중에서 찾아요`; return; }
            const words = q.toLowerCase().split(/\s+/).filter(Boolean);
            const hits = srAll().filter(x => { const t = x.text.toLowerCase(); return words.every(w => t.includes(w)); });
            srq('srStatus').innerHTML = hits.length ? `'<b>${srEsc(q)}</b>' 이(가) 나온 장 <b>${hits.length}</b>장` : `'<b>${srEsc(q)}</b>' 이(가) 나온 장이 없어요`;
            const days = dkNow().days;
            list.innerHTML = hits.slice(0, 200).map(x => {
                const pn = +x.day.slice(1), [, m, d] = String(days[pn] || ymd()).split('-').map(Number);
                const flat = x.text.replace(/\s+/g, ' '), i = flat.toLowerCase().indexOf(words[0]);
                let snip = flat.slice(Math.max(0, i - 24), i + 60); if (i > 24) snip = '…' + snip; if (i + 60 < flat.length) snip += '…';
                let html = srEsc(snip);
                words.forEach(w => { html = html.replace(new RegExp(srEsc(w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), s => `<mark>${s}</mark>`); });
                const head = `<b>${pn}번째 펼침면</b><small>${m}월 ${d}일</small>`;
                return `<button type="button" class="sr-it" onclick="srGo('${x.day}')"><span class="sr-d">${head}</span><span class="sr-t">${html}</span></button>`;
            }).join('') + (hits.length > 200 ? '<p class="sr-more">뒤에서 200장까지 보여 줘요. 낱말을 더 넣어 좁혀 보세요.</p>' : '');
        }
        function srGo(day) {
            closeSearch();
            goToDate(dkAt(+day.slice(1)));
        }
        async function openSearch() {
            if (!window.dkType || !dkType()) return;
            srBuild();
            if (isCoverOpen) saveData(false);
            srq('searchRoom').classList.add('show');
            document.body.classList.add('fc-lock');
            setTimeout(() => srq('srInput').focus(), 50);
            srRun();
            if (!srOn()) return;
            srq('srStatus').textContent = '📕 이 다이어리를 살펴보는 중…';
            const g = gaugeWait('📕 검색 목록을 만들고 있어요');              // ⏳ 가운데 게이지 (js/util.js)
            try { await srSync((i, n) => { srq('srStatus').textContent = `📕 검색 목록을 만드는 중… ${i} / ${n}장`; g.set(n ? i / n * 100 : 0, `📕 검색 목록을 만들고 있어요 · ${i} / ${n}장`); }); } catch (e) { srq('srStatus').textContent = '⚠ 다 읽지 못했어요. 지금 있는 것에서 찾을게요.'; } finally { g.close(); }
            srRun();
        }
        function closeSearch() {
            const r = srq('searchRoom'); if (r) r.classList.remove('show');
            document.body.classList.remove('fc-lock');
        }
        window.openSearch = openSearch;
        window.searchTouch = searchTouch;
