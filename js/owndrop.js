/* 말랑달콤 다이어리 - js/owndrop.js
   🚛 종이 버리기
   쓰는 부품 : ownlist · own · ownalb · bin · ledger · app */

        /* ---------- 🚛 버리기 (도련 11-29 · 휴지통 없음) : 🔢 번호 확인 (js/bin.js binAsk) → 목록에서 빼고 종이 파일 완전 삭제 + 영구삭제 칸 ---------- */
        /* kk = 종류 · 모르면 바구니에 읽어 둔 목록에서 찾아요 (버린 종이는 바구니에 안 보여서 모든 종류를 읽어요) */
        async function ownKindsFor(ids, kk) {
            if (kk && OWN_KIND[kk]) return [kk];
            const ks = [...new Set(ids.map(ownKindOf).filter(Boolean))];
            if (ks.length && ids.every(id => ownKindOf(id))) return ks;
            await ownKindDirs(OWN_KS);
            return OWN_KS;
        }
        function ownPurge(id, f, kk) {
            ownReady();
            return ownSerial(async () => {
                let fid = f;
                for (const k of await ownKindsFor([id], kk)) {
                    const list = await ownIdxRead(k), i = list.findIndex(e => e.id === id);
                    if (i < 0) continue;
                    const e = list[i];
                    if (!e.ref && ownMoved(e).length) {                             // 🤍 이형지북에 가 있는 칸이 있어요 = 그 칸 그림은 남기고 나머지 칸만 버려요 (시트 줄은 안 보이게 남아요)
                        const sh = await ownFileRead(e.f), keep = ownMoved(e), old = e.f;
                        sh.imgs = sh.imgs.map((v, j) => keep.includes(j) ? v : null); e.u = sh.imgs.map((v, j) => j);
                        e.f = await ownFileNew(sh); await ownIdxWrite(k, list); ownSetKind(k, list); await ownFileKill(old).catch(() => {});
                        fid = ''; break;
                    }
                    fid = e.f;                                                      // 버린 뒤 칸을 쓰면 파일 번호가 바뀌어요 → 목록의 지금 번호
                    const d = ownK(k); d.gone = ownGoneClean((d.gone || []).concat([{ u: id, at: Date.now() }]));   // 🚛 영구삭제 칸 (영원히 · 도련 11-11)
                    if (window.ledgerMix) ledgerMix('own:' + k, d.gone);           // 📒 장부에도 바로
                    const kills = []; list.splice(i, 1); if (e.ref) await ownRefSpend(list, e, kills);   // 🤍 이형지북 스티커를 버렸어요 = 원래 시트 그 칸도
                    await ownIdxWrite(k, list); ownSetKind(k, list);
                    for (const f of kills) await ownFileKill(f).catch(() => {});
                    break;
                }
                await ownFileKill(fid);
                ownTell();
            });
        }
        /* 🚛 버리기 (여러 장 한 번에 · 묻기 · 알리기까지) : 🧺 바구니 · ✂️ 스티커 만들기 · 도련 11-11 상품 = 바로 영구 삭제 (종이 파일 + 영구삭제 칸) */
        async function ownDiscard(ids, name) {
            if (!ids.length || !window.binAsk || !await binAsk(name)) return false;
            let bad = 0;
            for (const id of ids) { try { await ownPurge(id); } catch (e) { console.warn('🚛', e); bad++; } }
            if (bad === ids.length) { showMsg('⚠ 버리지 못했어요. 잠시 후 다시 해 주세요.'); return false; }
            binTold(bad ? `⚠ ${bad}개는 버리지 못했어요. 잠시 후 다시 해 주세요.` : '');
            return true;
        }
        window.ownDiscard = ownDiscard;

        window.ownSeen = () => (O.idx || []).slice(); window.ownSpent = id => O.spent.has(id); window.ownPendOn = e => e ? ownPendFix(e) : e;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['owndrop'] = true;
