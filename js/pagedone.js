/* ✅ 다이어리 페이지 완료 (도련 11-14 : 드라이브 요청 줄이기 + "다 하면 완성을 누른다" 습관)
   - 꾸미는 동안(완료 전)은 드라이브에 올리지 않아요 : 페이지는 메모리 + 이 기기(IndexedDB)에만 · 쓴 스티커 칸도 이 기기에만 (js/own.js h = 페이지 키)
   - ✅ 완료 = 쓴 스티커(종이마다 한 번) → 페이지(done 표시) 를 차례로 올려요 · 게이지 · 다 올라가면 이 기기 보관본을 지워요
     인터넷이 끊겨 못 올리면 : 페이지는 기존 '못 올린 것 보관(savePending)' · 스티커 칸은 '이어서 지우기(ownReplay)' 로 넘겨서 다음에 마저 올려요
   - 완료한 페이지 = 고칠 수 없어요 : 옮기기 · 글 고치기 · 지우기 · 덧붙이기 · 도장 · 속지 모두 안 돼요 (js/elements.js elLocked · saveData)
     예전 페이지(done 이 없는 것) : 붙인 것 중 하루 넘게 손대지 않은 게 있으면 완료한 것으로 봐요 (예전 24시간 고정 규칙 · 그 규칙은 없앴어요)
   - 앱이 갑자기 꺼졌다 다시 열면 : 다이어리를 펼칠 때 "꾸미던 페이지가 있어요 [이어서 하기] [처음부터]"
     처음부터 = 이 기기 보관본을 지우고 쓴 스티커는 시트로 돌아가요 (드라이브는 원래 그대로라 저절로)
   - 완료하지 않고 다른 날로 넘기면 : 그 페이지는 이 기기에 그대로 (돌아오면 이어서) · 짧게 알려요
   💾 임시보관 = 이 기기 전체에서 한 페이지만 (도련 11-14 · 스티커 만들기 임시보관처럼)
   - 아래 가운데 [💾 임시보관] [✅ 완료] · '📱 이 기기에 임시보관 · 오후 3:12' (자동으로도 계속 저장 · 버튼은 '이 기기에만 · 한 페이지만'을 알려 주는 몫)
   - 로그인 뒤 다이어리가 떠오르면 (표지 덮인 채) : "꾸미던 중이었어요 [이어서 하기] [닫기]" (도련 12-18 · 닫기 = 완료하지 않고 이 기기에 그대로 · 예전 11-25 완료 후 새로하기) · 이어서 = 그 권 · 그 페이지로
   - 다른 페이지 · 다른 다이어리에 처음 뭔가를 하면 : "꾸미던 중이에요 [그 페이지로 가기] [완성하고 여기서 시작]" (넘기기 · 구경만은 그냥 돼요)
   - 지우기는 한 번 더 물어요 (붙인 스티커는 서랍으로 돌아가요 · 되돌릴 수 없어요) */
(function () {
    const PG = { mine: new Set(), claiming: false, taking: false, base: new Map(), key: '', done: false, orig: new Map(), drafts: new Map(), uns: new Set(), meta: new Map(), saved: null, asked: false, busy: false, warned: '', at: 0, gating: false, mute: '' };
    const q = id => document.getElementById(id);
    const on = () => typeof drive !== 'undefined' && !!drive.ready && !drive.guest;
    const who = () => (window.pendWho ? pendWho() : 'g:');
    const curKey = () => (typeof currentDate !== 'undefined' && typeof getDateKey === 'function') ? getDateKey(currentDate) : '';
    const coverOpen = () => typeof isCoverOpen !== 'undefined' && isCoverOpen;
    const curVol = () => { try { return window.dkyCur ? dkyCur() : (window.dyyBookId ? dyyBookId() : ''); } catch (e) { return ''; } };   // 지금 펼친 권 (js/desk.js)
    const floating = () => document.documentElement.classList.contains('desk-show');                       // 다이어리가 떠 있어요 (표지 덮인 채여도)
    const wait = waitMs;
    async function until(f, ms) { const t = Date.now() + ms; while (Date.now() < t) { try { if (f()) return true; } catch (e) {} await wait(80); } return false; }
    const hm = t => new Date(t).toLocaleTimeString('ko-KR', { hour: 'numeric', minute: '2-digit' });

    /* ---------- 💾 이 기기 보관 (IndexedDB · 계정마다) ---------- */
    let dbP = null;
    function db() {
        if (window.dvNoSave && dvNoSave()) return Promise.resolve(memIdb('mallang-pgdraft'));   // 🫧 로그인 없이 = 메모리 (도련 12-02)
        if (!dbP) dbP = new Promise(ok => {
            try { const r = indexedDB.open('mallang-pgdraft', 1); r.onupgradeneeded = () => r.result.createObjectStore('d'); r.onsuccess = () => ok(r.result); r.onerror = r.onblocked = () => ok(null); }
            catch (e) { ok(null); }
        });
        return dbP;
    }
    async function tx(mode, fn) {
        const d = await db(); if (!d) return null;
        return new Promise(ok => { try { const t = d.transaction('d', mode), r = fn(t.objectStore('d')); t.oncomplete = () => ok(r ? r.result : true); t.onerror = t.onabort = () => ok(null); } catch (e) { ok(null); } });
    }
    const idKey = key => who() + '|' + key;
    /* ☁ 드라이브가 1순위 (도련 11-22 '임시보관은 임시 · 진짜는 완성') : 임시보관에 = 꾸미기 시작할 때 드라이브 그 페이지 지문(base)
       → 다시 켜서 이어서 할 때 드라이브 지문이 다르면 (다른 기기에서 꾸미거나 완료) = 이 기기 임시보관은 묻지 않고 지워요 (휴지통 없이 · 꺼내 둔 스티커는 시트로) */
    const fp = strFp;                                                        // 🧰 js/util.js
    const baseOf = key => { if (!PG.base.has(key)) PG.base.set(key, fp(PG.orig.has(key) ? PG.orig.get(key) : store.getItem(key))); return PG.base.get(key); };
    const draftPut0 = (key, txt, held) => { PG.at = Date.now(); return tx('readwrite', st => st.put(Object.assign({ who: who(), key, txt, base: baseOf(key), at: PG.at, vol: curVol(), ds: typeof currentDate !== 'undefined' ? spotSave(currentDate) : 0 }, held ? { held } : {}), idKey(key))); };   // ds = 그 날 · 그 쪽 (js/book.js spotSave)   // vol · ds = 그 권 · 그 페이지로 가려고 · held = 그때 쓴 스티커 · 모조지 종이 (그냥 닫기 = 이때로)
    const draftPut = (key, txt, held) => draftPut0(key, txt, held).then(r => { if (r && window.dwSet) dwSet('dy:' + key, PG.at); return r; });   // 📍 꾸미던 페이지 = 다른 기기 알림 칸
    const draftGet = key => tx('readonly', st => st.get(idKey(key)));
    const draftDel = key => tx('readwrite', st => st.delete(idKey(key))).then(r => { if (window.dwSet) dwSet('dy:' + key, 0); return r; });   // 📍 다른 기기 알림 칸 (js/tempsave.js)
    async function draftsMine() { const all = await tx('readonly', st => st.getAll()); return (all || []).filter(r => r && r.who === who() && r.key); }
    if (window.dwProv) dwProv('dy', async () => (await draftsMine()).map(r => ['dy:' + r.key, r.at || 0]));   // 📍 이 기기 꾸미던 페이지
    /* 💾 저장 = 이 기기에 (수동 · 자동 같아요 · js/tempsave.js) : 페이지 모습 + 그때 쓴 스티커 · 모조지 종이 */
    function flush(key) {                                                    // 바로 시작해요 (앱을 내릴 때도 · 기다리지 않게)
        PG.uns.delete(key);
        if (!PG.drafts.has(key) && !held(key)) return draftDel(key).then(() => true);
        const held2 = window.ownHeldSnap ? ownHeldSnap(key) : null;
        return draftPut(key, PG.drafts.has(key) ? PG.drafts.get(key) : store.getItem(key), held2).then(r => !!r);
    }
    function flushAll() { return Promise.all([...PG.uns].map(flush)); }
    /* 그냥 닫기 = 마지막 저장 때로 (페이지 · 쓴 스티커 · 모조지 종이 모두) · 저장한 적 없으면 = 펼쳤을 때 모습 (드라이브) */
    async function revert(key) {
        PG.uns.delete(key);
        const r = await draftGet(key);
        if (r && r.txt != null) { if (!PG.orig.has(key)) PG.orig.set(key, store.getItem(key)); PG.drafts.set(key, r.txt); store.putLoaded(key, r.txt); }
        else { PG.drafts.delete(key); PG.base.delete(key); if (PG.orig.has(key)) { store.putLoaded(key, PG.orig.get(key)); PG.orig.delete(key); } }
        if (window.ownHeldTrim) await ownHeldTrim(key, r && r.held ? r.held : null);
        if (curKey() === key && typeof loadData === 'function') { try { loadData(); } catch (e) {} }   // 화면도 그때 모습으로 (안 그러면 다음 저장 때 다시 담겨요)
        ui();
    }
    tsAuto({ dirty: () => PG.uns.size > 0 && !PG.busy, save: flushAll });    // ⏱ 자동 임시보관 (TS.ms · 앱을 내릴 때도)

    /* ---------- 완료한 페이지인가 ---------- */
    function pgDoneOf(txt) {
        if (!txt) return false;
        let d; try { d = JSON.parse(txt); } catch (e) { return false; }
        if (!d || typeof d !== 'object') return false;
        if ('done' in d) return !!d.done;
        return Array.isArray(d.i) && d.i.some(it => it && typeof it === 'object' && (!it.lt || Date.now() - it.lt > 864e5));   // 🔒 예전 페이지
    }
    const held = key => !!(window.ownHeld && ownHeld(key).length);
    const dirty = key => PG.drafts.has(key) || held(key);
    window.pgHeld = key => PG.orig.has(key) || PG.drafts.has(key);
    window.pgDoneNow = () => on() && coverOpen() && PG.done && PG.key === curKey();
    window.pgHoldKey = () => (on() && coverOpen() && !PG.done ? curKey() : '');
    /* ✋ 붙이기 전에 묻기 (도련 12-18 '하나가 붙고 나서 메세지가 아니라 붙지 않고 바로 메세지') : 다른 페이지를 꾸미던 중 + 이 페이지엔 아직 손대지 않았어요
       → 붙이지 않고 [완료하고 여기서 시작] [그 페이지로 가기] 물음 · 붙이는 길 = addText · addImage (js/elements.js) · pgBlock (속지 · 도장 · 떡메 · 빈 곳 메뉴) · 인형돌 · 캐릭터 · 인형극 붙이기
       · 빠진 길이 있어도 = 예전처럼 붙은 뒤에 물어요 (pgSave → gate · 마지막 안전망) */
    window.pgOtherSay = () => {
        if (!on() || !coverOpen() || PG.busy || PG.done) return false;
        const key = curKey(); if (!key || dirty(key) || PG.mute === key || !others(key).length) return false;
        if (!PG.gating) setTimeout(() => gate(true), 0);
        return true;
    };
    window.pgBlock = (x, y) => {
        if (window.pgOtherSay()) return true;
        if (!window.pgDoneNow()) return false;
        if (window.elLockSay) elLockSay(x, y); else if (window.showMsg) showMsg('✅ 완성한 페이지예요 · 고칠 수 없어요');
        return true;
    };

    /* ---------- 저장 (js/elements.js saveData) : 완료 전 = 메모리 + 이 기기만 ---------- */
    window.pgSave = (key, txt) => {
        if (!on()) return false;
        if (PG.busy) return true;                                             // 완료 저장 중 = 화면에서 다시 담지 않아요
        if (PG.done && PG.key === key) return true;
        if (PG.mute === key) return true;                                     // '그 페이지로 가기'를 고른 페이지 = 떠나는 중 (다시 담지 않아요)
        const cur = store.getItem(key);
        if (txt === cur) return true;
        const fresh = !PG.drafts.has(key);                                    // 📍 이 기기에서 이 페이지에 처음 손댔어요
        if (!PG.orig.has(key)) PG.orig.set(key, cur);                         // 드라이브에 있는 원래 모습
        store.putLoaded(key, txt);                                            // '바뀜' 표시 없이 (자동 업로드 안 해요)
        if (txt === PG.orig.get(key)) { drop(key); ui(); return true; }      // 🫙 붙였다 다 지워서 원래 모습과 같아요 = 손대지 않은 것 (임시보관 지우고 · 잡아 둔 스티커 · 속지는 서랍으로 · 물음 없음 · 도련 12-18 '사용자의 노력이 다 없어지면 새것')
        PG.drafts.set(key, txt);
        PG.uns.add(key); PG.meta.set(key, { vol: curVol(), ds: typeof currentDate !== 'undefined' ? spotSave(currentDate) : 0 });   // 그 권 · 그 페이지 (아직 저장 전이어도 '그 페이지로 가기')
        //                                                                    💾 이 기기 저장은 자동 임시보관 · 💾 버튼 · ✕ 물음 때 (js/tempsave.js · 도련 11-15 · 예전 = 바꿀 때마다 바로)
        if (others(key).length) setTimeout(gate, 0);                          // 💾 임시보관은 한 페이지만 : 다른 페이지에 처음 손댔어요
        else if (fresh && PG.drafts.has(key) && !PG.mine.has(key) && window.dwOthers && dwOthers('dy:' + key).length) setTimeout(() => claim(key), 0);   // 📍 다른 기기가 꾸미던 페이지예요
        ui();
        return true;
    };

    /* ---------- 불러오기 (js/elements.js loadData) ---------- */
    window.pgBeforeLoad = key => {
        if (!on() || PG.busy || !PG.drafts.has(key)) return;               // 완료 저장 중 (다른 기기 것을 골랐으면 그것을 보여요)
        const cur = store.getItem(key), d = PG.drafts.get(key);
        if (cur !== d) { PG.orig.set(key, cur); store.putLoaded(key, d); }   // 다른 기기에서 바뀐 걸 다시 읽었어도 꾸미던 모습으로
    };
    window.pgAfterLoad = key => {
        const prev = PG.key;
        PG.key = key;
        if (PG.mute && PG.mute !== key) PG.mute = '';
        PG.done = on() && pgDoneOf(PG.orig.has(key) ? PG.orig.get(key) : store.getItem(key)) && !PG.drafts.has(key);
        mo && mo.takeRecords();                                               // 불러온 것은 '새로 붙인 것'이 아니에요
        if (prev && prev !== key && dirty(prev) && PG.warned !== prev && window.showMsg) {
            PG.warned = prev;
            showMsg('✏️ 꾸미던 페이지는 <b>아직 완성 전</b>이에요.<br><span style="font-size:12px;color:#777;">다시 펼친 뒤 ✕ 닫기에서 <b>다꾸완성</b>를 눌러야 다이어리에 저장돼요</span>');
        }
        ui();
        if (!PG.asked) ask();
    };

    /* ---------- 💾 임시보관은 한 페이지만 ---------- */
    const heldKeys = () => { try { return window.ownPendGet ? ownPendGet().filter(p => p && p.h).map(p => p.h) : []; } catch (e) { return []; } };
    const others = key => [...new Set([...PG.drafts.keys(), ...heldKeys()])].filter(k => k && k !== key);
    function label(key, r) {
        const d = typeof parseDayKey === 'function' && parseDayKey(key), p = !d && typeof parsePageKey === 'function' && parsePageKey(key);
        const nm = d ? dayLabel(d) + ' 페이지' : p ? (p.n ? `${p.n}번째 펼침면` : '표지') : '페이지';   // 📕 페이지형 = 펼침면 (왼쪽 · 오른쪽 = 하루치 · 도련 11-24) · 이름에 '페이지 · 펼침면' 까지
        return (r && r.vol && r.vol !== curVol() ? '다른 다이어리의 ' : '') + nm;
    }
    async function recOf(key) { const r = await draftGet(key); return Object.assign({ key, txt: PG.drafts.get(key) }, PG.meta.get(key) || {}, r || {}, PG.uns.has(key) ? { txt: PG.drafts.get(key) } : {}); }
    function drop(key) {                                                      // 🗑 그 페이지 임시보관 지우기 (드라이브는 원래 그대로 · 쓴 스티커는 서랍으로)
        PG.drafts.delete(key); PG.uns.delete(key); PG.base.delete(key); draftDel(key);
        if (PG.orig.has(key)) { store.putLoaded(key, PG.orig.get(key)); PG.orig.delete(key); }
        if (window.ownDropHeld) ownDropHeld([key]);
    }
    const pv = (r, sub) => r && r.txt && window.dayPreviewCard ? dayPreviewCard(r.txt, sub) : '';   // 🖼 그 페이지 모습 (도련 11-19 : 뭔지 보고 고르게)
    async function finishOther(key, r) {                                      // ✅ 다른 페이지 완료 (펼치지 않고 · 임시보관한 모습 그대로 · 도련 11-25)
        const txt = PG.drafts.has(key) ? PG.drafts.get(key) : r && r.txt;
        if (txt != null && store.getItem(key) !== txt) { if (!PG.orig.has(key)) PG.orig.set(key, store.getItem(key)); store.putLoaded(key, txt); }
        await finish(key);
    }
    async function goDraft(key, r) {                                          // ➡️ 그 권 · 그 페이지 펼치기
        const vol = r && r.vol, ds = r && r.ds;
        if (vol && vol !== curVol() && window.dkVolOpen) {
            if (floating() && window.deskCloseDiary) { deskCloseDiary(); await until(() => !floating() && !(typeof turn !== 'undefined' && turn), 6000); await wait(150); }
            dkVolOpen(vol); await until(() => floating(), 3000); await wait(900);
        } else if (!floating() && !coverOpen() && window.deskOpenDiary) { deskOpenDiary(); await until(floating, 3000); await wait(900); }
        if (!coverOpen()) { await until(() => !(typeof turn !== 'undefined' && turn), 3000); if (!coverOpen() && typeof openCoverAnimated === 'function') openCoverAnimated(); await until(coverOpen, 5000); }
        await until(() => !(typeof turn !== 'undefined' && turn), 3000);
        if (curKey() === key) { if (typeof loadData === 'function') loadData(); }
        else if (ds && typeof goToDate === 'function') goToDate(spotLoad(ds));
        else if (window.showMsg) { const nm = label(key, r); showMsg(`📖 <b>${nm}</b>${josaOf(nm, '을', '를')} 펼치면 이어서 꾸밀 수 있어요.`); }
    }
    async function gate(pre) {                                                // 다른 페이지에 처음 손댔어요 → 그 페이지로 가기 / 완료하고 여기서 시작 (도련 11-25) · pre = 붙이기 전에 물어요 (아무것도 안 붙었어요 · 도련 12-18)
        const key = curKey();
        if (PG.gating || PG.busy || !on() || (!pre && !dirty(key))) return;
        const L = others(key); if (!L.length) return;
        PG.gating = true;
        try {
            const o = L[0], r = await recOf(o), nm = label(o, r);
            const go = typeof showAsk === 'function'
                ? await showAsk(`✏️ <b>${nm}</b>${josaOf(nm, '을', '를')} 꾸미던 중이에요.${pv(r, false)}<span style="font-size:12px;color:#777;">그 페이지를 완성해야 여기서 꾸밀 수 있으며,<br>완성된 페이지는 고칠 수 없어요</span>`, '그 페이지로 가기', '완성하고 여기서 시작')
                : true;
            if (go !== true && go !== false && pre) return;          // 버튼을 누르지 않고 창이 닫혔어요 = 아무것도 안 해요 (완료하지 않아요 · 도련 12-18)
            if (go !== false) {                                       // 여기 방금 한 것은 없던 일로 (쓴 스티커도 서랍으로) · 버튼 없이 창이 닫혀도 = 완료하지 않고 없던 일로만
                if (dirty(key)) { PG.mute = key; drop(key); if (typeof loadData === 'function') { try { await loadData(); } catch (e) {} } }
                if (go === true) await goDraft(o, r);
            } else await finishOther(o, r);                              // 완료하고 여기서 시작 = 한 번 더 묻지 않고 그 페이지를 드라이브에 올리고 여기서 이어서 꾸며요 (도련 11-25 · 예전 '지우고 여기서 시작')
        } finally { PG.gating = false; ui(); }
    }

    /* ---------- 📍 다른 기기가 꾸미던 페이지 (도련 12-18 '지우면 다른 기기에서 새로 작업 · 안 지우면 새 작업을 못 하게') ----------
       처음 손대는 순간 묻기 : [그 기기 것 지우고 여기서 새로] (한 번 더 확인) = 가져가기 (그 기기는 다음에 켤 때 지우고 알려요) · [그만두기] = 여기서 한 것은 없던 일 (다시 손대면 또 물어요) · 보기는 늘 돼요 */
    async function claim(key) {
        if (PG.claiming || !on() || PG.busy || curKey() !== key || !PG.drafts.has(key)) return;
        const o = window.dwOthers ? dwOthers('dy:' + key)[0] : null; if (!o) { PG.mine.add(key); return; }
        PG.claiming = true;
        try {
            const nm = label(key), sub = s => `<br><span style="font-size:12px;color:#777;">${s}</span>`;
            let a = await showAsk(`📍 <b>${nm}</b>${josaOf(nm, '은', '는')}<br><b>${o.n}</b>에서 ${dwWhen(o.at)}에 꾸미던 중이에요${sub('다꾸완성 전이라 여기서는 안 보여요<br>그 기기 것을 지우면 여기서 새로 꾸밀 수 있어요')}`, '그 기기 것 지우고 여기서 새로', '그만두기');
            if (a === true) a = await showAsk(`🗑 <b>${o.n}</b>에서 꾸미던<br><b>${nm}</b>${josaOf(nm, '을', '를')} 지울까요?${sub('지우면 되살릴 수 없어요<br>그 기기는 다음에 켤 때 지워지고 알려 줘요')}`, '지우고 여기서 새로', '그만두기');
            if (a === true && curKey() === key) { PG.mine.add(key); if (window.dwTake) dwTake(key, o.d); return; }
            PG.mute = key; drop(key);                                         // 그만두기 = 여기서 한 것은 없던 일 (쓴 스티커도 서랍으로)
            if (curKey() === key && typeof loadData === 'function') { try { await loadData(); } catch (e) {} }
            PG.mute = '';
        } finally { PG.claiming = false; ui(); }
    }
    /* 📍 내가 꾸미던 페이지를 다른 기기가 가져갔어요 = 이 기기 것을 지우고 알려 줘요 (켤 때 · 돌아올 때) */
    async function takeCheck() {
        if (!on() || PG.busy || PG.taking || !window.dwTaken) return;
        const L = dwTaken(); if (!L.length) return;
        PG.taking = true;
        try {
            for (const t of L) {
                const had = PG.drafts.has(t.k) || !!(await draftGet(t.k));
                if (had) { drop(t.k); PG.mine.delete(t.k); if (curKey() === t.k && typeof loadData === 'function') { try { await loadData(); } catch (e) {} } }
                dwTakeDone(t.k);
                if (had && window.showMsg) { const nm = label(t.k); await showMsg(`📍 <b>${t.n}</b>에서 ${dwWhen(t.at)}에<br><b>${nm}</b>${josaOf(nm, '을', '를')} 새로 꾸미기로 해서<br>이 기기에서 꾸미던 것은 지웠어요`); }
            }
        } finally { PG.taking = false; ui(); }
    }
    document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(takeCheck, 4000); });   // 돌아오면 (설정을 다시 읽은 뒤)
    addEventListener('focus', () => setTimeout(takeCheck, 4000));
    window.pgTakeCheck = takeCheck;

    /* ---------- 🔁 로그인 뒤 다이어리가 떠오르면 : 꾸미던 페이지가 있어요 (임시보관 = 한 페이지) ---------- */
    async function ask() {
        if (!on() || PG.asked || !(coverOpen() || floating())) return;
        PG.asked = true;
        await takeCheck();                                                    // 📍 다른 기기가 가져간 페이지 = 먼저 지우고 알려요
        const all = await draftsMine(), have = new Set(all.map(r => r.key));
        const orphan = heldKeys().filter(k => !have.has(k) && !PG.drafts.has(k));   // 💾 저장하기 전에 앱이 꺼졌어요 = 그 뒤에 쓴 스티커는 시트로 (그냥 닫기와 같게 · js/tempsave.js · 도련 11-15)
        if (orphan.length && window.ownDropHeld) ownDropHeld(orphan);
        let L = all.filter(r => !PG.drafts.has(r.key)).sort((a, b) => (b.at || 0) - (a.at || 0));
        if (!L.length) { if (!all.length && !PG.drafts.size && window.dwTell) dwTell('dy:', o => '꾸미던 ' + label(o.k.slice(3))); return; }   // 📍 이 기기엔 없고 다른 기기에 꾸미던 페이지 (다꾸완료 전 · 그 기기에서만 · js/tempsave.js)
        if (L.length > 1) { const old = L.slice(1); old.forEach(r => draftDel(r.key)); if (window.ownDropHeld) ownDropHeld(old.map(r => r.key)); L = [L[0]]; }   // 예전에 여러 개 남은 것 = 가장 최근 것만
        const r = L[0], nm = label(r.key, r);
        if (typeof ensureKeyLoaded === 'function') { try { await ensureKeyLoaded(r.key); } catch (e) {} }
        if (drive.loadedDays.has(r.key) && r.base !== fp(PG.orig.has(r.key) ? PG.orig.get(r.key) : store.getItem(r.key))) { drop(r.key); ui(); return; }   // ☁ 그 사이 드라이브가 바뀌었어요 = 드라이브 것 (묻지 않아요) · 못 읽었으면 그대로 두고 다음에
        PG.base.set(r.key, r.base);                                           // 이어서 하면 = 처음 지문 그대로
        const go = typeof showAsk === 'function'
            ? await showAsk(`✏️ <b>${nm}</b>${josaOf(nm, '을', '를')} 꾸미던 중이었어요.${pv(r, false)}<span style="font-size:12px;color:#777;">${hm(r.at || Date.now())}에 꾸미던 모습이에요</span>`   /* 그림 아래 '임시보관한 모습 · 붙인 것' · '완성해야 다이어리에 저장돼요' 줄은 뺐어요 (도련 11-22) */, '이어서 하기', '닫기')
            : true;
        if (go) { PG.drafts.set(r.key, r.txt); PG.at = r.at || Date.now(); if (r.held && window.ownHeldTrim) await ownHeldTrim(r.key, r.held); ui(); await goDraft(r.key, r); return; }   // 쓴 스티커도 저장한 때로 (앱이 갑자기 꺼졌으면 그 뒤에 쓴 것은 시트로)
        PG.drafts.set(r.key, r.txt); PG.at = r.at || Date.now(); if (r.held && window.ownHeldTrim) await ownHeldTrim(r.key, r.held); ui();   // 닫기 (도련 12-18 · 예전 '완료 후 새로하기') = 완료하지 않고 이 기기에 그대로 · 그 페이지를 펼치면 이어서 꾸며요 (미완성 다꾸 닫기와 같아요)
    }

    /* ---------- ✅ 완료 ---------- */
    async function done() {
        const key = curKey();
        if (PG.busy || !on() || PG.done || !dirty(key)) return;
        const ok = typeof showAsk === 'function'
            ? await showAsk('✅ 이 페이지를 <b>완성</b>할까요?<br><span style="font-size:12px;color:#777;">완성하면 이 페이지는 <b>고칠 수 없어요</b><br>스티커를 더 붙이거나 글을 고칠 수도 없어요</span>', '완성', '조금 더 꾸미기')
            : true;
        if (!ok || curKey() !== key) return;
        try { await saveData(false); } catch (e) {}                           // 마지막 손길까지 (이 기기에)
        await finish(key);
    }
    async function finish(key) {                                              // ✅ 완료 = 하나 (이 페이지 ✅ 버튼 · 다른 페이지 '완료하고 여기서 시작' · 도련 11-25)
        const here = key === curKey();
        PG.busy = true; PG.busyKey = key; ui();
        gauge(4, '✏️ 완성 준비 중…');
        let stickersOk = false;
        try {
            gauge(10, '🗄️ 쓴 스티커 정리 중…');
            if (window.ownCommit) await ownCommit(key, p => gauge(10 + p * 50, '🗄️ 쓴 스티커 정리 중…'));
            stickersOk = true;
            gauge(65, '📖 페이지 저장 중…');
            mark(key);
            if (window.dmkLockPage) dmkLockPage(key);                         // 🔒 이 페이지의 바인더는 이제 못 바꿔요 (같은 올리기에 같이 · 도련 11-17)
            const up = typeof flushUpload === 'function' ? await flushUpload({ force: true }) : true;
            if (!up) throw new Error('upload');
            gauge(100, '✅ 완성!');
            await draftDel(key); PG.drafts.delete(key); PG.uns.delete(key);
            await wait(650); gaugeOff();
            if (window.showMsg) showMsg(here ? '✅ 완성했어요!<br><span style="font-size:12px;color:#777;">이 페이지는 이제 고칠 수 없어요</span>' : '✅ 완성했어요!<br><span style="font-size:12px;color:#777;">이제 여기서 이어서 꾸밀 수 있어요</span>');
        } catch (e) {
            console.warn('✅ 완성 저장', e);
            if (!stickersOk && window.ownUnhold) ownUnhold(key);                 // 스티커 칸은 '이어서 지우기'로 (인터넷이 되면)
            if (PG.drafts.has(key) || PG.orig.has(key)) mark(key);              // 페이지는 '못 올린 것 보관'으로 (savePending · 다음에 열면 마저)
            if (window.dmkLockPage) dmkLockPage(key);
            try { if (typeof savePending === 'function') savePending(); } catch (er) {}
            await draftDel(key); PG.drafts.delete(key); PG.uns.delete(key);
            gaugeOff();
            if (window.showMsg) showMsg('📶 지금은 드라이브에 다 올리지 못했어요.<br><span style="font-size:12px;color:#777;">완성한 페이지는 이 기기에 안전하게 보관했어요 · 인터넷이 되면 마저 올려요</span>');
        } finally {
            PG.busy = false; PG.busyKey = ''; if (here) { PG.done = true; PG.key = key; } ui();
        }
    }
    function mark(key) {                                                     // 완료 표시를 달고 보통 저장(드라이브로)
        let d = null; try { d = JSON.parse(store.getItem(key) || 'null'); } catch (e) {}
        d = d && typeof d === 'object' ? d : { v: 3, i: [] };
        d.done = Date.now();
        PG.orig.delete(key); PG.base.delete(key);
        store.setItem(key, JSON.stringify(d));                                // markDirty → 올리기
        try { if (window.deskLastDeco) deskLastDeco(); } catch (e) {}
        try { if (window.dkMark) dkMark(key, true); } catch (e) {}
        try { if (typeof searchTouch === 'function') searchTouch(key); } catch (e) {}
    }

    /* ---------- 💾 임시보관 버튼 (자동으로도 늘 저장 · 누르면 지금 저장하고 알려 줘요) ---------- */
    async function saveNow() {
        const key = curKey();
        if (PG.busy || !on() || PG.done) return;
        try { if (typeof saveData === 'function') await saveData(false); } catch (e) {}
        if (!PG.drafts.has(key) && !held(key)) { if (window.showMsg) showMsg('💾 아직 꾸민 것이 없어요.'); return; }
        await flush(key); ui();
        tsSaved(PG.at, '임시보관은 한 페이지만 돼요 · ✅ 완성해야 다이어리에 저장돼요');
    }

    /* ---------- 게이지 ---------- */
    let G = null;                                                                 // 📊 게이지 = 하나 (js/util.js gaugeOpen · 도련 11-23 · 1421)
    function gauge(p, t) { if (!G || !G.el.isConnected) G = gaugeOpen(t, '창을 닫지 말고 잠깐 기다려 주세요', 'pgGauge'); G.set(p, t); }
    function gaugeOff() { if (G) G.close(); G = null; }

    /* ---------- 아래 가운데 (📔 다이어리모드 = 위 가운데 · css/pagedone.css · 도련 11-15) : ✅ 완료 버튼 · 완료한 페이지 표시 ---------- */
    function ui() {
        let b = q('pgBar');
        if (!b) {
            b = document.createElement('div'); b.id = 'pgBar'; b.className = 'pg-bar';
            b.innerHTML = '<small class="pg-t" id="pgT"></small>';   // 💾 임시보관 · ✅ 완료 단추와 '이 기기에 임시보관' 글은 뺐어요 (도련 12-18 '사용자는 임시보관 · 이 기기를 잘 몰라 · 기기 저장은 숨어서') · 완료 = ✕ 닫기 물음의 다꾸완료
            document.body.appendChild(b);
        }
        const key = curKey(), show = on() && coverOpen() && !(typeof turn !== 'undefined' && turn) && PG.key === key;
        const mode = !show ? '' : PG.done ? 'done' : '';                       // 위 띠 = 완료한 페이지 표시만
        b.className = 'pg-bar' + (mode ? ' on ' + mode : '') + (PG.busy ? ' busy' : '');
        q('pgT').innerHTML = mode === 'done' ? '✅ 완성한 페이지 · 고칠 수 없어요' : '';
        if (show && !PG.gating && !PG.busy && !PG.done && dirty(key) && others(key).length) gate();   // 스티커만 쓰고 아직 저장 전이어도
    }
    setInterval(() => { ui(); if (!PG.asked && on() && (coverOpen() || floating())) ask(); }, 700);   // 다이어리를 덮거나 넘기는 중엔 숨겨요 · 로그인 뒤 떠오르면 물어봐요                                                     // 다이어리를 덮거나 넘기는 중엔 숨겨요

    /* ---------- 완료한 페이지에 새로 붙은 것 = 바로 떼요 (어느 길로 붙였든 · 마지막 안전망) ---------- */
    let mo = null;
    function watch() {
        const c = q('canvasArea'); if (!c || mo) return;
        mo = new MutationObserver(recs => {
            if (!window.pgDoneNow()) return;
            let saved = 0; try { const d = JSON.parse(store.getItem(curKey()) || 'null'); saved = d && Array.isArray(d.i) ? d.i.length : 0; } catch (e) {}
            const boxes = c.querySelectorAll(':scope > .element-box').length;
            if (boxes <= saved) return;                                       // 불러온 것 (저장된 수만큼) 은 그대로
            let hit = false;
            recs.forEach(r => r.addedNodes.forEach(n => { if (n.nodeType === 1 && n.classList && n.classList.contains('element-box') && !n.classList.contains('el-peel-back') && n.isConnected) { n.remove(); hit = true; } }));
            if (hit) window.pgBlock();
        });
        mo.observe(c, { childList: true });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch); else watch();
    /* 📔 다이어리모드 ✕ (도련 11-15 · js/desk.js dkModeExit) : 완료 전 꾸민 게 있으면 [💾 임시보관] [그냥 닫기] (1224 : 🗑 지우기 영구 삭제 · 1221 : 계속 꾸미기 없앰 · 버튼 말고 창이 닫히면 그대로)
       💾 = 이 기기에 그대로 두고 닫기 (다시 펼치면 이어서) · 그냥 닫기 = 그대로 닫기 (꾸미는 동안 이 기기에 늘 담겨서 다시 펼치면 이어서) · 예전 🗑 지우기 = 이 페이지에 꾸민 것을 지우고 닫기 (붙인 스티커는 서랍으로 · 드라이브는 원래 그대로) */
    async function closeAsk() {                                              // 📔 다이어리모드 ✕ (도련 12-18) : [그냥 닫기] = 이 기기에 몰래 저장하고 닫기 (다시 펼치면 이어서) · [다꾸완료 · 완료하면 수정불가] = 완료 (드라이브) · 창만 닫히면 그대로
        const key = curKey();
        if (!on() || PG.busy || PG.done || !key || !dirty(key)) return !PG.busy;
        const a = q('customAlertConfirmBtn'), b = q('customAlertCancelBtn'), oa = a.innerHTML, ob = b.innerHTML;
        a.innerHTML = '다꾸 완성<small class="pg-ok-sub">완성 된 다꾸는 고정으로 저장되어 수정불가</small>'; b.innerHTML = '미완성 다꾸 닫기<small class="pg-ok-sub">미완성 다꾸는 이 기기에서만 이어서 작업가능</small>';   // 단추 글 (도련 12-18)
        let r; try { r = await showMsg('✏️ 꾸미던 페이지를 어떻게 할까요?', true); } finally { a.innerHTML = oa; b.innerHTML = ob; }
        if (r !== true && r !== false) return false;                          // 물음 창만 닫혔어요 = 계속 꾸미기
        if (curKey() !== key) return false;
        try { if (typeof saveData === 'function') await saveData(false); } catch (e) {}   // 마지막 손길까지 (이 기기에)
        if (r === false) { await flush(key); return true; }                   // 그냥 닫기 = 이 기기에 저장 (글로 알리지 않아요)
        await finish(key); return true;                                       // 다꾸완료 = 드라이브로 (못 올리면 finish 가 이 기기에 두고 다음에 마저 올려요)
    }
    window.pgCloseAsk = closeAsk;
    window.pgDone = done; window.pgDoneOf = pgDoneOf;
    window.pgTest = () => ({ uns: [...PG.uns], key: PG.key, done: PG.done, drafts: [...PG.drafts.keys()], orig: [...PG.orig.keys()], busy: PG.busy, at: PG.at, gating: PG.gating });
    window.pgSaveNow = saveNow;
})();
