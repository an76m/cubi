/* 말랑달콤 다이어리 - js/dyrescue.js
   🛟 다이어리 목록 되살리기 : 권마다 자기 폴더에 이름표를 넣어 두고 · 목록이 없어지거나 깨지면 이름표를 모아 다시 써요
   쓰는 부품 : drvfile · dyown · drive · dypage · drvchunk · drvname · app
   - 🏷 이름표 = 그 권 폴더 / 다이어리.json 의 own (목록 한 줄 그대로 : 커버 · 내지 · 디자인) · 이미 올리던 파일에 같이 적어요 (평소 요청 그대로)
     커버 · 내지를 바꾸면 이름표도 고치고 (요청 1번) · 버리면 gone: 1 (꾸민 펼침면 폴더가 남아 있어도 되살아나지 않게)
   - 되살리기 = 목록 파일이 없거나 · 첫 파일만 없거나 · 못 열 때 (js/dyfirst.js 가 켤 때 불러요) · 요청 = 찾기 1번 + 권마다 1번
   - 못 되살리는 것 = 한 번도 안 꾸민 권 (폴더가 아직 없어요) · 조립 안 한 커버 · 내지 */

        const dyLineOf = book => { const m = dkMap(), k = Object.keys(m).find(x => m[x] === book); return k ? dyoGet(k) : null; };   // 권 폴더 번호 → 목록 줄
        function dyTag(book, text) {                                           // 🏷 다이어리.json 을 올리기 직전 (js/drvsave.js writeBook · js/drvload.js getBookIndex)
            const l = dyLineOf(book); if (!l) return text;
            try { const o = JSON.parse(text); o.own = l; delete o.gone; return JSON.stringify(o); } catch (e) { return text; }
        }
        async function dyTagTouch(id, gone) {                                  // 목록 줄이 바뀌었어요 · 버렸어요 → 그 권 이름표도 (폴더가 있는 권만)
            const book = dkMap()[id]; if (!book || !dyoOnline()) return;
            try {
                const k = 'dkb_' + book; if (!await ensureKeyLoaded(k)) return;
                const t = store.getItem(k); if (!t) return;
                const o = JSON.parse(t); if (gone) o.gone = 1; else { const l = dyoGet(id); if (!l || JSON.stringify(o.own) === JSON.stringify(l)) return; o.own = l; }
                store.setItem(k, JSON.stringify(o));
            } catch (e) { console.warn('🏷 이름표', e); }
        }
        const dyListBad = () => !!drive.dyBad || (c => !!(c && c.files && c.files.size && !c.files.has(1)))(drive.chunks && drive.chunks.dyown);   // 못 열었어요 · 첫 파일만 없어졌어요
        let dyRescueGen = -1;
        async function dyRescue() {
            if (!dyoOnline() || dyRescueGen === drive.gen) return 0; const gen = dyRescueGen = drive.gen;
            try {
                const old = drive.dyBad ? await chunkList('dyown') : [], L = dyoAll(), map = Object.assign({}, dkMap()), has = new Set(L.map(x => x.id)), gone = new Set(); let n = 0, mine = false;
                const add = (l, book) => { const c = dmkClean(l); if (!c || has.has(c.id) || gone.has(c.id)) return; has.add(c.id); L.push(l); if (book) map[c.id] = book; n++; };
                for (const f of old) try { const o = parseJsonObject(await keyFileText('dyown', f.id), 'dyown') || {}; mine = true; (o.diary_own || []).forEach(l => add(l)); Object.assign(map, o.diary_books || {}); } catch (e) { if (e.type !== 'corrupt') throw e; }   // 깨지지 않은 조각은 그대로
                const fs = await driveList(`name contains '다이어리' and mimeType!='${FOLDER_MIME}' and trashed=false`, 'id,name,modifiedTime,size');
                for (const f of fs.filter(x => x.name === DK_INFO)) {
                    let o = null; try { o = parseJsonObject(await readFileText(f.id), DK_INFO); } catch (e) { if (e.type !== 'corrupt') throw e; }
                    if (!o || !o.own || !o.id) continue; mine = true; if (o.gone) { gone.add(o.own.id); continue; } if (!map[o.own.id]) map[o.own.id] = o.id; add(o.own, o.id);
                }
                if (gen !== drive.gen) return 0;
                if (!mine) { if (drive.dyBad) { diag('dyLost', { n: old.length }); if (window.showMsg) showMsg('🔐 다이어리 목록을 열 수 없어요.<br><span style="font-size:12px;color:#777;">다른 계정의 파일이거나 깨진 파일이에요. 그 파일은 건드리지 않았어요.</span>'); } return 0; }
                if (drive.dyBad) { for (const f of old) await driveKill(f.id); drive.chunks.dyown = { files: new Map(), of: new Map() }; (drive.keyNone = drive.keyNone || new Set()).add('dyown'); drive.dyBad = false; }   // 내 것이 맞아요 → 못 여는 조각은 치우고 새로
                if (!n) return 0;
                prefSet(DK_KEY, DK_LOCAL, map); dyoSet(L); diag('rescue', { w: 'dy', n });
                if (window.driveSaveSoon) driveSaveSoon();
                dyPaint(); if (window.dyRender) dyRender(); if (window.dkDeskBooks) dkDeskBooks();
                if (window.showMsg) showMsg(`📔 다이어리 목록이 없어져서 다시 만들었어요 (${n}권)`);
                return n;
            } catch (e) { console.warn('🛟 다이어리 목록', e); if (dyRescueGen === gen) dyRescueGen = -1; return 0; }   // 못 닿았어요 = 다음에 켤 때 다시
        }
        window.dyTagTouch = dyTagTouch;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['dyrescue'] = true;
