/* 말랑달콤 다이어리 - js/draft.js
   📱 도안 임시보관 · 도안앱 설정
   쓰는 부품 : drvfile · tempsave · drvname · devsave · pend · drive · drvsave */

        /* 📱 그림판 · 소품 💾 임시보관 = 이 기기에만 (IndexedDB 'mallang-ppdraft' · 계정마다 · 종류마다 하나 · 자동으로도 · js/padpaint.js · js/propmaker.js)
           ⛔ 임시보관은 드라이브에 올리지 않아요 · 올리는 것 = ✅ 완성했을 때 한 번 (도련 12-30 '임시보관은 요청을 줄이기 위해서 내가 도입한 시스템 · 모든 임시보관은 올리면 안돼')
           - 이 기기 칸 = { k, at 고친 때, obj } · 도안완성 · 빈 도안 = 지워요 */
        let ppdbP = null;
        const ppdb = () => (window.dvNoSave && dvNoSave()) ? Promise.resolve(memIdb('mallang-ppdraft')) : ppdbP || (ppdbP = new Promise(ok => { try { const r = indexedDB.open('mallang-ppdraft', 1); r.onupgradeneeded = () => r.result.createObjectStore('d'); r.onsuccess = () => ok(r.result); r.onerror = r.onblocked = () => ok(null); } catch (e) { ok(null); } }));   // 🫧 로그인 없이 = 메모리 (도련 12-02)
        async function ppdTx(mode, fn) { const d = await ppdb(); if (!d) throw new Error('이 기기에 저장할 수 없어요'); return new Promise((ok, no) => { try { const t = d.transaction('d', mode), r = fn(t.objectStore('d')); t.oncomplete = () => ok(r ? r.result : true); t.onerror = t.onabort = () => no(t.error || new Error('idb')); } catch (e) { no(e); } }); }
        const ppdKey = k => pendWho() + '|' + k;
        async function draftRec(k) { return await ppdTx('readonly', st => st.get(ppdKey(k))) || null; }
        window.draftHas = async k => { const r = await draftRec(k); return r ? { at: r.at } : null; };
        window.draftRead = async k => { const r = await draftRec(k); return r ? r.obj : null; };
        window.draftWrite = async (k, obj) => { if (window.shopTryOn && shopTryOn()) return; const at = Date.now(); await ppdTx('readwrite', st => st.put({ k, at, obj }, ppdKey(k))); if (window.dwSet) dwSet('pp:' + k, draftBlank(obj) ? 0 : at); };   // 📍 다른 기기 알림 칸 (js/tempsave.js)
        window.draftDrop = async k => { if (window.shopTryOn && shopTryOn()) return; await ppdTx('readwrite', st => st.delete(ppdKey(k))); if (window.dwSet) dwSet('pp:' + k, 0); };
        const dzOn = () => drive.ready && !drive.guest && !drive.local && !drive.wiped && !drive.stopped, dzDir = make => getFolder(dirPath(DIRS.design), make);
        let dzP = Promise.resolve();
        /* ⚙ 도안앱 설정 (도련 12-29 '도안앱에서 저장할 것이 나오면 모두 도안 폴더에') = 도안 / 설정.json 하나 { v, at, d: { cols ⭐ 내 색, stamps 🖼 내 스탬프, ui 🎨 화면 꾸미기, p3 🖨️ 고른 3D 프린터 } }
           - 쓰는 곳 = 이 브라우저 칸 (SET_K) 에 적고 dzSetTouch() · 올리기 = 그림판을 닫거나 앱을 내릴 때 바뀐 게 있으면 한 번 (dzSetPush · 그리던 도안은 안 올려요) · 받기 = 앱을 열 때 dzSetPull() (이번에 한 번 묻고 바뀌었을 때만 읽어요) → 'dzset' 알림
           - 새 설정 = SET_K 에 한 칸 · 계정이 바뀌면 = 그 계정 것으로 갈아 끼워요 (앞 계정 것은 SET_M|계정 에) */
        const SET_K = { cols: 'malang_pp_mycols', stamps: 'malang_pp_mystamps', ui: 'ppUi', p3: 'malang_pp_p3' }, SET_M = 'malang_pp_set', SET_F = '설정.json';
        const setJ = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }, setW = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { console.warn('⚙ 도안앱 설정', e); } };
        const setAll = () => { const d = {}; for (const k in SET_K) { const v = setJ(SET_K[k]); if (v != null) d[k] = v; } return d; }, setFill = d => { for (const k in SET_K) setW(SET_K[k], d[k]); window.dispatchEvent(new Event('dzset')); };
        function setMeta() {                                                    // 이 계정 칸 { who, at 고친 때, up 올린 때, fid, mt }
            const who = pendWho(); let m = setJ(SET_M); if (m && m.who === who) return m;
            if (m) { setW(SET_M + '|' + m.who, { m, d: setAll() }); const o = setJ(SET_M + '|' + who); setFill(o && o.d || {}); m = o && o.m || { who, at: 0, up: 0 }; }
            else m = { who, at: Object.keys(setAll()).length ? Date.now() : 0, up: 0 };
            setW(SET_M, m); return m;
        }
        window.dzSetTouch = () => { if (!dzOn() || (window.shopTryOn && shopTryOn())) return; const m = setMeta(); m.at = Math.max(Date.now(), m.at + 1); setW(SET_M, m); };
        let setAsk = '';
        async function setPull() {
            const m = setMeta(), dir = await dzDir(false), f = dir && await findFile(dir, SET_F); if (!f || (f.id === m.fid && f.modifiedTime === m.mt)) return;
            const o = JSON.parse(await readFileText(f.id)); if (!o || !o.d) throw new Error('설정.json'); const n = setMeta(); if (n.who !== m.who) return;
            if (!n.fid) { const a = setAll(), b = o.d, two = (k, id, z) => { const S = new Set(), L = [...(b[k] || []), ...(a[k] || [])].filter(q => !S.has(id(q)) && S.add(id(q))).slice(0, z); return L.length ? L : null; };   // 처음 만난 기기 = 둘을 합쳐요
                const d = Object.assign({}, a, b, { cols: two('cols', q => q, 12), stamps: two('stamps', q => q.id, 8) }), same = k => (d[k] || []).length === (b[k] || []).length; setFill(d); n.up = o.at; n.at = same('cols') && same('stamps') ? o.at : Math.max(Date.now(), o.at + 1); }
            else if (n.at <= n.up || o.at > n.at) { setFill(o.d); n.at = n.up = o.at; }
            n.fid = f.id; n.mt = f.modifiedTime; setW(SET_M, n);
        }
        window.dzSetPull = () => { if (!dzOn() || setAsk === pendWho()) return Promise.resolve(); setAsk = pendWho(); return (dzP = dzP.then(setPull).catch(e => { setAsk = ''; console.warn('⚙ 도안앱 설정 받기', e); })); };
        async function setPush() {
            let m = setMeta(); if (m.at <= m.up) return; if (!m.fid) { await setPull(); m = setMeta(); if (m.at <= m.up) return; }
            const at = m.at, body = JSON.stringify({ v: 1, at, d: setAll() }), dir = await dzDir(true); let f;
            try { f = await driveUpsert(dir, SET_F, m.fid, body); } catch (e) { if (!m.fid || !(e && e.code === 'gone')) throw e; f = await driveUpsert(dir, SET_F, null, body); }
            const n = setMeta(); if (n.who !== m.who) return; n.up = at; n.fid = f.id; n.mt = f.modifiedTime; setW(SET_M, n);
        }
        window.dzSetPush = () => { if (!dzOn() || (window.shopTryOn && shopTryOn())) return Promise.resolve(); return (dzP = dzP.then(setPush).catch(e => console.warn('⚙ 도안앱 설정 올리기 (다음에 다시)', e))); };
        const draftBlank = o => !!o && Array.isArray(o.layers) && !(o.pcs && o.pcs.length) && o.layers.every(L => !L || L.type === 'paper' || L.type === 'fx' || (L.type === 'px' && !L.png) || (L.type === 'vec' && !(L.shapes && L.shapes.length)) || (L.type === 'mo' && !L.mo) || (L.type === 'svg' && !(L.els && L.els.length)) || (L.type === 'css' && !((L.blocks || []).length || (L.kids || []).length)));   // 🫙 종이만 있는 임시보관 = 다른 기기 알림에 안 적어요 (도련 12-23 '아이패드엔 종이만 있는데 피씨에 알림')
        if (window.dwProv) dwProv('pp', async () => { const o = []; for (const k of Object.values(window.PP_DRAFT_K || {})) { const r = await draftRec(k); if (r && !draftBlank(r.obj)) o.push(['pp:' + k, r.at]); } return o; });   // 📍 이 기기 그림판 임시보관 = 종류마다

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['draft'] = true;
