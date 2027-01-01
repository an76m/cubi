/* 말랑달콤 다이어리 - js/deskedit.js
   🛠 책상 꾸미기 : 시작 · 확정 · 취소 · 고른 소품 버튼 · 좌우 바꾸기
   쓰는 부품 : deskown · deskfn · desk · deskitem · desktouch · deskbox · deskvol */

        /* ---------- 🛠 책상 꾸미기 (도련 10-27) ---------- */
        function deskEditOpen() {
            const H = document.documentElement; if (UI.menu() || DK.edit) return;
            const wait = DK.partial;                                              // 💤 소품 목록을 아직 안 읽었어요 → 꾸미기는 바로 · 소품함은 다 읽은 뒤 (도련 11-08 · 오른쪽에 조용히 '불러오는 중')   // 💤 꾸미기 = 가진 것 전부가 있어야 해요
            if (H.classList.contains('desk-show')) { dkFoldShut(); H.classList.remove('desk-show'); }   // 펴 둔 다이어리는 접어서 책상에   // 펴 둔 다이어리는 책상에 내려놓고 (펼친 모양은 보일 때 그려요)
            document.querySelectorAll('.modal').forEach(m => { if (m.style.display === 'flex' || m.style.display === 'block') { const x = m.querySelector('.mt-x'); if (x) x.click(); else m.style.display = 'none'; } });
            DK.back = { items: JSON.stringify(DK.items), fn: JSON.stringify(deskFnMap()), home: JSON.stringify(dkHomes()) };   // 취소하면 이대로 (👆 칸 · 칸 이름표도)
            DK.editFn = JSON.parse(DK.back.fn); DK.edit = true;
            if (window.dsEditStart) dsEditStart();                                // 🧱 🪵 벽지 · 책상도 완료 때 저장 (js/deskskin.js)
            DK.volEdit = {}; dkyApply();                         // 📔 다이어리 자리 · 모습 = 모든 권 같은 틀 (.dk-vol · 펼쳐 볼 권도 · 도련 10-30)
            H.classList.add('desk-edit');
            deskSelect(null); deskFnPaint(); deskEditPaint();
            dkEditHello();                                                        // ✨ '꾸미기 시작!' 리본 (도련 10-28)
            if (!wait) { deskBoxOpen(); return; }                                 // 📦 소품함도 같이 (도련 11-04)
            dkBoxWait(true);
            dkOwnReady().then(ok => { dkBoxWait(false); if (!DK.edit) return; if (ok && !DK.partial) { if (!document.getElementById('deskBoxModal') || !/flex|block/.test(document.getElementById('deskBoxModal').style.display)) deskBoxOpen(); else deskBoxRender(); } else if (window.showMsg) showMsg('소품 목록을 읽지 못했어요.<br><small>인터넷을 확인하고 📦 소품함을 다시 눌러 주세요</small>'); },
                () => { dkBoxWait(false); if (DK.edit && window.showMsg) showMsg('소품 목록을 읽지 못했어요.<br><small>인터넷을 확인하고 📦 소품함을 다시 눌러 주세요</small>'); });
        }
        /* 📦 소품함 준비 중 (도련 11-08) : 소품함이 뜰 오른쪽 자리에 작은 알약 하나 · 눌러지지 않아요 (책상은 그대로 만져요) */
        function dkBoxWait(on) {
            let w = document.getElementById('dkBoxWait');
            if (!on) { if (w) { w.classList.add('bye'); setTimeout(() => w.remove(), 260); w.id = ''; } return; }
            if (w) return;
            w = document.createElement('div'); w.id = 'dkBoxWait'; w.className = 'dkb-wait'; w.setAttribute('role', 'status');
            w.innerHTML = '<b>📦 소품함을 불러오는 중</b><i></i><i></i><i></i>'; document.body.appendChild(w);
        }
        function dkEditHello() {                                                  // 🎀 리본이 톡 떴다가 스르르 (1.3초)
            const old = document.getElementById('dkeHello'); if (old) old.remove();
            const d = document.createElement('div'); d.id = 'dkeHello'; d.className = 'dke-hello'; d.setAttribute('aria-hidden', 'true');
            d.innerHTML = '<i>✨</i><b>🛠 꾸미기 시작!</b><i>✨</i>'; document.body.appendChild(d);
            setTimeout(() => d.remove(), 1500);
        }
        function deskEditEnd(ok) {
            if (!DK.edit) return;
            if (ok && DK.partial) {                                               // 💤 목록이 오기 전 ✔ = 목록을 다 읽고 나서 저장 (빠진 소품 없이 · 도련 11-08)
                dkBoxWait(true);
                dkOwnReady().then(r => { dkBoxWait(false); if (r && DK.edit && !DK.partial) deskEditEnd(true); else if (!r && window.showMsg) showMsg('소품 목록을 읽지 못해서 아직 저장하지 않았어요.<br><small>인터넷을 확인하고 ✔ 를 다시 눌러 주세요</small>'); },
                    () => { dkBoxWait(false); if (window.showMsg) showMsg('소품 목록을 읽지 못해서 아직 저장하지 않았어요.<br><small>인터넷을 확인하고 ✔ 를 다시 눌러 주세요</small>'); });
                return;
            }
            dkBoxWait(false);
            if (window.closeModal) closeModal('deskBoxModal');
            if (ok) {
                /* 기능을 하나도 연결하지 않아도 ✔ 확인 돼요 (도련 10-31 · 🛠 책상 꾸미기는 책상 오른쪽 위 버튼으로 늘 열려요) */
                const fn = DK.editFn, gone = JSON.parse(DK.back.items).filter(b => !DK.items.some(x => x.u === b.u));
                DK.edit = false; dkSave();
                if (gone.length) dkBin(gone).then(() => binTold(''));   // 🚛 버린 소품 = 바로 영구 삭제 (js/bin.js)
                if (typeof prefSet === 'function') prefSet(DK_FN_KEY, DK_FN_LOCAL, fn);
                dkArtCommit();                                                    // 🖼 사진 미리 보기 → 진짜 저장 (💾 저장 중)
            } else {
                DK.edit = false; DK.items = JSON.parse(DK.back.items); DK.seen = DK.back.items;
                if (DK.back.home !== JSON.stringify(dkHomes())) dkHomesSet(JSON.parse(DK.back.home));   // 👆 칸 고친 것 되돌리기
                dkArtUndo();                                                      // 🖼 사진 미리 보기는 처음 그림으로
            }
            DK.editFn = null; DK.back = null;
            if (window.dsEditEnd) dsEditEnd(!!ok);                                // 🧱 🪵 완료 = 저장 · 취소 = 처음대로
            { const VE = DK.volEdit; DK.volEdit = null; dkvMenu(null);
              if (ok && VE && typeof prefSet === 'function') dkyPut(Object.assign(dkyMap(), VE));   /* 권마다 자리 */ dknPanel(false); dkyApply(); }
            document.documentElement.classList.remove('desk-edit'); dkSelPaint();
            deskItemsRender(); deskModeRender(); deskBoxRender();
        }

        /* 위 막대 (확정 가능 여부) · 아래 📦 보관함 줄 */
        /* 🖼 사진 넣은 소품 그림 (도련 10-28 · 12-04 색칠 영구 삭제 = 사진 넣기만) : 넣으면 책상에 미리 보여 주고 · 하단 ✔ 완료 때 파일에 저장 · ✕ 취소 = 처음 그림
             DK.artPend { u: 사진 넣은 그림 } · DK.artOld { u: 넣기 전 그림(없으면 null) }
             저장 = 소품 / 종류_상품번호-시각무작위.json 의 item = 🔐 { s: 암호 } → 열면 { u, id, from, img } · 🎁 처음 선물 소품은 처음 넣을 때 소품 폴더에 자기 파일이 생겨요 · 배치.json 엔 p: 1 만 (그림은 그 파일 · dkArtLoad) */
        async function dkArtSave(o, url) {
            if (window.shopTryOn && shopTryOn()) { DK.art[o.u] = url; dkArtPaint(o.u); return; }   // 🏪 시연 = 그림은 메모리에만 (닫으면 지워요 · deskTrialEnd)
            const C = dkColl(o.id); if (!C) throw new Error('coll');
            const gift = !!o.g;
            DK.art[o.u] = url; dkArtPaint(o.u);
            if (o.c && !gift) {                                                   // 그림만 바꾸고 나머지(받은 곳 · 나중에 붙을 정보)는 그대로 · 🔐 다시 암호화
                let old = null; try { old = await dkUnseal(await collItem(C, o.c)); } catch (e) { console.warn(e); }
                const item = Object.assign({}, old && old.u === o.u ? old : { u: o.u, id: o.id, from: 'basic' }, old && old.pr ? {} : await dkRealOf(o.id), { img: url, made: Date.now() });   // 📦 실물이 없던 파일이면 같이
                await collSet(C, o.c, await dkSeal(item), '', { id: o.id });
            } else { o.c = await collAdd(C, await dkSeal(Object.assign({ u: o.u, id: o.id, from: 'basic', start: 1 }, await dkRealOf(o.id), { img: url, made: Date.now() })), '', { id: o.id }); dkGot(o.c); }
            o.p = 1;
            dkPersist(o);
            deskBoxRender(); deskEditPaint();
        }
        function dkArtDraft(o, url) {
            if (!DK.edit) return dkArtSave(o, url);                               // 꾸미기 밖이면 바로 저장
            DK.artPend = DK.artPend || {}; DK.artOld = DK.artOld || {};
            if (!(o.u in DK.artOld)) DK.artOld[o.u] = DK.art[o.u] || null;
            DK.artPend[o.u] = url; DK.art[o.u] = url; dkArtPaint(o.u);
            deskBoxRender();
        }
        function dkArtUndo() {
            const old = DK.artOld || {}; Object.keys(old).forEach(u => { if (old[u]) DK.art[u] = old[u]; else delete DK.art[u]; dkArtPaint(u); });
            DK.artPend = DK.artOld = null;
        }
        async function dkArtCommit() {
            const P = DK.artPend || {}, L = Object.keys(P).map(u => [DK.items.find(x => x.u === u), P[u]]).filter(x => x[0]);   // 버린 소품은 빼고
            DK.artPend = DK.artOld = null; if (!L.length) return;
            if (window.saveBusy) saveBusy('💾 꾸민 소품 저장 중…');
            let bad = 0; for (const [o, url] of L) { try { await dkArtSave(o, url); } catch (e) { console.warn(e); bad++; } }
            if (window.saveBusy) await saveBusy(false);
            if (bad && window.showMsg) showMsg('⚠ 꾸민 소품을 저장하지 못했어요.<br><small>인터넷 연결을 확인하고 다시 꾸며 주세요</small>');
        }
        window.dkArtDraft = dkArtDraft;  window.dkArtSave = dkArtSave;
        function deskEditPaint() {
            dkSnapBtn();
            const bar = document.getElementById('deskEditBar'), tray = document.getElementById('deskEditTray'); if (!bar || !tray) return;
            if (!DK.edit) return;
            const all = DK.items.filter(o => o.at === 'box'), T = dkTabs(all, 'trayKind', 'deskTrayTab'), L = T.rows;
            tray.innerHTML = (T.html ? `<div class="dk-tabs dke-tabs"><b class="dke-tt">📦 보관함</b>${T.html}</div>` : '') + `<div class="dke-row">${T.html ? '' : '<b class="dke-tt">📦 보관함</b>'}` + (L.length ? L.map(o => `<button type="button" class="dke-it" onclick="deskPut('${o.u}', 'desk')" title="책상에 놓기"><img src="${htmlEsc(dkSrc(o))}" data-art-u="${o.u}" alt=""><small>${dkName(o)}</small></button>`).join('') : '<small class="dke-none">비어 있어요 · 소품을 고르고 📦 넣기</small>')
                + `<button type="button" class="dke-shop" onclick="deskEditShop()">🏪 기본상품점</button>${window.SHARE_ON ? '<button type="button" class="dke-shop" onclick="ishPick()">📥 불러오기</button>' : ''}</div>`;   /* 🙈 공유 스위치 (js/itemshare.js SHARE_ON) */
        }
        function deskEditShop() { if (window.openShelf) { openShelf(); shOpenKind('desk'); } }   // 받으면 바로 아래 보관함 줄에 (꾸미기는 그대로)
        document.addEventListener('keydown', ev => { if (DK.edit && ev.key === 'Escape' && !document.querySelector('.modal[style*="flex"], .modal[style*="block"]')) deskEditEnd(false); });

        /* ↔ 좌우 바꾸기 (도련 10-31 · 11-03) : 현실에서 물건을 돌려 놓는 것 (그림 뒤집기가 아니에요) · 돌릴 수 있는 종류만 = DK_TURN (지금 🪔 스탠드) · 저장 fl: 1 */
        /* ↔ 돌릴 수 있는 소품 = 기능 turn (스탠드 · js/deskdef.js · 뒤집기가 아니에요 · 불빛도 돌린 쪽으로) */
        const dkFlipOk = c => !!c && Array.isArray(c.can) && c.can.includes('turn');
        function deskFlip() {
            const el = DK.sel, o = el && DK.items.find(x => x.u === el.dataset.u); if (!o || !dkFlipOk(dkCat(o.id))) return;
            if (o.fl) delete o.fl; else o.fl = 1;
            el.classList.toggle('dk-fl', !!o.fl); dkSave(); dkLayers(); deskTipPaint();
        }
        window.deskFlip = deskFlip;
        function deskTipPaint() {                                                 // 🛠 고른 소품 위 : 기능 칩 + 🧲 · 📦 넣기 · 🗑 버리기
            const tip = document.getElementById('deskTip'), el = DK.sel; if (!tip) return;
            if (!el || !DK.edit) { tip.innerHTML = ''; return; }
            const u = el.dataset.u, m = DK.editFn || {};
            const zk = DK.zone && DK.zone.split('|')[0] === u && DK.zone.split('|')[1], ze = zk && (dkHomes()[u] || []).find(x => x.k === zk && x.r);
            if (ze) {                                                              // 👆 그린 칸을 톡 = 그 칸 메뉴 (소품 메뉴 대신 · 칸 밖을 톡 = 소품 메뉴)
                tip.innerHTML = `<b class="dkt-hd"><span class="dkt-chip lv">🗄️ 서랍 칸</span>${(dkWin(zk) || [])[1]}<small>· ${htmlEsc(dkName(DK.items.find(x => x.u === u) || {}))}</small></b><div class="dkt-act"><button type="button" class="desk-snap" onclick="deskFnOpen()">🔗 기능 연결</button></div><div class="dkt-act">`
                    + `<button type="button" class="desk-snap" onclick="dkzAct('tag','${DK.zone}')">🏷 칸 이름표</button><button type="button" class="desk-snap" onclick="dkzAct('del','${DK.zone}')">🗑 칸 빼기</button></div>`;
                deskTipPlace(); return;
            }
            const f = Object.keys(m).find(k => m[k] === u), fi = f && DK_FNS.find(x => x[0] === f);
            const me = DK.items.find(x => x.u === u), bx = dkItemBox(el), bo = bx && DK.items.find(x => x.u === bx.dataset.u);
            tip.innerHTML = `<b class="dkt-hd"><span class="dkt-chip">🪑 소품</span>${me ? htmlEsc(dkName(me)) : ''}${bo ? `<small>🧺 ${htmlEsc(dkName(bo))} 안</small>` : ''}</b>`
                + `<div class="dkt-act">${me && dkHoldOk(me.id).length ? `<button type="button" class="desk-snap${fi ? ' on' : ''}" onclick="deskFnOpen()">🔗 기능 연결</button>` : ''}`   // 기능 연결은 창으로 (도련 10-28) · 연결돼도 글은 늘 '기능 연결' (기능 이름이면 샵 가는 버튼으로 착각 · 도련 10-28)
                + `${!window.dcTabs || dcTabs(u).length ? `<button type="button" class="desk-snap" onclick="deskTipAct('deco')">🎨 꾸미기</button>` : ''}<button type="button" class="desk-snap" onclick="deskTipAct('box')">📦 넣기</button></div>`   // 🎨 꾸미기 = 칸이 있을 때만
                + `<div class="dkt-act"><button type="button" class="desk-snap" onclick="dknPanel(true)">🏷 소품 이름표</button>${el.classList.contains('flat') ? '' : '<button type="button" class="desk-snap" onclick="deskLayer(1)">⬆ 앞으로</button><button type="button" class="desk-snap" onclick="deskLayer(-1)">⬇ 뒤로</button>'}${me && dkFlipOk(dkCat(me.id)) ? `<button type="button" class="desk-snap${me.fl ? ' on' : ''}" onclick="deskFlip()">↔ 좌우</button>` : ''}${(DK.items.find(x => x.u === u) || {}).lz ? '<button type="button" class="desk-snap" onclick="deskLayer(0)">↺ 자동</button>' : ''}</div>`;   // 🗂 레이어 (도련 10-29 : 자동 + 손으로)   // 🧲 딱 맞추기 = 작업대 · 📤 저장(공유)은 숨김 · 🗑 버리기는 📦 소품함에서
            deskTipPlace();
        }

        function deskSnapToggle() { DK.snap = !DK.snap; dkSet(DK_SNAP, DK.snap); deskTipPaint(); dkSnapBtn(); }
        function dkSnapBtn() { const b = document.getElementById('dkeSnap'); if (b) { b.textContent = DK.snap ? '🧲 딱 맞추기' : '〰️ 자유롭게'; b.classList.toggle('on', DK.snap); } }
        document.addEventListener('pointerdown', ev => {                          // 다른 곳을 누르면 고르기 끝
            if (!DK.sel) return; const t = ev.target;
            if (t.closest && (t.closest('.desk-item') || t.closest('#deskTip') || t.closest('#deskEditBar') || t.closest('#deskEditTray') || t.closest('.modal'))) return;
            deskSelect(null);
        }, true);
        window.addEventListener('resize', () => requestAnimationFrame(deskFit));

        window.deskSnapToggle = deskSnapToggle; window.deskEditOpen = deskEditOpen; window.deskEditEnd = deskEditEnd; window.deskEditShop = deskEditShop;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['deskedit'] = true;
