/* 말랑달콤 다이어리 - js/ownheal.js
   🛟 목록 되살리기 · 빠진 종이 찾기
   쓰는 부품 : ownlist · own · drvfile · pref · ownpic · drvname · ownlock */

        /* 🛟 목록 되살리기 (도련 10-26 · 11-05 종류마다) : 그 종류 목록 파일이 없어졌거나 깨졌을 때만
           - 그 종류 폴더의 백업 목록(받은 때 · 바구니 미리보기 · 이름)을 바탕으로, 그 폴더에 실제로 남은 종이 파일을 모두 읽어 맞춰요 (_ 로 시작하는 목록 · 스티커첩 · 백업 파일은 빼요)
           - 백업 뒤에 받은 종이도 폴더에 있으니 다시 들어가요 · 다 써서 지운 종이는 폴더에 없으니 안 들어가요 · 쓴 칸 · 남은 수량은 종이 파일 그대로
           - 같은 종이 파일이 둘이면(옛 파일을 못 지운 채) 나중 것만 · 다른 계정 파일이라 하나도 못 풀면 되살리지 않아요 (null → 'corrupt')
           - 바인더 · 이형지 자리는 그 종류 스티커첩(또는 그 백업)이 기억해요
           - 목록이 없고 백업도 없으면 처음 쓰는 종류 → [] (한 번 보고 나면 다시 찾지 않아요) · 목록이 깨졌으면 백업이 없어도 종이 파일로 되살려요 */
        /* 종이 파일 하나 → 목록 한 칸 (되살리기 ownRescue · 🗓 빠진 종이 점검 ownOrphanHeal 이 같이 써요) */
        async function ownEntOf(x, s, k) {
            const id = s.id, sx = s.x || {};
                const e = { id, at: Date.parse(x.createdTime) || Date.now(), from: s.from || 'basic', nm: s.nm || '' };
                e.f = x.id; e.k = s.k || e.k || k; e.n = s.imgs.length || 1;
                e.u = s.imgs.map((v, j) => v == null ? j : -1).filter(j => j >= 0); delete e.m;   // 🤍 이형지북 스티커는 되살리지 못해요 → 그 칸은 시트로 돌아와요
                if (s.q0) { e.q0 = s.q0; e.q = Math.max(0, +s.q || 0); }
                if (s.ts) e.ts = 1;
                if (s.b) e.b = s.b;
                if (s.start) e.start = 1; if (s.via) e.via = s.via; if (s.rel) e.rel = 1;   // 🛟 종이 파일에서 되살릴 때 표시도 (도련 11-09)
                if (sx.pad || sx.lf || sx.pp || sx.glue || sx.bg) e.x = { pad: sx.pad, lf: sx.lf, pp: sx.pp, glue: sx.glue, bg: sx.bg, w: sx.w, h: sx.h, tc: sx.tc };   // w · h · tc = 그림 메모지 크기 · 글자색
                if (e.k === 'tape') e.th = s.imgs.find(Boolean) || '';            // 🎀 테이프 = 테이프 그림 그대로 (받을 때처럼 · 정사각형 미리보기면 책상 롤이 하얗게 보여요 · 11-11)
                else if (e.k === 'tk' && sx.pad === 'my') e.th = s.imgs[0] || '';
                else if (!(e.k === 'memo' && sx.pp && sx.pp !== 'img')) e.th = await ownThumb(s.imgs).catch(() => '');
            return e;
        }
        /* 🗓 빠진 종이 점검 (도련 12-02 · js/sched.js) : 받기 중간에 끊기면 종이 파일은 생겼는데 목록에 못 들어가요 (ownAddMany = 종이 먼저 → 목록)
           → 그 종류 폴더의 종이 중 목록에 없는 것 (만든 지 3분 넘음 · 영구삭제 아님) = 목록 끝에 더해요 · 종류마다 하루 한 번 · 목록이 있을 때만 (없으면 ownRescue) */
        async function ownOrphanHeal(k) {
            const dir = await ownKindDir(k, false); if (!dir) return 0;
            const list = await ownIdxRead(k); if (!Array.isArray(list)) return 0;
            const files = (await driveList(`'${dir}' in parents and trashed=false and mimeType!='${FOLDER_MIME}'`, 'id,name,createdTime', true)).filter(x => ownIsPaper(k, x.name));
            const knownF = new Set(list.map(e => e.f)), knownI = new Set(list.map(e => e.id));
            const goneS = new Set((ownK(k).gone || []).map(x => x.u));
            const cand = files.filter(x => !knownF.has(x.id) && Date.now() - Date.parse(x.createdTime || 0) > 3 * 60 * 1000);
            if (!cand.length) return 0;
            const add = [];
            for (const x of cand) {
                let s; try { s = await ownUnlock(await readFileText(x.id)); } catch (e) { continue; }
                if (!s || !Array.isArray(s.imgs) || !/^[\w-]{4,40}$/.test(s.id || '') || knownI.has(s.id) || goneS.has(s.id) || (s.k && s.k !== k)) continue;
                const e = await ownEntOf(x, s, k); if (ownHas(e)) { add.push(e); knownI.add(s.id); }
            }
            if (!add.length) return 0;
            return ownSerial(async () => {
                const L = await ownIdxRead(k), have = new Set(L.map(e => e.id)), out = L.concat(add.filter(e => !have.has(e.id)));
                await ownIdxWrite(k, out); ownSetKind(k, out); ownTell();
                if (window.diag) diag('orphanHeal', { k, n: add.length });
                return add.length;
            });
        }
        window.ownOrphanHeal = ownOrphanHeal;
        /* 🏷 받는 중 표시 (도련 12-02 · 드라이브 요청 0) : 받기 시작 = 이 기기에 종류를 적고 · 목록까지 쓰면 지워요 → 남아 있으면 = 끊겼어요 → 그 종류만 점검 */
        const OWN_TAKING = 'diary_own_taking', OWN_TAKING_L = 'malang_own_taking';   // ☁ 드라이브 설정 (도련 12-02 : 다른 기기에서도 끊긴 받기를 이어서 점검 · 설정은 원래 묶어 올려서 요청 0)
        const takingGet = () => { const v = typeof prefGet === 'function' ? prefGet(OWN_TAKING, OWN_TAKING_L) : null; return v && Array.isArray(v.ks) ? v : null; };
        const takingSet = v => { if (typeof prefSet === 'function') prefSet(OWN_TAKING, OWN_TAKING_L, v && v.ks.length ? v : null); };
        function takingAdd(ks) { if (ownMode() !== 'drive' || (window.dvNoSave && dvNoSave())) return; const v = takingGet() || { who: O.kw || '', ks: [], at: 0 }; if (v.who !== (O.kw || '')) return; v.ks = [...new Set(v.ks.concat(ks))]; v.at = Date.now(); takingSet(v); }
        function takingDone(ks) { const v = takingGet(); if (!v || v.who !== (O.kw || '')) return; v.ks = v.ks.filter(k => !ks.includes(k)); takingSet(v); }
        if (window.schedTask) schedTask('빠진 종이', async () => {               // 🔧 끊긴 받기가 있을 때만 (평소 = 드라이브 요청 0)
            const v = takingGet(); if (!v || !v.ks.length) return true;
            if (ownMode() !== 'drive' || (window.dvNoSave && dvNoSave()) || v.who !== (O.kw || '')) return true;
            if (Date.now() - v.at < 210000) return false;                     // 방금 끊긴 것 = 종이가 3분 지나야 점검해요 (받는 중인 것과 섞이지 않게) → 조금 뒤 다시
            for (const k of v.ks.slice()) { try { await ownOrphanHeal(k); takingDone([k]); } catch (e) { console.warn('🗓 빠진 종이', k, e); return false; } }
            return true;
        });
        async function ownRescue(k, why) {
            const nk = O.kw + '|' + k;
            const none = () => { if (why === 'missing') { O.noR.add(nk); if (window.diag) diag('noList', { k }); return []; } return null; };   // 🧾 목록 없음 = 빈 목록으로 (처음 쓰는 종류)
            if (why === 'missing' && O.noR.has(nk)) return [];
            const dir = await ownKindDir(k, false); if (!dir) return none();
            const d0 = ownK(k);
            /* 그 폴더에 종이 파일이 있을 때만 종이로 되살려요 (예전엔 '처음 쓰는 종류'로 보고 빈 목록 → 종이는 남았는데 안 보이던 것 · 도련 11-06) */
            const files = (await driveList(`'${dir}' in parents and trashed=false and mimeType!='${FOLDER_MIME}'`, 'id,name,modifiedTime,createdTime')).filter(x => ownIsPaper(k, x.name));   // 내 종이만 (_ 목록 · 스티커첩 · 백업 · 공유하기 내-/받은 것 파일은 빼요)
            if (!files.length) return none();                          // 종이도 없으면 = 정말 처음 쓰는 종류
            if (why === 'missing' && !files.some(x => Date.now() - Date.parse(x.createdTime || 0) > 10 * 60 * 1000)) { if (window.diag) diag('rescueWait', { k, papers: files.length }); return none(); }   // 방금 만든 종이뿐 = 첫 종이를 받는 중 (목록이 곧 생겨요 · 10분 넘은 종이가 있을 때만 되살려요)
            if (window.ledgerMix) d0.gone = ownGoneClean(ledgerMix('own:' + k, d0.gone || []));   // 📒 장부의 영구삭제도
            const goneS = new Set((d0.gone || []).map(x => x.u));   // 🚛 영구삭제 번호는 되살리지 않아요
            const got = new Map(); let i = 0;
            await Promise.all(Array.from({ length: 4 }, async () => {
                while (i < files.length) {
                    const x = files[i++];
                    let s; try { s = await ownUnlock(await readFileText(x.id)); } catch (e) { continue; }
                    if (!s || !Array.isArray(s.imgs) || !/^[\w-]{4,40}$/.test(s.id || '')) continue;
                    const was = got.get(s.id);
                    if (goneS.has(s.id)) continue;                                // 🚛 (못 지운 종이 파일이 남았어도)
                    if (!was || String(x.modifiedTime) > String(was.x.modifiedTime)) got.set(s.id, { x, s });
                }
            }));
            if (!got.size) return none();
            const list = [];
            for (const { x, s } of got.values()) {
                const e = await ownEntOf(x, s, k);
                if (ownHas(e)) list.push(e);                                      // 🗑 버린 종이도 그대로
            }
            list.sort((p, q) => (p.at || 0) - (q.at || 0));
            { const TM = ownK(k).tm || {}; list.forEach(e => { const t = TM[e.id]; if (t) OWN_SIDE.forEach(q => { if (t[q] != null) e[q] = t[q]; }); }); }   // 🖼 썸네일 파일이 남았으면 그림 정보도 그대로 (📚 나눈 목록)
            if (window.diag) diag('rescue', { k, why, n: list.length, papers: files.length });   // 🧾
            await ownIdxWrite(k, list);
            O.noR.delete(nk); ownRescueSay();
            return list;
        }
        let ownSaidT = 0;
        function ownRescueSay() {
            clearTimeout(ownSaidT);
            ownSaidT = setTimeout(() => { if (typeof showMsg === 'function') showMsg('🛟 스티커 목록 파일이 없어졌거나 깨져서 <b>백업으로 되살렸어요.</b><br><span style="font-size:12px;color:#777;">스티커는 그대로예요. 바인더 · 이형지 자리는 백업한 날로 돌아갔을 수 있어요.</span>'); }, 300);
        }

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['ownheal'] = true;
