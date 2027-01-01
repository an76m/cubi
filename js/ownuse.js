/* 말랑달콤 다이어리 - js/ownuse.js
   ✂️ 한 칸 쓰기 : 붙이기 · 페이지 완료 · 그냥 닫기
   쓰는 부품 : ownlist · own · ownalb · pagedone · ownpic · app · devsave */

        /* ---------- 📂 종이 한 장 열기 : 늘 드라이브의 지금 모습 (다른 기기에서 쓴 칸은 비어 있어요) ---------- */
        async function ownSheet(id, moved) {                                    // moved = 🤍 칸이 모두 이형지북에 가 있는 시트도 (↩ 제자리로 돌려놓을 때 · abtouch.js abRelBack)
            if (SHOP_TRY.own) { const e = Object.values(SHOP_TRY.own).flat().find(x => x.id === id); if (e) return { e, s: e }; }   // 🏪 써 볼 것 (js/desktry.js)
            ownReady();
            return ownSerial(async () => {
                const k = await ownFindKind(id); if (!k) { ownTell(); return null; }
                const list = await ownIdxRead(k);
                ownSetKind(k, list);
                const e = list.find(x => x.id === id);
                if (!e || !(ownAlive(e) || (moved && !e.bin && ownMoved(e).length))) { ownTell(); return null; }
                let s;
                try { s = await ownEntSheet(e, list); } catch (er) { if (er && er.code === 'gone') { ownTell(); return null; } throw er; }
                for (const c of ownMoved(e)) await ownGhostCell(s, c);             // 🤍 이형지북에 가 있는 칸은 빈 칸으로 · 뗀 자리는 그림 모양 (도련 11-23 · 네모 아니게)
                for (const p of ownPendGet()) { if (p.s !== id) continue; if (p.q) s.q = Math.max(0, (s.q || 0) - p.q); else await ownGhostCell(s, p.k); }   // 이 기기에서 쓰는 중인 칸 · 수량
                const pp = ownPendGet().find(p => p.p && p.s === id);               // 📄 완료 전에 오린 모조지 = 이 기기의 남은 종이로
                if (pp) { const r = await ownPaperGet(id); if (r && r.img) { s.imgs = [r.img]; s.x = Object.assign({}, s.x, { grained: 1 }, r.a0 && !(s.x && s.x.a0) ? { a0: r.a0 } : {}); } if (pp.left <= OWN_PAPER_END) return null; }
                if (s.q0 && s.q <= 0) return null;
                return { e, s };
            });
        }
        /* ---------- ✂️ 한 칸 쓰기 (페이지에 붙고 저장된 순간) ----------
           el : 붙은 페이지 요소 (다른 기기에서 이미 쓴 칸이면 페이지에서 빼요) */
        /* 📄 완료 전 모조지 = 남은 종이 그림을 이 기기(IndexedDB)에 · 종이마다 마지막 것 하나 (도련 11-14) */
        let ownPdbP = null;
        const ownPdb = () => (window.dvNoSave && dvNoSave()) ? Promise.resolve(memIdb('mallang-ownpaper')) : ownPdbP || (ownPdbP = new Promise(ok => { try { const r = indexedDB.open('mallang-ownpaper', 1); r.onupgradeneeded = () => r.result.createObjectStore('d'); r.onsuccess = () => ok(r.result); r.onerror = r.onblocked = () => ok(null); } catch (e) { ok(null); } }));   // 🫧 로그인 없이 = 메모리 (도련 12-02)
        async function ownPdTx(mode, fn) { const d = await ownPdb(); if (!d) throw new Error('idb'); return new Promise((ok, no) => { try { const t = d.transaction('d', mode), r = fn(t.objectStore('d')); t.oncomplete = () => ok(r ? r.result : true); t.onerror = t.onabort = () => no(t.error); } catch (e) { no(e); } }); }
        const ownPdKey = id => (O.kw || ownWho()) + '|' + id;
        const OWN_PC = new Map();                                                // 📄 남은 종이 그림 (이 기기 · 방금 것 기억 = 임시보관 때 기다리지 않고 바로 담아요)
        const ownPaperPut = (id, r) => { const v = Object.assign({ at: Date.now() }, r); OWN_PC.set(id, v); return ownPdTx('readwrite', st => st.put(v, ownPdKey(id))); };
        const ownPaperGet = id => ownPdTx('readonly', st => st.get(ownPdKey(id))).then(r => { if (r && !OWN_PC.has(id)) OWN_PC.set(id, r); return r; }).catch(() => null);
        const ownPaperDel = id => { OWN_PC.delete(id); return ownPdTx('readwrite', st => st.delete(ownPdKey(id))); };
        function ownPendGet() { try { const o = JSON.parse(localStorage.getItem(OWN_PEND) || '{}'); return Array.isArray(o[O.kw || ownWho()]) ? o[O.kw || ownWho()] : []; } catch (e) { return []; } }
        function ownPendSet(arr) {
            if (ownMode() === 'mem') return;                                    // 👀 구경만은 남기지 않아요
            try { const o = JSON.parse(localStorage.getItem(OWN_PEND) || '{}'); if (arr.length) o[O.kw] = arr; else delete o[O.kw]; localStorage.setItem(OWN_PEND, JSON.stringify(o)); } catch (e) {}
        }
        function ownUse(id, k, el) { return ownOp(id, { k }, el); }                     // 칸 하나
        function ownQty(id, q, el) { return ownOp(id, { q: Math.max(1, Math.round(q)) }, el); }   // 수량 (테이프 길이 · 떡메 · 메모지 · 속지)
        function ownPaper(id, img, th, left, el, a0) { return ownOp(id, { img, th, left, a0 }, el); }   // 📄 모조지 : 남은 종이 그림으로 바꾸기 (left : 남은 비율)
        function ownOp(id, op, el) {
            if (shopTryOn()) return Promise.resolve(true);                          // 🏪 시연 = 내 스티커는 안 줄어요
            ownReset();
            if (window.pgDoneNow && pgDoneNow()) { if (window.pgBlock) pgBlock(); return Promise.resolve(false); }   // ✅ 완료한 페이지 = 더 못 붙여요 (js/pagedone.js)
            if (window.dgDone) dgDone();                                             // 🩷 처음 붙였으면 다꾸하는 법 메모는 끝 (js/dkguide.js)
            const hk = window.pgHoldKey ? pgHoldKey() : '';                     // 📄 모조지도 (도련 11-14 : 남은 종이 그림은 이 기기 IndexedDB 에)   // ✅ 완료 전 다이어리 페이지 = 쓴 칸은 이 기기에만 적어 두고 ✅ 완료할 때 한꺼번에 (ownCommit · 도련 11-14 : 드라이브 요청 줄이기)
            if (op.img == null) {                                                 // 칸 · 수량은 끊겨도 다음에 이어서 지워요 (이 기기에 기억)
                const pend = ownPendGet();
                const kk = ownKindOf(id);                                          // 종류도 기억해요 (이어서 지울 때 그 종류 목록만 읽게)
                if (op.q) pend.push(Object.assign({ s: id, q: op.q, t: Date.now(), n: ownRid(), kk }, hk ? { h: hk } : {}));
                else if (!pend.some(p => p.s === id && p.k === op.k)) pend.push(Object.assign({ s: id, k: op.k, t: Date.now(), kk }, hk ? { h: hk } : {}));
                ownPendSet(pend); op.n = op.q ? pend[pend.length - 1].n : '';
            } else if (hk) {                                                      // 📄 모조지 완료 전 : 마지막 남은 종이만 기억 (그림 = 이 기기 · 표시 = 이 기기 목록)
                const pend = ownPendGet().filter(p => !(p.p && p.s === id && p.h === hk));
                pend.push({ s: id, p: 1, h: hk, kk: ownKindOf(id), t: Date.now(), th: op.th || '', left: op.left, a0: op.a0 || 0 });
                ownPendSet(pend);
                ownPaperPut(id, { h: hk, img: op.img, th: op.th || '', left: op.left, a0: op.a0 || 0 }).catch(e => console.warn('📄 모조지 이 기기 보관', e));
            }
            if (O.idx) {                                                          // 이 기기에서는 바로 빠져 보여요
                const e = O.idx.find(x => x.id === id);
                if (e) { if (op.q) e.q = Math.max(0, e.q - op.q); else if (op.img != null) { if (op.th) e.th = op.th; if (op.left <= OWN_PAPER_END) { e.q0 = 1; e.q = 0; } } else if (!e.u.includes(op.k)) e.u.push(op.k); if (!ownHas(e)) O.spent.add(id); }
                OWN_KS.forEach(k => { const d = O.kd[k]; if (d && d.live) d.live = d.live.filter(ownAlive); }); ownMerge(); ownTell();
            }
            if (hk) return Promise.resolve(true);                                // ✅ 완료 전 = 드라이브는 아직 그대로 (이 기기 화면에서만 빠져 보여요)
            const kk = ownKindOf(id);
            return ownSerial(() => ownSpend(id, op, el, kk));
        }
        /* ✅ 다이어리 페이지 완료 (도련 11-14 · js/pagedone.js) : 그 페이지에서 쓴 칸 · 수량(h = 페이지 키)을 종이마다 한 번에 드라이브에
           - 종류마다 목록 1번 읽기 + 종이마다 1번 읽고 1번 새로 쓰기 + 옛 종이 지우기 + 목록 1번 쓰기 (한 장씩 할 때보다 요청이 아주 적어요)
           - 실패하면 throw : 그 칸들은 이 기기에 그대로 남아요 (ownUnhold 로 풀면 ownReplay 가 인터넷이 되면 이어서 지워요)
           - 다른 기기에서 이미 쓴 칸 · 다 쓴 묶음 = 그 스티커를 페이지에서 조용히 빼고 완료해요 (도련 11-22 '스티커는 1번 쓰면 살아나면 안 돼 · 알려 주지 마') */
        const ownHeld = hk => ownPendGet().filter(p => p.h === hk);
        async function ownCommit(hk, prog) {
            const ops = ownHeld(hk); if (!ops.length) { if (prog) prog(1); return true; }
            return ownSerial(async () => {
                const byK = new Map();
                for (const p of ops) { let k = p.kk && OWN_KIND[p.kk] ? p.kk : await ownFindKind(p.s); if (!k) continue; if (!byK.has(k)) byK.set(k, []); byK.get(k).push(p); }
                const N = [...byK.values()].reduce((a, L) => a + new Set(L.map(p => p.s)).size, 0) || 1, done = [], dead = new Set(); let n = 0;   // dead = 이미 쓴 칸 'id:칸' · 'id:*' 종이째
                for (const [k, L] of byK) {
                    const list = await ownIdxRead(k), kills = [];
                    const bySheet = new Map(); L.forEach(p => { if (!bySheet.has(p.s)) bySheet.set(p.s, []); bySheet.get(p.s).push(p); });
                    for (const [id, P] of bySheet) {
                        const e = list.find(x => x.id === id);
                        let s = null; if (e) { try { s = await ownEntSheet(e, list); } catch (er) { if (!(er && er.code === 'gone')) throw er; } }
                        if (!e || !s) { O.spent.add(id); dead.add(id + ':*'); n++; if (prog) prog(n / N); continue; }
                        let end = false, slot = false;
                        for (const p of P) {
                            if (p.p) { const r = await ownPaperGet(id); if (r && r.img) { s.imgs = [r.img]; if (r.th) e.th = r.th; s.x = Object.assign({}, s.x, { grained: 1 }, r.a0 && !(s.x && s.x.a0) ? { a0: r.a0 } : {}); end = r.left <= OWN_PAPER_END; } continue; }   // 📄 모조지 = 남은 종이 그림으로
                            if (p.q) { s.q = Math.max(0, (s.q || 0) - p.q); e.q = s.q; end = s.q <= 0; }
                            else if (s.imgs[p.k] != null) { await ownGhostCell(s, p.k); slot = true; }
                            else if (p.k != null) dead.add(id + ':' + p.k);                   // 📱 다른 기기에서 이미 쓴 칸
                        }
                        if (slot) { e.u = ownUsedOf(s, e); end = ownEnd(e); }
                        if (end) { list.splice(list.indexOf(e), 1); O.spent.add(id); kills.push(e.f); if (e.ref) await ownRefSpend(list, e, kills); }   // 🤍 이형지북 스티커 = 원래 시트 그 칸도
                        else { if (slot && e.th && !e.us) e.th = await ownThumb(ownMask(s, e), 0, s.gh); const old = e.f; e.f = await ownFileNew(s); kills.push(old); }
                        n++; if (prog) prog(n / N);
                    }
                    await ownIdxWrite(k, list);
                    for (const f of kills) await ownFileKill(f).catch(er => console.warn('옛 종이 파일을 지우지 못했어요 (다음에 다시) :', er));
                    done.push([k, list]);
                }
                for (const p of ops) if (p.p) await ownPaperDel(p.s).catch(() => {});
                if (dead.size) ownDeadOut(hk, dead);                               // 🚫 한 번 쓴 스티커는 두 번 안 붙어요 (조용히 페이지에서 빼요)
                ownPendSet(ownPendGet().filter(p => p.h !== hk));                 // 먼저 지우고 목록을 얹어야 두 번 빠져 보이지 않아요
                done.forEach(([k, list]) => ownSetKind(k, list)); ownTell();
                return true;
            });
        }
        function ownDeadOut(hk, dead) {                                          // 그 페이지에서 이미 쓴 칸의 스티커 빼기 (저장된 글 + 화면)
            const hit = ow => { const i = String(ow || '').lastIndexOf(':'); return i > 0 && (dead.has(ow) || dead.has(ow.slice(0, i) + ':*')); };
            try { const d = JSON.parse(store.getItem(hk) || 'null'); if (d && Array.isArray(d.i)) { const n = d.i.length; d.i = d.i.filter(it => !hit(it && it.ow)); if (d.i.length !== n) store.putLoaded(hk, JSON.stringify(d)); } } catch (e) {}
            document.querySelectorAll('#canvasArea [data-own]').forEach(el => { if (hit(el.dataset.own)) el.remove(); });
        }
        function ownUnhold(hk) { ownPendSet(ownPendGet().map(p => { if (p.h === hk) { const q = Object.assign({}, p); delete q.h; return q; } return p; })); }   // 완료했는데 못 올렸어요 → 보통 '이어서 지우기'로 (인터넷이 되면 ownReplay)
        function ownDropHeld(keys) { const K = new Set(keys); ownPendGet().forEach(p => { if (p.p && p.h && K.has(p.h)) ownPaperDel(p.s).catch(() => {}); }); ownPendSet(ownPendGet().filter(p => !(p.h && K.has(p.h)))); O.spent = new Set(); O.kd = {}; O.idx = null; O.album = null; ownTell(); }   // 목록은 다음에 볼 때 다시 읽어요   // 🆕 처음부터 = 쓴 칸이 시트로 돌아가요
        /* 💾 그냥 닫기 = 마지막 임시보관 때로 (도련 11-15 · js/tempsave.js · js/pagedone.js) : 그 페이지에서 쓴 칸 · 수량 · 📄 모조지 종이를 저장한 때 모습으로
           ownHeldSnap(페이지) = 지금 쓴 것 + 모조지 남은 종이 그림 (임시보관할 때 같이 담아요) · ownHeldTrim(페이지, 담아 둔 것) = 그 뒤에 쓴 것은 시트로 돌려요 */
        const ownOpId = p => p.p ? 'p|' + p.s : p.q ? 'q|' + p.n : 'k|' + p.s + '|' + p.k;
        function ownHeldSnap(hk) {                                               // 바로 (기다리지 않아요 · 앱을 내릴 때도 담기게) · 종이 그림 = 방금 것
            const ops = ownHeld(hk).map(p => Object.assign({}, p)), papers = {};
            for (const p of ops) if (p.p && OWN_PC.has(p.s)) papers[p.s] = OWN_PC.get(p.s);
            return { ops, papers };
        }
        async function ownHeldTrim(hk, snap) {
            const keep = new Map(((snap && snap.ops) || []).map(p => [ownOpId(p), p])), papers = (snap && snap.papers) || {};
            const mine = ownHeld(hk), rest = ownPendGet().filter(p => p.h !== hk);
            for (const p of mine) if (p.p && !keep.has(ownOpId(p))) await ownPaperDel(p.s).catch(() => {});   // 📄 저장 뒤에 처음 오린 종이 = 처음 종이로
            for (const p of keep.values()) if (p.p && papers[p.s]) await ownPaperPut(p.s, papers[p.s]).catch(() => {});   // 📄 저장한 때 남은 종이 그림으로
            ownPendSet(rest.concat([...keep.values()]));                          // 쓴 칸 · 수량 = 저장한 때 그대로 (그 뒤에 쓴 것은 시트로 · 그 뒤에 돌려놓은 것은 다시 쓴 것으로)
            O.spent = new Set(); O.kd = {}; O.idx = null; O.album = null; ownTell();   // 목록은 다음에 볼 때 다시 읽어요
        }
        const OWN_PAPER_END = .04;                                                // 📄 남은 종이가 이만큼보다 적으면 다 쓴 종이
        async function ownSpend(id, op, el, kk) {
            const done = () => ownPendSet(ownPendGet().filter(p => !(p.s === id && (op.q ? p.n === op.n : p.k === op.k))));
            let list, k = kk && OWN_KIND[kk] ? kk : '';
            try { if (!k) k = await ownFindKind(id); list = k ? await ownIdxRead(k) : []; }
            catch (e) { ownRetryLater(); throw e; }                              // 인터넷이 끊겼어요 → 나중에 이어서 (이 기기에서는 이미 빠져 보여요)
            const e = list.find(x => x.id === id);
            let s = null;
            if (e) { try { s = await ownEntSheet(e, list); } catch (er) { if (!(er && er.code === 'gone')) { ownRetryLater(); throw er; } } }
            const gone = !e || !s || (op.q ? !(s.q > 0) : op.img != null ? false : s.imgs[op.k] == null);
            if (gone) {                                                          // 📱 다른 기기에서 이미 쓴 칸 · 다 쓴 묶음
                done(); ownGone(el); if (!e || !s || op.q) O.spent.add(id);
                if (k) ownSetKind(k, list); ownTell();
                return false;
            }
            let end;
            if (op.q) { s.q = Math.max(0, s.q - op.q); e.q = s.q; end = s.q <= 0; }
            else if (op.img != null) { s.imgs = [op.img]; if (op.th) e.th = op.th; s.x = Object.assign({}, s.x, { grained: 1 }, op.a0 && !(s.x && s.x.a0) ? { a0: op.a0 } : {}); end = op.left <= OWN_PAPER_END; }   // a0 : 처음 종이의 잉크 양 (남은 비율 재기)
            else {
                await ownGhostCell(s, op.k);                                    // 👻 뗀 자리 = 그림 모양 그대로 (모양만 · 도련 11-09)
                e.u = ownUsedOf(s, e);
                end = ownEnd(e);
            }
            const old = e.f, kills = [];
            try {
                if (end) { list.splice(list.indexOf(e), 1); O.spent.add(id); if (e.ref) await ownRefSpend(list, e, kills); }   // 마지막 칸 · 다 쓴 묶음 → 종이째 사라져요 · 🤍 이형지북 스티커 = 원래 시트 그 칸도
                else {
                    if (op.k != null && e.th && !e.us) e.th = await ownThumb(ownMask(s, e), 0, s.gh);   // 바구니 미리보기도 뗀 자리가 비게
                    e.f = await ownFileNew(s);                                   // 새 파일로 바꿔 쓰고 옛 것은 완전 삭제 (옛 버전 기록으로 되살릴 수 없게)
                }
                await ownIdxWrite(k, list);
            } catch (er) { if (e.f !== old) ownFileKill(e.f).catch(() => {}); ownRetryLater(); throw er; }
            for (const f of [old].concat(kills)) await ownFileKill(f).catch(er => console.warn('옛 종이 파일을 지우지 못했어요 (다음에 다시) :', er));
            done();
            ownSetKind(k, list); ownTell();
            return true;
        }
        function ownGone(el) {
            if (!el) return;                                                     // 이어서 지우기(ownReplay) : 이미 지운 칸이면 조용히
            if (el.isConnected) {
                el.remove();
                if (typeof saveData === 'function') saveData(false);
            }
            if (typeof showMsg === 'function') showMsg('📱 이 스티커는 <b>다른 기기에서 이미 썼어요.</b><br><span style="font-size:12px;color:#777;">스티커는 한 번만 쓸 수 있어서 페이지에서 뺐어요.</span>');
        }
        let ownRetryT = 0;
        function ownRetryLater() { clearTimeout(ownRetryT); ownRetryT = setTimeout(ownReplay, 30000); }
        async function ownReplay() {
            if (!ownMode()) return;
            for (const p of ownPendGet()) {
                if (p.h) continue;
                if (p.p) {                                                       // 📄 완료했는데 못 올린 모조지 → 남은 종이 그림으로 마저
                    const r = await ownPaperGet(p.s).catch(() => null);
                    try { if (r && r.img) await ownSerial(() => ownSpend(p.s, { img: r.img, th: r.th, left: r.left, a0: r.a0 }, null, p.kk)); await ownPaperDel(p.s).catch(() => {}); ownPendSet(ownPendGet().filter(q => !(q.p && q.s === p.s && !q.h))); } catch (e) { return; }
                    continue;
                }
                try { await ownSerial(() => ownSpend(p.s, p.q ? { q: p.q, n: p.n } : { k: p.k }, null, p.kk)); } catch (e) { return; }
            }   // h = ✅ 완료 전 페이지 칸 (완료할 때 ownCommit)
        }
        window.addEventListener('online', () => { if (ownPendGet().some(p => !p.h)) ownReplay(); });

        window.ownCommit = ownCommit; window.ownPaperGet = ownPaperGet; window.ownUnhold = ownUnhold; window.ownDropHeld = ownDropHeld; window.ownHeld = ownHeld; window.ownHeldSnap = ownHeldSnap; window.ownHeldTrim = ownHeldTrim;
        window.ownSheet = ownSheet; window.ownUse = ownUse; window.ownQty = ownQty; window.ownPaper = ownPaper; window.ownPendGet = ownPendGet;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['ownuse'] = true;
