/* 말랑달콤 다이어리 - js/deskdrawer.js
   🗄️ 서랍 (칸 고르기 · 칸 옮기기 · 서랍 창 · 👆 담는 소품 · 서랍 · 칸 톡 표 DK_TAP · 🗄 열고 닫기 · ✋ 끌기 · 여는 모양 = js/deskdef.js DKD_WAY)
   📂 js/desk.js 에서 나눴어요 (도련 12-05 · 효율 정리 2단계 · 내용은 그대로) · desk.js 바로 뒤에 읽어요 (index.html) · 책상 공통(DK · dkCat · dkDef …)은 desk.js */

        /* 🗄️ 서랍장에 넣을 때 그 상품의 칸 종류 (도련 11-20 · 1357 : 봉투 → 서랍은 한 길) : ✏️ gd · 🏷️ h:종류 · 📔 dy · 📒 ab · 🧩 bm */
        const dkbKey = it => it.k === 'desk' && window.appKindOf && appKindOf(it.id) ? 'app' : it.k === 'desk' && window.accKind && accKind(it.id) ? accKind(it.id) : it.k === 'gd' && it.gid ? 'gd' : it.k === 'tool' && it.m ? 'bm' : it.al && it.b ? 'ab' : it.k === 'tool' && it.b ? 'dy' : DKB_STK.includes(it.k) && !it.al ? 'h:' + it.k : '';
        const dkbChestKey = (t, it) => { const o = t && DK.items.find(x => x.u === t.dataset.u); return o && o.at === 'desk' && dkSlots(o.id) && dkHoldOk(o.id).length ? dkbKey(it) : ''; };
        /* 🗄️ 칸 고르기 하나 (봉투 · 책상 위 책 · 꺼낸 문구 · 모두 · 도련 11-20 · 1357 '들어갈 때마다 칸을 골라요')
           → { s, agreed } · { go: 다른 서랍장 } · null (취소 · 못 넣어요) · 모든 종류 같아요 : 아무 칸 (다른 것이 든 칸은 바꿀지 물어요 · 1364) */
        async function dkChestPick(t, o, key, op) {
            op = op || {};
            const S = dkSlots(o.id), u = o.u, H = dkHomes(), Z = H[u] || [], nm = dkName(o), [, K, , ic] = dkWin(key);
            if (!S || !dkHoldOk(o.id).includes(key)) { showMsg(`${ic} ${htmlEsc(josa(K, '은', '는'))} <b>${htmlEsc(nm)}</b>에 넣을 수 없어요.`); return null; }
            let agreed = false;
            if (S.every((r, i) => Z.some(e => e.s === i)) && !Z.some(e => e.k === key)) {   // 🗄️ 서랍이 다 찼어요 (도련 11-01) : 다른 서랍장(빈 서랍 있으면) · 서랍 바꾸기 · 취소
                const other = dkOnDesk().find(x => x.u !== u && dkSlots(x.id) && dkHoldOk(x.id).includes(key) && dkSlots(x.id).some((r, i) => !(H[x.u] || []).some(e => e.s === i)));
                const t2 = other && document.querySelector(`#deskStage .desk-item[data-u="${other.u}"]`);
                const q = `🗄️ ${htmlEsc(nm)}의 서랍 ${S.length}칸이 다 찼어요.<br>${ic} ${htmlEsc(josa(K, '은', '는'))} 어떻게 할까요?<br><span style="font-size:12px;color:#777;">${t2 ? `${htmlEsc(dkName(other))}에는 빈 서랍이 있어요 · ` : ''}서랍을 바꾸면 원래 있던 것은 빈 서랍으로 옮겨요</span>`;
                const r = t2 ? await showAsk3(q, '서랍 바꾸기', '취소', `${dkName(other)}에 넣기`) : await showAsk(q, '서랍 바꾸기', '취소');
                if (r === 'extra') return { go: t2 };
                if (!r) return null; agreed = true;
            }
            const s = await dkzChoose(t, o, key, op);
            return typeof s === 'number' && s >= 0 ? { s, agreed } : null;
        }
        window.dkChestPick = dkChestPick;
        /* 🗄️ 칸을 옮기면 안에 든 것도 같이 (하나로 · 1364) : ✏️ 문구 (deskgd.js dkwAtMove) · 📔 📒 🧩 책 (deskbook.js dbkMoveIn · 그 서랍장 파일을 먼저 읽어요) · 🏷️ 스티커 = 종류째라 할 일 없음 */
        async function dkSlotStuff(k, fu, fs, tu, ts) {
            if (fu === tu && +fs === +ts) return;
            if (k === 'gd' && window.dkwAtMove) dkwAtMove(fu + ':' + fs, tu + ':' + ts);
            else if (dkBk(k) && window.dbkMoveIn) await dbkMoveIn(dkBk(k), fu, fs, tu, ts);
        }
        /* 🗄️ 그 칸을 그 종류 서랍으로 (하나로 · 도련 11-21 · 1364 : 모든 종류 = 서랍 하나만 · ✏️ 문구 · 🏷️ 스티커 · 📔 다이어리 · 📒 스티커첩 · 🧩 표지 · 내지)
           이미 그 칸 = 그대로 · 다른 것이 든 칸 = 바꿀지 묻고 (agreed = 다 찬 서랍장에서 이미 물었어요) 원래 것은 빈 서랍으로 (dkzRehome · 안에 든 것도 같이)
           다른 곳에 있으면 = 옮길지 묻고 안에 든 것도 같이 옮겨요 (dkSlotStuff) · 🏷 이름표도 따라가요 · 처음 생긴 칸이면 이름표를 붙일지 물어요 → true = 그 칸이 그 종류 서랍 */
        async function dkSlotPut(t, o, key, s, agreed) {
            const u = o.u, S = dkSlots(o.id), nm = dkName(o), [, K, , ic] = dkWin(key), H = dkHomes(), zones = H[u] || [];
            if (zones.some(e => e.k === key && e.s === s)) return true;
            const cur = zones.find(e => e.s === s);
            if (cur && !agreed && !await showAsk(`${htmlEsc(nm)} ${dkSlotNm(s, S.length)} 칸에는 ${htmlEsc(josa(dkWin(cur.k)[1], '이', '가'))} 들어 있어요.<br>${htmlEsc(josa(K, '으로', '로'))} 바꿀까요?`, '바꾸기', '취소')) return false;
            const wu = Object.keys(H).find(x => H[x].some(e => e.k === key)), we = wu && H[wu].find(e => e.k === key), ow = wu && DK.items.find(x => x.u === wu);
            if (we && !await showAsk(`${ic} ${htmlEsc(josa(K, '이', '가'))} ${htmlEsc(ow ? dkName(ow) : '')} ${dkSlotNm(we.s, (dkSlots(ow && ow.id) || []).length)} 칸에 있어요.<br>${htmlEsc(nm)} ${dkSlotNm(s, S.length)} 칸으로 옮길까요?<br><span style="font-size:12px;color:#777;">안에 든 것도 같이 옮겨요</span>`, '옮기기', '취소')) return false;
            if (cur) { dknPaintAll(); await dkzRehome(cur.k, u, cur); }                // 🗄️ 원래 것 = 빈 서랍으로 (안에 든 것도 같이 · 안 옮기면 서랍에서만 빠져요)
            if (we) await dkSlotStuff(key, wu, we.s, u, s);                        // 안에 든 것도 같이
            const M2 = Object.assign({}, deskFnMap()); dkWinFree(key, M2);
            const keepTag = we && we.tag ? dkzTagMove(we.tag, we.r, S[s]) : null;   // 🏷 옮겨도 이름표는 따라가요 (도련 11-01)
            const H2 = dkHomes(); H2[u] = (H2[u] || []).filter(e => e.s !== s); H2[u].push(Object.assign({ k: key, s, r: S[s] }, keepTag ? { tag: keepTag } : {})); dkHomesSet(H2);
            DK_FNS.forEach(([k]) => { if (!M2[k]) M2[k] = ''; });                   // 빠진 기능은 '' (저절로 다시 붙이지 않게)
            if (typeof prefSet === 'function') prefSet(DK_FN_KEY, DK_FN_LOCAL, M2);
            deskFnPaint(); dknPaintAll();
            if (we) setTimeout(() => dkDrawerShutAt(wu, we.r), 0);                  // 🗄️ 비워진 서랍 + 위에 열린 서랍 창 = 둘 다 닫혀요 (도련 11-13)
            if (!keepTag && !DK.edit && await showAsk(`🏷 ${dkSlotNm(s, S.length)} 칸에 이름표를 붙일까요?<br><span style="font-size:12px;color:#777;">어느 서랍인지 잊지 않게요 · 🛠 책상 꾸미기에서 바꿀 수 있어요</span>`, '붙이기', '안 붙이기')) { dkzTagOn(u, key); setTimeout(() => dknPanel(u + '|' + key), 50); }
            return true;
        }
        window.dkSlotPut = dkSlotPut;
        /* 🗂 서랍 걸러 보기 한 줄 (도련 11-20 · 1360 · 하나로 : ✏️ 문구함 · 📔 다이어리 · 📒 스티커첩 · 🧩 표지 · 내지 서랍) : [전체] [종류 …] │ [규격 …]
           종류를 고르면 = 그 종류 모든 규격 섞어서 · 규격을 고르면 = 그 규격만 (한 번 더 톡 = 풀기 · '모든 규격' 버튼은 없어요) · 규격 = 지금 종류에 있는 것만 · 하나뿐이어도 늘 보여요 (1361 · 도련 : 표지를 고르면 옆에 그 규격이 있어야 골라요)
           L = [{ id, k: 종류 이름, s: 규격 }] 보일 차례 · st = { k, s } (서랍마다 기억) · → 걸러진 id */
        const dkSpecRank = s => { const i = MK.SPECS.findIndex(x => x[0] === s); return i < 0 ? 99 : i; };
        const dkSpecOf = mm => { const m = Array.isArray(mm) ? mm : MK.mmOf(mm); if (!m) return ''; const x = MK.SPECS.find(([, w, h]) => Math.abs(w - m[0]) < 2 && Math.abs(h - m[1]) < 2); return x ? x[0] : `${Math.round(m[0])}×${Math.round(m[1])}`; };   // 📐 mm → 규격 이름 (상품공방과 같은 표)
        function dkFilterBar(bar, L, st, repaint) {
            const kinds = [...new Set(L.map(x => x.k).filter(Boolean))];
            if (st.k && !kinds.includes(st.k)) st.k = '';
            const byK = L.filter(x => !st.k || x.k === st.k);
            const sizes = [...new Set(byK.map(x => x.s).filter(Boolean))].sort((a, b) => dkSpecRank(a) - dkSpecRank(b) || String(a).localeCompare(String(b)));
            if (st.s && !sizes.includes(st.s)) st.s = '';
            const btn = (on, d, v, n, c) => `<button type="button" class="dkw-cat${on ? ' on' : ''}" data-${d}="${htmlEsc(v)}">${htmlEsc(n)}<small>${c}</small></button>`;
            const kh = kinds.length ? btn(!st.k, 'k', '', '전체', L.length) + kinds.map(k => btn(st.k === k, 'k', k, k, L.filter(x => x.k === k).length)).join('') : '';
            const sh = sizes.length ? sizes.map(z => btn(st.s === z, 's', z, z, byK.filter(x => x.s === z).length)).join('') : '';
            if (bar) {
                bar.innerHTML = kh + (kh && sh ? '<i class="dkw-catsep" aria-hidden="true"></i>' : '') + sh; bar.hidden = !(kh || sh);
                bar.onclick = e => { const b = e.target.closest('.dkw-cat'); if (!b) return; if (b.dataset.k != null) { st.k = b.dataset.k; st.s = ''; } else st.s = st.s === b.dataset.s ? '' : b.dataset.s; repaint(); };
            }
            return byK.filter(x => !st.s || x.s === st.s).map(x => x.id);
        }
        window.dkFilterBar = dkFilterBar; window.dkSpecOf = dkSpecOf;
        /* 🗄️ 서랍 안 진열 하나 (도련 11-21 · 1363 · 통일 : ✏️ 문구함 · 📔 📒 🧩 책 서랍 모두)
           🪵 나무 칸막이 = 한 칸에 하나씩 (시안 131 나 · 도련 12-29) : 빈 칸도 칸막이가 보여요 · 칸 수 · 칸 폭은 서랍 폭에 맞게 (바뀌면 다시 재요)
           첫 줄부터 왼쪽 → 오른쪽 · 줄이 차면 아래 줄 · 3줄까지 보이고 (서랍 높이 = 든 만큼 · 3줄까지) · 넘으면 📦 소품함처럼 슬라이더로 내려요
           그리기 = 보이는 줄 + 조금 더만 (내릴 때 더 · 아주 많아도 가벼워요)
           L = 보일 차례 · make(x) = 카드 (글 또는 요소) · cw · ch = 카드 칸 너비 · 높이 (px) → 진열 요소 */
        function dkShelf(host, L, make, cw, ch) {
            host.innerHTML = ''; const sh = document.createElement('div'); sh.className = 'dk-shelf'; host.appendChild(sh);
            sh.style.setProperty('--cw', cw + 'px'); sh.style.setProperty('--ch', ch + 'px');
            let cols = 1, n = 0;
            const fit = () => { const w = sh.clientWidth; if (!w) return; cols = Math.max(1, Math.floor(w / cw)); sh.style.setProperty('--n', cols); sh.style.setProperty('--w', Math.floor(w / cols) + 'px'); sh.classList.toggle('few', L.length <= cols * 2); };
            fit(); new ResizeObserver((e, o) => { if (sh.isConnected) fit(); else o.disconnect(); }).observe(sh);
            const more = k => { const P = L.slice(n, n + k); n += P.length; P.forEach(x => { const c = make(x); if (typeof c === 'string') sh.insertAdjacentHTML('beforeend', c); else if (c) sh.appendChild(c); }); };
            more(cols * 5); fit();
            sh.addEventListener('scroll', () => { if (n < L.length && sh.scrollHeight - sh.scrollTop - sh.clientHeight < ch * 2) more(cols * 4); }, { passive: true });
            return sh;
        }
        window.dkShelf = dkShelf;
        /* 🗄️ 서랍 창이 열린 채 그 밖(책상)을 눌렀어요 (하나로 · 도련 11-21 · 1367 : ✏️ 문구함 · 📔 📒 🧩 책 서랍 창 모두)
           📌 작은 펜꽂이 도구 = 서랍이 닫혔을 때처럼 그대로 (톡 = 손에 · 위로 쏙 = 뽑기 · 펜꽂이가 커지지 않아요)
           📔 책상 위 책 = 끌면 손에 들고 놓은 곳에 (열린 책 서랍 창 = 그 칸 · 서랍장 = 칸 고르기 · js/deskbook.js dbkDrop) · 톡 = 서랍 닫기
           → true = 맡았어요 (부르는 쪽은 그대로 그만) · false = 그 밖 (예전처럼 책상 톡 · 닫기) */
        function dkRoomPass(e, shut) {
            if (e.button > 0) return false;
            const P = document.elementsFromPoint(e.clientX, e.clientY);
            const t = P.map(x => x.closest && x.closest('#deskStage .dkw-t')).find(Boolean);
            if (t) { t.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, clientX: e.clientX, clientY: e.clientY, pointerId: e.pointerId, pointerType: e.pointerType, isPrimary: e.isPrimary, button: e.button, buttons: e.buttons })); return true; }
            const ac = window.accGrab && P.map(x => x.closest && x.closest('#deskStage .desk-item')).find(x => x && accKind((DK.items.find(q => q.u === x.dataset.u) || {}).id));   // 🎀 책상 위 악세사리 = 서랍을 연 채로 끌어다 넣기 (js/dyacc.js)
            if (ac) { e.preventDefault(); accGrab(e, ac, ac.dataset.u); return true; }
            const v = P.map(x => x.closest && x.closest('#deskStage .dk-vol')).find(Boolean);
            if (!v || !window.dbkDrop) return false;
            e.preventDefault();
            dkDrag(e, v, { drop: (x, y) => dbkDrop(v.dataset.b, x, y), tap: () => { if (shut) shut(); } });   // 끌기 하나로 (js/deskmove.js) · 톡 = 창 밖 톡 (닫기)
            return true;
        }
        window.dkRoomPass = dkRoomPass;
        /* ✋ 서랍 카드 끌기 (하나로) : 🖱 끌면 = 꺼내기 · 옮기기 (내리기 = 휠 · 슬라이더) / 👆 옆으로 끌면 = 꺼내기 · 옮기기 · 위아래로 밀면 = 내리기 → 'pick' | 'scroll' | '' (아직) */
        window.dkShelfDir = (x0, y0, e) => { const dx = Math.abs(e.clientX - x0), dy = Math.abs(e.clientY - y0); if (Math.max(dx, dy) < DK_FAR) return ''; return e.pointerType === 'mouse' || dx > dy ? 'pick' : 'scroll'; };
        const dkbPulse = t => { rePop(t, 'dkh-in'); setTimeout(() => t.classList.remove('dkh-in'), 600); };
        async function dkbHome(t, it, n, j, cx, cy, op) {                          // op = { s } 열어 둔 서랍 칸에 바로 (dkbInto)
            if (window.dktDrop && dktDrop(t, it, n, j, cx, cy)) return;           // 🎀 마테 정리함 (js/desktape.js)
            const ck = dkbChestKey(t, it);
            if (!ck && it.k === 'gd' && it.gid) { if (await dkGdPut(it.gid, t)) { dkbPulse(t); dkbTake(n, j); } return; }   // ✏️ 펜꽂이 · 서랍장 밖 (도련 11-05)
            let win = ck || dkbWin(it.k); if (!win) { showMsg('🌈 배경지는 아직 소품에 넣을 수 없어요.'); return; }
            const u = t.dataset.u, o = DK.items.find(x => x.u === u), nm = o ? dkName(o) : '이 소품', [, K, , ic] = dkWin(win);
            if (!o || !dkHoldOk(o.id).includes(win)) {                          // 🧸 못 넣는 소품 = '○○에 넣을 수 없어요'
                showMsg(`${ic} ${josa(K, '은', '는')} <b>${htmlEsc(nm)}</b>에 넣을 수 없어요.`);   // 넣을 수 있는 곳은 안 알려요 (소품이 끝없이 늘어요 · 도련 11-05)
                return;
            }
            const S = dkSlots(o.id), M = deskFnMap(), H = dkHomes(), zones = H[u] || [];
            let s = -1, old = '';                                                // old = 바꾸기로 밀려난 것 (어디로 옮길지 물어봐요 · 도련 11-01)
            if (S) {
                const P = op || await dkChestPick(t, o, win); if (!P) return;     // 🗄️ 칸 고르기 = 한 길 (✏️ 문구 · 🏷️ 스티커 · 📔 📒 🧩 책 모두 · 1357)
                if (P.go) { dkbHome(P.go, it, n, j, cx, cy); return; }
                s = P.s;
                if (dkBk(win)) { if (await dbkPut(it.k === 'tool' && it.m ? it.m : it.b, t, win, { s, agreed: P.agreed })) dkbTake(n, j); return; }   // 📔 📒 🧩 (js/deskbook.js → dkSlotPut)
                if (win === 'gd') { if (await dkGdPut(it.gid, t, { s, agreed: P.agreed })) { dkbPulse(t); dkbTake(n, j); } return; }   // ✏️ (→ dkSlotPut)
                if (!await dkSlotPut(t, o, win, s, P.agreed)) return;              // 🏷️ 스티커 = 그 칸이 그 종류 서랍이면 끝 (종류째 들어가요)
                dkbPulse(t); dkbTake(n, j); return;
            } else if (M[win] === u) { dkbPulse(t); dkbTake(n, j); return; }
            const wasU = M[win] || Object.keys(H).find(x => H[x].some(e => e.k === win)), ow = wasU && DK.items.find(x => x.u === wasU);
            let movedFrom = null;                                                // 🗄️ 옮겨 간 서랍 자리 (열려 있으면 닫아요 · 도련 11-13)
            if (ow && !(S && wasU === u)) {
                const we = !M[win] && (H[wasU] || []).find(e => e.k === win); movedFrom = we ? [wasU, we.r] : null; const at = dkName(ow) + (we ? ` ${dkSlotNm(we.s, (dkSlots(ow.id) || []).length)} 칸` : '');
                if (!await showAsk(`${ic} ${josa(K, '이', '가')} ${at}에 있어요.<br>${nm}${S ? ' ' + dkSlotNm(s, S.length) + ' 칸' : ''}으로 옮길까요?`, '옮기기', '취소')) return;
            }
            const M2 = Object.assign({}, deskFnMap()); dkWinFree(win, M2);
            const prevE = Object.keys(H).map(x => H[x].find(e => e.k === win)).find(Boolean), keepTag = S && prevE && prevE.tag ? dkzTagMove(prevE.tag, prevE.r, S[s]) : null;   // 🏷 옮겨도 이름표는 따라가요 (도련 11-01)
            if (S) { const H2 = dkHomes(); H2[u] = (H2[u] || []).filter(e => e.s !== s); H2[u].push(Object.assign({ k: win, s, r: S[s] }, keepTag ? { tag: keepTag } : {})); dkHomesSet(H2); }
            else { Object.keys(M2).forEach(k => { if (M2[k] === u) delete M2[k]; }); M2[win] = u; }
            DK_FNS.forEach(([k]) => { if (!M2[k]) M2[k] = ''; });                   // 빠진 기능은 '' (저절로 다시 붙이지 않게)
            if (typeof prefSet === 'function') prefSet(DK_FN_KEY, DK_FN_LOCAL, M2);
            deskFnPaint();
            if (old) { dknPaintAll(); await dkzRehome(old.k, u, old); }                 // 🗄️ 밀려난 것 = 빈 서랍으로 옮기기
            if (S) { if (!keepTag && await showAsk(`🏷 ${dkSlotNm(s, S.length)} 칸에 이름표를 붙일까요?<br><span style="font-size:12px;color:#777;">어느 서랍인지 잊지 않게요 · 🛠 책상 꾸미기에서 바꿀 수 있어요</span>`, '붙이기', '안 붙이기')) { dkzTagOn(u, win); setTimeout(() => dknPanel(u + '|' + win), 50); } }
            else if (!o.tag) { o.tag = { m: 't', t: (dkWin(win) || [])[1] || '', on: !!await showAsk(`🏷 ${nm}에 이름표를 붙일까요?<br><span style="font-size:12px;color:#777;">어디에 넣었는지 잊지 않게요 · 🛠 책상 꾸미기에서 바꿀 수 있어요</span>`, '붙이기', '안 붙이기') }; dkSave(); if (o.tag.on) setTimeout(() => dknPanel(u), 50); }
            dknPaintAll(); dkbPulse(t); dkbTake(n, j);
            if (movedFrom) dkDrawerShutAt(...movedFrom);                          // 🗄️ 비워진 서랍 + 위에 열린 서랍 창 = 둘 다 닫혀요 (도련 11-13)
        }
        /* 🛍️ → 🗄️ 열린 서랍에 바로 넣기 (도련 12-31 '봉투를 클릭하고 서랍을 선택하면 빈 서랍이 열려 · 상품을 드래그해서 넣으면 들어가는 방식') : 모든 봉투 상품 같은 길 · 서랍장에 놓고 칸을 고르는 예전 방식도 그대로
           - 봉투 창이 떠 있을 때 빈 서랍 톡 = 넣을 것 고르기 대신 빈 서랍 (dkbTray) · 같은 종류가 든 서랍 = 그대로 더 넣어요 · 다른 종류가 든 서랍 = 빈 서랍을 선택해 달라고 알려요
           - 들어가면 그 자리에서 그 종류 서랍 창으로 바뀌어요 (dkdRefill) */
        const dkBagOn = () => { const p = document.getElementById('dkBagPanel'); return !!p && !p.hidden; };
        async function dkbTrayOpen(u, s) {
            const o = DK.items.find(x => x.u === u), S = dkSlots(o.id), shut = () => { const r = document.getElementById('dkbTray'); if (!r || r.hidden) return; if (dkDrawerOwns(r)) dkDrawerShut(true); else dkdHide(r); };
            const r = await dkDrawerWin('dkbTray', { k: '', u, s, title: '빈 서랍', sub: `${dkName(o)} ${dkSlotNm(s, S.length)} 칸`, label: '🗄️ 빈 서랍', cats: 'dkbTrayCats', inn: 'dkbTrayIn', shut });
            dkDrawerShow(r, u, () => { const i = document.getElementById('dkbTrayIn'); dkShelf(i, [], () => '', 118, 174); i.insertAdjacentHTML('beforeend', '<p class="dkb-into">🛍️ 봉투 속 상품을 여기로 끌어다 넣어요</p>'); });
        }
        function dkbOpenSlot(x, y) {                                              // 놓은 자리가 열린 서랍 창 안이면 그 칸
            const D = DKD.cur; if (!D || !D.win || DK.edit || !dkdOn(D.win[1])) return null;
            const b = D.win[0].getBoundingClientRect(); if (x < b.left || x > b.right || y < b.top || y > b.bottom) return null;
            const u = D.el.dataset.u, o = DK.items.find(q => q.u === u), s = o ? (dkSlots(o.id) || []).findIndex(r => r.join(',') === D.r.join(',')) : -1; return s < 0 ? null : { D, u, o, s };
        }
        async function dkbInto(Q, it, n, j, cx, cy) {
            const { D, u, o, s } = Q, key = dkbKey(it), W = key && dkWin(key), t = document.querySelector(`#deskStage .desk-item[data-u="${u}"]`); if (!t) return;
            if (!W) { showMsg(it.ds ? '🧱 벽지 · 책상은 서랍에 넣을 수 없어요.<br><small>방에 끌어다 놓아 주세요</small>' : it.k === 'desk' ? '🪑 책상 소품은 서랍에 넣을 수 없어요.<br><small>책상에 끌어다 놓아 주세요</small>' : '이 상품은 서랍에 넣을 수 없어요.'); return; }
            if (!dkHoldOk(o.id).includes(key)) { showMsg(`${W[3]} ${htmlEsc(josa(W[1], '은', '는'))} <b>${htmlEsc(dkName(o))}</b>에 넣을 수 없어요.`); return; }
            const cur = (dkHomes()[u] || []).find(e => e.s === s), ck = cur && (dkBk(cur.k) || cur.k);
            if (cur && ck !== key && !Q.stay) { showMsg(`🗄️ 이 서랍에는 <b>${htmlEsc(josa((dkWin(cur.k) || [])[1] || '다른 상품', '이', '가'))}</b> 들어 있어요.<br>빈 서랍을 선택해 주세요.`); return; }
            const left = () => dkBags().reduce((a, b) => a + b.it.length, 0), n0 = left();
            await dkbHome(t, it, n, j, cx, cy, { s }); if (left() === n0) return;
            const z = (dkHomes()[u] || []).find(e => e.s === s), run = z && dkZoneRun({ u, z, desk: true }); if (run && D) dkdRefill(D, run);
        }
        /* ⏱ 끌고 가서 0.5초 = 그 칸 선택 (도련 12-31 '0.5초동안 계속 터치한 상태면 터치가 있는 서랍이 선택 · 점선이 해당 칸만한 크기로 · 서랍과 서랍 사이면 계속 전체선택')
           - 서랍장 위 = 전체 점선 (dkDrag) → 한 칸 안쪽에 DKB_STAY 머물면 점선이 그 칸 크기로 (떨려도 같은 칸이면 이어서 세요) → 놓으면 칸 고르는 창 없이 그 칸에 (dkbInto)
           - 칸 가장자리 (DKB_EDGE) · 칸 사이 = 전체 선택 그대로 → 놓으면 예전처럼 칸 고르기
           - 고른 칸에 다른 종류가 있으면 = 칸 고르기 창과 같은 '바꿀까요?' → 원래 것은 어느 서랍으로 옮길지 (dkSlotPut · dkzRehome) */
        const DKB_STAY = 500, DKB_EDGE = .14;
        function dkbStay(it) {
            let key = '', T = 0, sel = null, box = null;
            const off = () => { clearTimeout(T); T = 0; key = ''; if (sel) sel.t.classList.remove('dkb-one'); sel = null; if (box) box.remove(); box = null; document.querySelectorAll('.dkb-ghost.sm').forEach(g => g.classList.remove('sm')); };
            const at = (t, l, a, w, h) => { const im = t.querySelector(':scope > img') || t; Object.assign(box.style, { left: im.offsetLeft + im.offsetWidth * l / 100 + 'px', top: im.offsetTop + im.offsetHeight * a / 100 + 'px', width: im.offsetWidth * w / 100 + 'px', height: im.offsetHeight * h / 100 + 'px' }); };
            const go = (t, o, s) => {                                             // 점선을 그 칸으로
                const r = dkSlots(o.id)[s]; sel = { stay: true, D: DKD.cur && DKD.cur.key === o.u + '|' + r.join(',') ? DKD.cur : null, u: o.u, o, s, t };
                at(t, r[0], r[1], r[2] - r[0], r[3] - r[1]); buzz(8);
            };
            const pick = (t, o, s) => {
                box = document.createElement('i'); box.className = 'dkb-slot'; at(t, 0, 0, 100, 100); t.appendChild(box); t.classList.add('dkb-one'); void box.offsetWidth; go(t, o, s);   // 전체 점선 → 그 칸 크기로
                document.querySelectorAll('.dkb-ghost').forEach(g => g.classList.add('sm'));
            };
            return { off, get: () => sel, move: (t, x, y) => {
                const o = t && dkbChestKey(t, it) ? DK.items.find(q => q.u === t.dataset.u) : null, S = o && dkSlots(o.id); if (!S) { off(); return; }
                const p = dkzPct(t, x, y), inn = (r, e) => { const a = (r[2] - r[0]) * e / 2, b = (r[3] - r[1]) * e; return p[0] >= r[0] + a && p[0] <= r[2] - a && p[1] >= r[1] + b && p[1] <= r[3] - b; };
                if (sel && sel.u === o.u) { const q = S.findIndex(r => inn(r, 0)); if (q >= 0 && q !== sel.s) go(t, o, q); return; }   // 한 번 고른 뒤 = 손가락이 있는 칸으로 바로 따라가요 (칸 사이 = 있던 칸 그대로 · 서랍장을 벗어나야 풀려요 · 도련 12-31)
                const s = S.findIndex(r => inn(r, DKB_EDGE)), k = s < 0 ? '' : o.u + ':' + s; if (k && k === key) return;
                off(); if (!k) return; key = k; T = setTimeout(() => pick(t, o, s), DKB_STAY);
            } };
        }
        function dkdRefill(D, run) {                                              // 열린 서랍 그대로 · 안의 창만 지금 든 것으로 다시
            if (DKD.cur !== D || !D.win) return; clearInterval(D.t);
            const h = D.win[1]; D.win = null; dkdHide(h); h.classList.remove('dk-drop');
            const now = dkdBoxes(), before = new Set(now.map(x => x[0])), t0 = performance.now(); now.forEach(x => x[1].classList.add('dk-keep')); document.documentElement.classList.add('dk-dropping'); run();
            const look = () => { if (DKD.cur !== D) { dkdUnhide(); return; } const w = dkdBoxes().find(x => !before.has(x[0])); if (w) { dkdUnhide(); dkdDrop(D, w, true); return; } if (performance.now() - t0 < 1800) requestAnimationFrame(look); else { dkdUnhide(); dkDrawerShut(false); } }; look();
        }
        /* 🗄️ 그 서랍이 열려 있으면 닫아요 (창도 위로 올라가며) : 서랍 칸을 다른 서랍장으로 옮겨 비워졌을 때 (도련 11-13 · 스티커 · 문구 같이) */
        function dkDrawerShutAt(u, r) { if (DKD.cur && u && r && DKD.cur.key === u + '|' + r.join(',')) dkDrawerShut(true); }
        /* ✏️ 문구 넣기 (도련 11-05 · 현실처럼) : 넣은 곳 = 그 문구의 집 · 꺼내 쓰기도 거기서만 (js/deskgd.js 문구의 집)
           펜꽂이 = 꽂을 수 있는 것만 (필기구 · 상품 '연필꽂이' yes) · 24개까지 · 서랍장 = 칸을 골라요 (한 칸에 문구 여러 종류 함께 · 다른 것이 든 칸이면 바꿀지 물어요)
           봉투 카드 · 꺼낸 문구 줄에서 끌어 놓을 때 같이 써요 → true = 넣었어요 */
        async function dkGdPut(id, t, op) {                                       // op = { s, agreed } (봉투 → 칸을 이미 골랐어요 · dkbHome)
            const u = t.dataset.u, o = DK.items.find(x => x.u === u), ok = o ? dkHoldOk(o.id) : [], S = o && dkSlots(o.id), nm = o ? dkName(o) : '이 소품', gn = (window.dkwNameOf && dkwNameOf(id)) || '문구';
            const no = () => { showMsg(`✏️ ${htmlEsc(josa(gn, '은', '는'))} <b>${htmlEsc(nm)}</b>에 넣을 수 없어요.`); return false; };
            if (!o || !window.dkwAtPut) return no();
            if (S && ok.includes('gd')) {                                      // 🗄️ 문구함 = 서랍 하나만 (도련 11-13 · 스티커처럼)
                let P = op && op.s != null ? op : null;                           // 🗄️ 들어갈 때마다 칸을 골라요 (도련 11-20 · 1357 · 예전엔 문구함이 있으면 묻지 않았어요)
                if (!P) { P = await dkChestPick(t, o, 'gd'); if (!P) return false; if (P.go) return dkGdPut(id, P.go); }
                if (!await dkSlotPut(t, o, 'gd', P.s, P.agreed)) return false;      // 🗄️ 그 칸 = 문구함 (하나만 · 옮기면 안에 든 문구도 같이 · 책 · 스티커와 같은 길 · 1364)
                const s = P.s;
                dkwAtPut(id, u + ':' + s);
            } else if (ok.includes('pc') && !S) {
                if (!dkwCanCup(id)) return no();
                if (dkwHere(u).length >= DKW_MAX) { showMsg(`✏️ ${htmlEsc(nm)}에는 ${DKW_MAX}개까지 꽂을 수 있어요.`); return false; }
                dkwAtPut(id, u);
            } else return no();
            dknPaintAll(); deskFnPaint(); return true;
        }
        window.dkGdPut = dkGdPut;
        /* ---------- 🗄️ 서랍 칸 (도련 11-01 : 칸 자리는 미리 정해 둬요 · DK_HOLD) ---------- */
        /* 🗄️ 서랍 고르기 (도련 11-01) : 상품을 서랍장에 넣을 때 그 서랍장 그림이 크게 뜨고 칸을 직접 눌러요 · 칸마다 지금 든 것 · 결과 = 칸 번호 (취소 = -1 · '다른 서랍장' = 'more')
           op = { free : 빈 칸만 누를 수 있게, ask : 위 글, no : 취소 글, more : 세 번째 버튼 글 } */
        async function dkzChoose(t, o, win, op) {
            op = op || {};
            const Z = dkHomes()[t.dataset.u] || [], [, K, , ic] = dkWin(win), same = c => !!c && (dkBk(c.k) || c.k) === win;
            return dkSlotAsk(t, {
                head: (op.ask || `${ic} <b>${htmlEsc(josa(K, "을", "를"))}</b> 넣을 서랍을 눌러 주세요`) + (op.free ? `<br><span style="font-size:12px;color:#777;">${htmlEsc(dkName(o))} · 빈 서랍만 고를 수 있어요</span>` : ''),
                flip: !!(o.fl && dkFlipOk(dkCat(o.id))), no: op.no, more: op.more,
                cell: (i, n) => { const c = Z.find(e => e.s === i), w = c && dkWin(c.k);
                    return { cls: 'dkz-slot' + (same(c) ? ' on' : ''), off: (op.free && c) || (op.can && !op.can(i, c)),   // op.can = 고를 수 있는 칸만
                        html: `<b>${dkSlotNm(i, n)} 서랍</b><small>${w ? (same(c) && !dkBk(win) ? '✔ 지금 여기' : `${w[3]} ${htmlEsc(w[1])}`) : '비어 있어요'}</small>` }; }
            });
        }
        /* 🎯 칸 고르기 창 하나로 (도련 11-21 · 🗄️ 서랍장 dkzChoose · 🎀 마테 정리함 칸 고르기 · 공통 뼈대 + 칸마다 모습만 달라요)
           그 소품 그림이 크게 뜨고 · 칸(상품 '소품.slots' %)마다 버튼 → 칸 번호 (취소 = -1 · 세 번째 버튼 = 'more')
           op = { head : 위 글, slots : 칸 (없으면 그 서랍장 칸), cell(i, 칸 수) → { cls, html, off, title }, flip : 그림 뒤집기, cls : 그림 틀 class 더하기, no : 취소 글, more : 세 번째 버튼 글 } */
        async function dkSlotAsk(t, op) {
            const o = DK.items.find(x => x.u === t.dataset.u), S = op.slots || (o && dkSlots(o.id)) || [], im = t.querySelector(':scope > img');
            const html = op.head + `<div class="dkz-pick${op.cls ? ' ' + op.cls : ''}"><img src="${im ? htmlEsc(im.src) : ''}" alt=""${op.flip ? ' style="transform:scaleX(-1)"' : ''}>`
                + S.map((r, i) => { const c = op.cell(i, S.length) || {};
                    return `<button type="button" class="${c.cls || 'dkz-slot'}" style="left:${r[0]}%;top:${r[1]}%;width:${r[2] - r[0]}%;height:${r[3] - r[1]}%"${c.title ? ` title="${htmlEsc(c.title)}"` : ''}${c.off ? ' disabled' : ` onclick="closeMsg('s${i}')"`}>${c.html || ''}</button>`; }).join('') + '</div>';
            const r = await dkAskPick(html, op.no, op.more);
            return r === 'extra' ? 'more' : typeof r === 'string' && r[0] === 's' ? +r.slice(1) : -1;
        }
        /* 🎯 고르기 창 (확인 버튼 없이 · 고를 것을 누르면 closeMsg('글자') · 취소 · 세 번째 버튼) : 칸 고르기 · 🎀 꽂을 테이프 고르기 같은 곳 모두 */
        async function dkAskPick(html, no, more) {
            const a = document.getElementById('customAlertConfirmBtn'); if (a) a.style.display = 'none';
            try { return more ? await showAsk3(html, '', no || '취소', more) : await showAsk(html, '', no || '취소'); } finally { if (a) a.style.display = ''; }
        }
        window.dkSlotAsk = dkSlotAsk; window.dkAskPick = dkAskPick;
        /* 🏷 칸 이름표 옮기기 (도련 11-01) : 칸이 바뀌면 이름표 자리도 그 칸만큼 같이 (직접 옮긴 자리 그대로 · 처음 자리면 새 칸 가운데) */
        function dkzTagMove(g, r0, r1) {
            const t = Object.assign({}, g); if (!r0 || !r1) { delete t.x; delete t.y; return t; }
            if (t.x != null) t.x += ((r1[0] + r1[2]) - (r0[0] + r0[2])) / 200;
            if (t.y != null) t.y += ((r1[1] + r1[3]) - (r0[1] + r0[3])) / 200;
            return t;
        }
        /* 🗄️ 바꾸기로 밀려난 것 옮기기 (도련 11-01) : 빈 서랍(이 서랍장 먼저 · 다른 서랍장)을 골라요 · 안 옮기면 서랍에서만 빠져요 (바구니 · 보관함에는 그대로) */
        async function dkzRehome(k, u0, oldE) {                                   // ✏️ 문구함 칸을 옮기는 동안은 문구 정리(봉투)를 쉬어요 (고르는 사이 봉투에 담기던 버그 · 도련 11-13)
            if (k !== 'gd') return dkzRehome0(k, u0, oldE);
            window.dkGdWait = (window.dkGdWait || 0) + 1;
            try { return await dkzRehome0(k, u0, oldE); } finally { window.dkGdWait--; if (window.dkwDeskSoon) dkwDeskSoon(); }
        }
        async function dkzRehome0(k, u0, oldE) {
            const [, K, , ic] = dkWin(k), H = dkHomes();
            const C = dkOnDesk().filter(x => dkSlots(x.id) && dkHoldOk(x.id).includes(k) && dkSlots(x.id).some((r, i) => !(H[x.u] || []).some(e => e.s === i)))
                .sort((a, b) => (b.u === u0) - (a.u === u0));
            const out = () => showMsg(`${ic} ${josa(K, '은', '는')} 서랍에서 빠졌어요.<br><span style="font-size:12px;color:#777;">스티커는 스티커 서랍에 그대로 있어요 · 🛠 책상 꾸미기 → 🔗 기능 연결에서 다시 넣을 수 있어요</span>`);
            if (!C.length) { await out(); return; }
            for (let i = 0; ; i = (i + 1) % C.length) {
                const o = C[i], t = document.querySelector(`#deskStage .desk-item[data-u="${o.u}"]`); if (!t) { await out(); return; }
                const s = await dkzChoose(t, o, k, { free: true, ask: `${ic} 원래 있던 <b>${htmlEsc(josa(K, '은', '는'))}</b> 어느 서랍으로 옮길까요?`, no: '옮기지 않기', more: C.length > 1 ? '다른 서랍장' : '' });
                if (s === 'more') continue;
                if (s < 0) { await out(); return; }
                await dkSlotStuff(k, u0, oldE.s, o.u, s);                          // 안에 든 것도 같이 (✏️ 문구 · 📔 📒 🧩 책 · 1364)
                const H2 = dkHomes(), R = dkSlots(o.id)[s]; H2[o.u] = (H2[o.u] || []).filter(e => e.s !== s && e.k !== k);
                H2[o.u].push(Object.assign({ k, s, r: R }, oldE && oldE.tag ? { tag: dkzTagMove(oldE.tag, oldE.r, R) } : {})); dkHomesSet(H2);   // 🏷 이름표도 같이
                dknPaintAll(); dkbPulse(t); return;
            }
        }
        function dkzTagOn(u, k) { const H = dkHomes(), e = (H[u] || []).find(x => x.k === k && x.r); if (!e) return; e.tag = Object.assign(dknWordTag(k), e.tag || {}, { on: true }); dkHomesSet(H); dknPaintAll(); }
        const dkzPct = (el, cx, cy) => { const im = el.querySelector(':scope > img') || el, q = im.getBoundingClientRect(); return [(cx - q.left) / q.width * 100, (cy - q.top) / q.height * 100]; };   // 소품 그림 안 %
        const dkzHit = (L, p) => [...L].reverse().find(e => e.r && p[0] >= e.r[0] && p[0] <= e.r[2] && p[1] >= e.r[1] && p[1] <= e.r[3]);   // 겹치면 나중에 그린 칸
        /* 🛠 꾸미기 : 고른 소품의 칸을 점선으로 */
        function dkzPaint() {
            document.querySelectorAll('#deskStage .dkz-show').forEach(x => x.remove());
            const el = DK.edit && DK.sel; if (!el || !el.classList || !el.classList.contains('desk-item')) return;
            const L = (dkHomes()[el.dataset.u] || []).filter(e => e.r), im = el.querySelector(':scope > img') || el; if (!L.length) return;
            const box = document.createElement('div'); box.className = 'dkz-show'; box.setAttribute('aria-hidden', 'true');
            Object.assign(box.style, { left: im.offsetLeft + 'px', top: im.offsetTop + 'px', width: im.offsetWidth + 'px', height: im.offsetHeight + 'px' });
            const cur = e => DK.zone === el.dataset.u + '|' + e.k;
            box.classList.toggle('veil', L.some(cur));
            box.innerHTML = L.filter(e => !cur(e)).concat(L.filter(cur)).map(e => `<i${cur(e) ? ' class="on"' : ''} style="left:${e.r[0]}%;top:${e.r[1]}%;width:${e.r[2] - e.r[0]}%;height:${e.r[3] - e.r[1]}%"></i>`).join('');   // 칸 = 점선만 (이름은 칸 메뉴 · 이름표에)
            el.appendChild(box);
        }
        /* 🛠 칸 메뉴 버튼 : tag(칸 이름표) · del(칸 빼기) · draw(누르는 곳 다시 그리기) */
        async function dkzAct(a, id) {
            const [u, k] = id.split('|'), o = DK.items.find(x => x.u === u), e = (dkHomes()[u] || []).find(x => x.k === k && x.r); if (!o || !e) return;
            if (a === 'tag') { dkzTagOn(u, k); dknPanel(id); return; }
            if (a === 'del') {
                if (!await showAsk(`👆 ${(dkWin(k) || [])[1]} 칸을 뺄까요?<br><span style="font-size:12px;color:#777;">봉투에서 다시 넣을 수 있어요</span>`, '빼기', '취소')) return;
                const H = dkHomes(); H[u] = (H[u] || []).filter(x => x.k !== k); if (!H[u].length) delete H[u]; dkHomesSet(H);
                const pn = document.getElementById('dknPanel'); if (pn && pn.dataset.u === id) dknPanel(false);
                DK.zone = null;
            }
            dknPaintAll(); deskTipPaint(); dkzPaint();
        }
        window.dkzAct = dkzAct;
        /* 👆 칸 톡 = 그 칸 창 (칸 밖 = 소품 전체 창 → deskTapAt 이 el.dataset.fn) */
        /* 👆 담는 소품 · 서랍 · 칸 톡 (dkHomeTap) = 아래 표를 위에서부터 · 처음 맞는 것 하나만 (도련 11-12 정리 · 새 동작은 표에 한 줄)
             c = { el, u, o 소품, desk 💻 📲 책상 화면, edit 🛠, hold 담는것 목록, S 서랍 칸, si 누른 서랍, z 누른 칸 } */
        const DK_TAP = [
            ['🧺 책 바구니 = 확대', c => c.desk && !c.edit && dkIsBox(c.el) && !c.hold.includes('pc'), c => setTimeout(() => dkBoxZoom(c.u), 0)],
            ['✏️ 펜꽂이 = 확대', c => c.o && !c.S && c.desk && c.hold.includes('pc') && window.dkwCupOpen, c => setTimeout(() => dkwCupOpen(c.u), 0)],
            ['🎀 마테 정리함 = 확대', c => c.o && c.desk && !c.edit && dkDef(c.el).hold === 'tape' && window.dktZoom, c => setTimeout(() => dktZoom(c.u), 0)],
            ['🗄 서랍 = 열고 닫기 (든 창 · 빈 서랍 = 기능 연결 창)', c => c.si >= 0, c => dkDrawerPull(c.el, c.S[c.si], dkZoneRun(c) || (!c.edit && c.desk && c.hold.length ? () => dkEmptyOpen(c.u, c.si) : null))],
            ['👆 그린 칸 = 그 칸 창', c => !!c.z, c => dkZoneRun(c)()]
        ];
        const dkZoneRun = c => c.z && (c.z.k === 'gd' && c.desk && window.dkwTrayOpen ? () => dkwTrayOpen(null, c.u + ':' + c.z.s) : dkBk(c.z.k) && c.desk && window.dbkOpen ? () => dbkOpen(c.u, c.z.s) : c.z.k === 'app' ? () => appOpen(c.u, c.z.s) : window.ACC_KINDS && ACC_KINDS[c.z.k] ? () => accOpen(c.z.k, c.u, c.z.s) : () => deskRun(c.z.k));   // 📔 📒 책 서랍 = 그 칸에 넣은 책만 (js/deskbook.js)   // 🗄️ 문구함 서랍 = 그 서랍에 넣은 문구만
        function dkHomeTap(el, cx, cy) {
            const u = el.dataset.u, o = DK.items.find(x => x.u === u), S = o && dkSlots(o.id), p = dkzPct(el, cx, cy);
            const c = { el, u, o, S, desk: UI.desk(), edit: DK.edit, hold: dkHoldOk((o || {}).id), z: dkzHit(dkHomes()[u] || [], p),
                si: S ? S.findIndex(r => p[0] >= r[0] && p[0] <= r[2] && p[1] >= r[1] && p[1] <= r[3]) : -1 };
            const t = DK_TAP.find(r => r[1](c)); if (!t) return false;
            t[2](c); return true;
        }
        /* 🗄 서랍 열고 닫기 (도련 11-04 · 현실처럼) : 서랍 칸(상품 '소품.slots')대로 그림에서 앞판을 잘라 앞으로 당겨요 (조금 아래로 · 조금 크게)
           원래 자리 = 서랍 속 (상품 '서랍속' 그림 · 없으면 그림자) · 다 열리면 넣어 둔 창을 열고 · 조금 뒤 닫혀요 · 손잡이 · 태슬도 앞판과 같이 */
        /* 🗄 서랍 열고 닫기 2 (도련 11-05 · 고개를 숙여 서랍을 여닫는 눈길) : 톡 = 열려요 · 다시 톡 = 닫혀요
           열면 → 그 서랍에 든 창이 화면 위에서 아래로 내려와 화면 맨 위에 붙어요 (서랍은 열린 채) · 닫으면 → 창이 위로 올라가며 사라지고 서랍도 같이 닫혀요
           창을 다른 데서 닫으면(✕ · 메뉴) 서랍도 닫혀요 · 든 게 없는 서랍(창 없음) = 예전처럼 쏙 열렸다 닫혀요 */
        const DKD = { cur: null };
        const dkdBoxes = () => {                                                // 지금 떠 있는 창 [창 상자, 바깥(모달 · 방)]
            const L = [];
            document.querySelectorAll('.modal').forEach(m => { if (m.style.display === 'flex' || m.style.display === 'block') { const b = m.querySelector(':scope > .modal-content'); if (b) L.push([b, m]); } });
            document.querySelectorAll('.dkw-room:not([hidden])').forEach(r => { const b = r.firstElementChild; if (b) L.push([b, r]); });
            return L;
        };
        const dkdOn = h => h && (h.classList.contains('modal') ? (h.style.display === 'flex' || h.style.display === 'block') : !h.hidden);
        /* 🗄 서랍 여는 모양 = js/deskdef.js DKD_WAY (상품 '소품.open' · 판마다 (판이 없으면 칸마다) pull · left · right · 상품공방과 같은 표 · 도련 12-05 · 🚪 판 = dkdFronts 12-07) */
        function dkdMake(el, r) {                                               // 앞판 · 서랍 속 만들기 (아직 닫힌 모습) → D · 🚪 판이 있으면 그 칸 앞의 판 여러 장이 같이 (js/deskdef.js dkdFronts · 도련 12-07)
            const img = el.querySelector(':scope > img'), o = window.dkItem ? dkItem(el.dataset.u) : DK.items.find(x => x.u === el.dataset.u), c = o && dkCat(o.id); if (!img || !c) return null;   // 🏪 가상 빈 방 소품도 (dkItem)
            const S = c.slots || [], si = S.findIndex(q => q.join(',') === r.join(',')), F = si >= 0 ? dkdFronts(c, si) : [{ r, way: 'pull', self: 1 }];
            const pct = q => { const W = q[2] - q[0], H = q[3] - q[1]; return { box: `left:${q[0]}%;top:${q[1]}%;width:${W}%;height:${H}%`, crop: `left:${-q[0] / W * 100}%;top:${-q[1] / H * 100}%;width:${100 / W * 100}%;height:${100 / H * 100}%` }; };
            const gl = c.door || c.glass, ss = dkdUnder(c, F), seeOn = !!(gl && ss.some(s => dkSeeOf(c.see, s))), holes = [], frs = [], ins = [];
            F.forEach(f => {                                                    // 판마다 : 서랍 속 (원래 자리) + 앞판 (그림을 잘라 · 🔍 유리도 그 판만큼)
                const wy = DKD_WAY[f.way], p = pct(f.r), lay = !!c.door && f.way !== 'pull';   // 🚪 문 그림 따로 (도련 12-07) = 여닫이 판은 문 그림만 열리고 뒤는 서랍속 그림 (선반) · 빼는 서랍은 예전처럼
                const hole = document.createElement('i'); hole.className = 'dkd-hole' + wy.cls + (lay ? ' lay' : '');
                hole.style.cssText = p.box + (c.inside && !c.door ? `;background-image:url("${c.inside}")` : ''); if (lay) hole.innerHTML = `<img src="${htmlEsc(c.inside)}" alt="" draggable="false" style="${p.crop}">`; holes.push(hole);
                const fr = document.createElement('i'); fr.className = 'dkd-front' + wy.cls; fr.style.cssText = p.box; fr.dataset.ss = ' ' + ss.join(' ') + ' ';
                fr.innerHTML = lay ? `<img src="${htmlEsc(c.door)}" alt="" draggable="false" style="${p.crop}">`
                    : seeOn && c.door ? `<img src="${htmlEsc(c.inside)}" alt="" draggable="false" style="${p.crop}"><img class="dks-g" src="${htmlEsc(c.door)}" alt="" draggable="false" style="${p.crop}">`   // 🗄 빼는 서랍의 투명 뚜껑 = 안쪽 → 든 물건 → 뚜껑 (빛이 물건 앞에 · 도련 12-28)
                    : `<img src="${htmlEsc(img.src)}" alt="" draggable="false" style="${p.crop}">` + (seeOn && !c.door ? `<img class="dks-g" src="${htmlEsc(gl)}" alt="" draggable="false" style="${p.crop}">` : '');
                frs.push({ fr, way: f.way });
            });
            const move = F.length === 1 && F[0].self && F[0].way === 'pull';   // 빼는 서랍 = 든 물건이 앞판과 같이 · 🚪 문 · 판 = 든 물건은 안에 그대로 (서랍 속 위)
            ss.forEach(s => {                                                   // 🔍 투명 칸 물건 (dkSeePaint 의 .dks 를 그대로) · 제자리 칸은 숨겨요
                const sb = el.querySelector(`:scope > .dks[data-s="${s}"]`), inn = sb && sb.querySelector(':scope > .dks-in'); if (!sb) return;
                if (inn && move) { frs[0].fr.dataset.mv = s; frs[0].fr.insertBefore(inn.cloneNode(true), frs[0].fr.querySelector('.dks-g')); }
                else if (inn) { const q = pct(S[s]), w = document.createElement('i'); w.className = 'dkd-in'; w.dataset.s = s; w.style.cssText = q.box; w.appendChild(inn.cloneNode(true)); ins.push(w); }   // 빈 칸도 자리를 만들어 둬요 (열린 채로 넣으면 바로 보이게 · dksPaint)
                sb.style.visibility = 'hidden';
            });
            img.after(...holes, ...ins, ...frs.map(x => x.fr));
            const way = frs[0].way, W = r[2] - r[0], H = r[3] - r[1];
            const tags = [...el.querySelectorAll(':scope > .dkn-tag')].filter(g => { const x = parseFloat(g.style.left), y = parseFloat(g.style.top); return x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3]; });   // 🏷 그 칸 이름표도 앞판과 같이
            const ew = el.offsetWidth / 100, eh = el.offsetHeight / 100, fr0 = F[0].r;
            tags.forEach(g => { const x = parseFloat(g.style.left), y = parseFloat(g.style.top); g.dataset.dx = way === 'pull' ? ((x - (r[0] + W / 2)) * .06) * ew : (x - (way === 'left' ? fr0[0] : fr0[2])) * -.62 * ew; g.dataset.dy = way === 'pull' ? ((y - r[1]) * .06 + H * .16) * eh : 0; });
            return { key: el.dataset.u + '|' + r.join(','), el, r, way, frs, holes, ins, ss, tags, win: null, t: 0, f: 0, px: [(fr0[2] - fr0[0]) * ew, (fr0[3] - fr0[1]) * eh] };
        }
        function dkdSet(D, f, slide) {                                          // 열린 만큼 (slide = 부드럽게 · 끄는 동안은 손가락 그대로) · 판마다 제 여는 모양
            D.f = Math.max(0, Math.min(1, f));
            D.frs.map(x => x.fr).concat(D.tags).forEach(x => { x.style.transition = slide ? '' : 'none'; });
            D.frs.forEach(x => { x.fr.style.transform = DKD_WAY[x.way].tf(D.f); x.fr.classList.toggle('open', D.f > .02); });
            D.tags.forEach(g => { if (!slide) g.style.transition = 'none'; else g.style.transition = 'transform .26s cubic-bezier(.2, .7, .3, 1.15)'; g.style.transform = D.way === 'pull' ? `translate(${g.dataset.dx * D.f}px, ${g.dataset.dy * D.f}px) scale(${1 + .06 * D.f})` : `translateX(${g.dataset.dx * D.f}px) scaleX(${1 - .62 * D.f})`; });
        }
        /* 🏪 가상 빈 방 서랍 (도련 12-07 '상품점은 모든 상품이 체험 · 저장만 안 되게') : 톡 = 그 칸 앞판 · 문이 열려요 · 다시 톡 = 닫혀요 · 다른 칸 = 바꿔 열어요 · 든 것 · 창 · 저장 없음 (dkdMake · dkdSet · dkdFront 그대로) */
        const DKT = { cur: null };
        window.dkTryDrawer = (el, x, y) => {
            const o = window.dkTryItem && dkTryItem(el.dataset.u), S = o && dkSlots(o.id); if (!S || !S.length || calmMotion()) return false;
            const p = dkzPct(el, x, y), si = S.findIndex(r => p[0] >= r[0] && p[0] <= r[2] && p[1] >= r[1] && p[1] <= r[3]); if (si < 0) return false;
            const r = S[si], key = el.dataset.u + '|' + r.join(','), cur = DKT.cur && DKT.cur.el.isConnected ? DKT.cur : null; DKT.cur = null;
            if (cur) dkdFront(cur);
            if (cur && cur.key === key) return true;                                 // 다시 톡 = 닫기
            const D = dkdMake(el, r); if (!D) return true;
            D.key = key; DKT.cur = D; if (window.sndDrawer) sndDrawer(true);
            requestAnimationFrame(() => requestAnimationFrame(() => dkdSet(D, 1, true)));
            return true;
        };
        function dkDrawerPull(el, r, run, D0) {                                 // 톡 = 열기 · 다시 톡 = 닫기 · D0 = 끌어서 이미 연 서랍 (✋ dkdDrag)
            const key = el.dataset.u + '|' + r.join(',');
            if (!D0 && DKD.cur && DKD.cur.key === key) { dkDrawerShut(true); return; }   // 다시 톡 = 닫기
            if (DKD.cur && DKD.cur !== D0) { const w = DKD.cur.win; dkDrawerShut(false); if (w) dkdHide(w[1]); }   // 다른 서랍 = 열린 서랍(앞판은 닫히고 · 창은 바로 치워요) → 이 서랍 창이 위에서 내려와요
            dkdUnhide();
            if (!D0 && (calmMotion() || el.querySelector(':scope > .dkd-front:not(.bye)'))) { if (run) run(); return; }   // .bye = 닫히는 중인 앞판 (다른 서랍으로 바로 넘어가요)
            const D = D0 || dkdMake(el, r); if (!D) { if (run) run(); return; }
            if (!D0 && window.sndDrawer) sndDrawer(true);
            if (D0) dkdSet(D, 1, true); else requestAnimationFrame(() => requestAnimationFrame(() => dkdSet(D, 1, true)));
            if (!run) { setTimeout(() => dkdFront(D), 760); return; }            // 든 게 없는 서랍 = 쏙 열렸다 닫혀요
            DKD.cur = D;
            dkdBoxes().forEach(([b, h]) => { if (h.id === 'basketKindModal' || h.id === 'dkwTray') dkdHide(h); });   // 서랍 밖에서 떠 있던 서랍 창(가운데)은 먼저 치워요 → 이 서랍에서 다시 내려와요 (도련 11-05)
            const now = dkdBoxes(), before = new Set(now.map(x => x[0])), t0 = performance.now();
            setTimeout(() => {
                if (DKD.cur !== D) return;
                now.forEach(x => x[1].classList.add('dk-keep')); document.documentElement.classList.add('dk-dropping');   // 새로 뜰 창은 자리 잡을 때까지 안 보여요 (가운데에 잠깐 떴다 사라지지 않게 · 도련 11-05)
                run();
                const look = () => {                                            // 새로 뜬 창을 찾아 위에서 내려오게
                    if (DKD.cur !== D) return;
                    const w = dkdBoxes().find(x => !before.has(x[0]));
                    if (w) { dkdUnhide(); dkdDrop(D, w); return; }
                    if (performance.now() - t0 < 1800) requestAnimationFrame(look); else { dkdUnhide(); dkDrawerShut(false); }   // 창이 안 떴으면 서랍만 닫아요
                };
                look();
            }, D0 ? 120 : 240);
        }
        /* ✋ 서랍 끌어서 열고 닫기 (도련 12-05) : 평소 책상에서 서랍 칸을 누른 채 여는 쪽으로 끌면 손가락 따라 열려요 (pull = 아래로 · left 문 = 왼쪽으로 · right 문 = 오른쪽으로)
             반 넘게 끌고 놓으면 = 톡처럼 열려요 (든 창이 내려와요) · 덜 끌면 닫혀요 · 열린 서랍을 반대로 끌면 닫혀요 · 끌지 않고 놓으면 = 톡 그대로 (deskWire)
             → dkdDrag(el, x, y) = 끌 수 있는 서랍이면 { move(x, y), up(x, y) → 끌었으면 true } · 아니면 null */
        function dkdDrag(el, x0, y0) {
            if (DK.edit || calmMotion()) return null;
            const u = el.dataset.u, o = DK.items.find(q => q.u === u), S = o && dkSlots(o.id); if (!S) return null;
            const p = dkzPct(el, x0, y0), c = { el, u, o, S, desk: UI.desk(), edit: false, hold: dkHoldOk(o.id), z: dkzHit(dkHomes()[u] || [], p), si: S.findIndex(r => p[0] >= r[0] && p[0] <= r[2] && p[1] >= r[1] && p[1] <= r[3]) };
            if (c.si < 0 || !DK_TAP.find(t => t[1](c)) || DK_TAP.find(t => t[1](c))[0].indexOf('🗄') !== 0) return null;   // 톡이 서랍 여닫기인 칸만
            const r = S[c.si], key = u + '|' + r.join(','), mine = DKD.cur && DKD.cur.key === key ? DKD.cur : null;
            let D = mine, on = false;
            const f0 = () => mine ? 1 : 0, fOf = (x, y) => { const wy = DKD_WAY[D.way], k = DK.s || 1, dx = (x - x0) / k * wy.drag[0], dy = (y - y0) / k * wy.drag[1]; return f0() + (dx + dy) / Math.max(48, (wy.drag[0] ? D.px[0] : D.px[1]) * wy.len); };   // 작은 서랍도 48px 은 끌어야 다 열려요
            return {
                move(x, y) {
                    if (!on) { if (Math.hypot(x - x0, y - y0) < 8) return; if (!D) { if (el.querySelector(':scope > .dkd-front')) return; D = dkdMake(el, r); if (!D) return; if (window.sndDrawer) sndDrawer(true); } on = true; }
                    dkdSet(D, fOf(x, y), false);
                },
                up(x, y) {
                    if (!on) return false;
                    const f = fOf(x, y), run = dkZoneRun(c) || (c.desk && c.hold.length ? () => dkEmptyOpen(u, c.si) : null);
                    if (mine) { if (f < .6) dkDrawerShut(true); else dkdSet(D, 1, true); return true; }   // 열린 서랍 = 반대로 끌었으면 닫혀요
                    if (f >= .4) dkDrawerPull(el, r, run, D); else { dkdSet(D, 0, true); dkdFront(D); }
                    return true;
                }
            };
        }
        const dkdAway = () => document.body.classList.contains('fc-lock') || (window.stkAway && stkAway()) || !!document.querySelector('#pelRoom.show, #pcbRoom.show, #pmRoom.show, #tkRoom.show, #spkRoom.show');   // 🏷️ 떼는 화면 · 봉투 · 모조지 · 떡메 (서랍 창이 잠깐 비켜요 · js/stickermaker.js stkLeave)
        function dkdHide(h) { if (h.classList.contains('modal')) { if (h.style.display === 'flex') closeModal(h.id); } else { h.classList.remove('show'); h.hidden = true; if (!document.querySelector('.dkw-room:not([hidden])')) document.documentElement.classList.remove('dkw-on'); } }   // 창 바로 치우기 (연출 없이)
        function dkdUnhide() { document.documentElement.classList.remove('dk-dropping'); document.querySelectorAll('.dk-keep').forEach(h => h.classList.remove('dk-keep')); }
        function dkdDrop(D, [box, host], still) {                               // still = 내려오는 연출 없이 (열린 채 바꿀 때)
            D.win = [box, host];
            box.getAnimations().forEach(a => a.cancel());                      // 다가오는 창 연출 대신
            box.style.left = box.style.top = '';                               // 옮겨 둔 창도 화면 맨 위 가운데로
            host.classList.add('dk-drop');
            if (!still) box.animate([{ translate: '0 calc(-100% - 24px)' }, { translate: '0 0' }], { duration: 420, easing: 'cubic-bezier(.2, .85, .3, 1.04)' });
            D.t = setInterval(() => { if (DKD.cur === D && !dkdOn(host) && !dkdAway()) dkDrawerShut(false); }, 250);   // 창을 다른 데서 닫으면 서랍도 (스티커를 떼러 잠깐 비킨 동안은 그대로 · 닫으면 다시 맨 위로)
        }
        function dkdFront(D) {
            dkdSet(D, 0, true); D.frs.forEach(x => x.fr.classList.add('bye')); if (window.sndDrawer) sndDrawer(false);
            setTimeout(() => {
                D.holes.concat(D.ins, D.frs.map(x => x.fr)).forEach(x => x.remove());
                D.ss.forEach(s => { const sb = D.el.querySelector(`:scope > .dks[data-s="${s}"]`); if (sb && !D.el.querySelector(`:scope > .dkd-front[data-ss~="${s}"]`)) sb.style.visibility = ''; });   // 🔍 투명 칸 다시 보여요 (그 사이 다시 그렸어도 · 다른 판이 열린 칸은 그대로)
                D.tags.forEach(g => { g.style.transition = g.style.transform = ''; delete g.dataset.dx; delete g.dataset.dy; });
            }, 300);
        }
        function dkDrawerShut(anim) {                                           // anim = 창이 위로 올라가며 사라져요 (서랍 톡 · 다른 서랍)
            const D = DKD.cur; if (!D) return; DKD.cur = null; clearInterval(D.t); dkdUnhide();
            dkdFront(D);
            const w = D.win; if (!w) return;
            const [box, host] = w, done = () => { host.classList.remove('dk-drop'); box.getAnimations().forEach(a => a.cancel()); };
            if (!anim || !dkdOn(host)) { done(); return; }
            box.animate([{ translate: '0 0' }, { translate: '0 calc(-100% - 24px)' }], { duration: 300, easing: 'cubic-bezier(.5, 0, .8, .4)', fill: 'forwards' }).onfinish = () => {
                if (host.classList.contains('modal')) closeModal(host.id); else if (host.id === 'dbkTray' && window.dbkClose) dbkClose(); else if (host.id === 'appTray') appTrayClose(); else if (host.id === 'accTray') accTrayClose(); else if (window.dkwClose) dkwClose();
                setTimeout(done, 200);
            };
        }
        window.dkDrawerShut = dkDrawerShut;
        /* 🔍 투명 서랍 칸 (도련 12-06 · B안 '앞에 물건 때문에 뒤에 서랍칸이 보이면 안 돼요') : 상품 '소품.see' (js/deskdef.js dkSeeOf) + '유리' 그림이 있는 칸만
             칸마다 .dks = [든 물건 .dks-in (불투명 · 서랍장 그림의 선반 · 안쪽을 가려요)] + [유리 그림을 그 칸만큼 자른 것 .dks-g (옅은 유리색 + 반짝이 · 맨 앞)] · 서랍장 그림 바로 위
             든 물건 = 한 칸에 5개까지 (도련 12-07) : ✏️ 문구 (서랍 창 '전체' 차례 · 세워서 나란히 = 서랍 창 모습 · deskgd.js dkwSeeArt) · 📔 📒 🧩 책 · 재료 (deskbook.js dbkSeeArt) · 🏷️ 스티커 (작게 · 씰 · 조각 = 진열대 미리보기 한 칸 · 마테 롤 · 종이 = 서랍 창 카드 · basket.js bkSeeCards · 목록을 읽기 전 = 빈 칸) · 빈 칸 = 유리만
             🚫 드라이브 요청 0 (이미 이 기기에 있는 목록 · 그림만) · 서랍을 열면 앞판이 이 칸을 그대로 들고 나와요 (dkdMake) · 다시 그리기 = 문구 (dkwDeskPaint · dkwAtSet) · 책 (deskbook save) · 칸 (dkHomesSet) · 스티커 목록 · 스티커첩 (own.js ownMerge) · 봉투 (dkBagsSet) · 마테 정리함 (desktape write) 바뀔 때 = 옮기면 옛 칸에 잔재가 남지 않게 (도련 12-07) */
        const DKS_N = { gd: 5, bk: 5, stk: 5 };   // 한 칸에 대표 5개까지 (도련 12-07)
        function dksInner(u, s, k, ih, iw) {                                   // 칸 안 물건 html (ih · iw = 칸 안 높이 · 폭 px)
            if (!k) return '';
            if (k === 'gd') {
                const L = window.dkwSeeArt ? dkwSeeArt(u + ':' + s, DKS_N.gd) : [];
                const w = Math.min(iw / DKS_N.gd, ih * .62), g = Math.min(w * .25, (iw - w * L.length) / Math.max(1, L.length));   // ✏️ 서랍 창처럼 = 세워서 왼쪽부터 나란히 (도련 12-07 '서랍 열었을 때 모습 그대로')
                return L.map((x, i) => `<i class="dks-gd" style="left:${(g + i * (w + g)).toFixed(1)}px;width:${w.toFixed(1)}px">${x.a}</i>`).join('');
            }
            if (k === 'app') {                                                     // 💿 앱 카드 = 세워서 나란히 (js/deskapp.js)
                const L = window.appHeld ? appHeld().slice(0, DKS_N.bk) : [], h = Math.min(ih * .88, iw / DKS_N.bk * 1.3), w = h * 92 / 129;
                return L.map((o, i) => `<i class="dks-app" style="left:${(6 + i * w * 1.08).toFixed(1)}px;width:${w.toFixed(1)}px;height:${h.toFixed(1)}px"><img src="${htmlEsc(dkSrc(o))}" alt="" draggable="false"></i>`).join('');
            }
            if (window.ACC_KINDS && ACC_KINDS[k]) return accSee(k, ih, iw, DKS_N.bk);     // 🎀 악세사리 (js/dyacc.js)
            if (dkBk(k)) {
                const gap = Math.max(2, ih * .04), fit = h => window.dbkSeeArt ? dbkSeeArt(u, s, DKS_N.bk, h) : [];   // 늘 표지 정면 (도련 12-07 · 예전 높은 칸 = 책등)
                let L = fit(ih * .86); const tw = L.reduce((a, b) => a + b.w + gap, 6); if (tw > iw) L = fit(ih * .86 * iw / tw);   // 칸 폭에 다 들어가게
                let x = 6;
                const box = document.createElement('div');
                L.forEach(b => { b.el.style.left = x + 'px'; box.appendChild(b.el); x += b.w + gap; });
                return box.innerHTML;
            }
            if (k.indexOf('h:') === 0) {                                       // 🏷️ 스티커 = 서랍 창 카드 그대로 (basket.js bkSeeCards · 씰 = 시트 통째 · 마테 = 롤) · 아직 안 읽었으면 빈 칸 (대표 그림은 영구 삭제 · 도련 12-07 '옛 그림이 나와요')
                const C = window.bkSeeCards ? bkSeeCards(k.slice(2), DKS_N.stk) : null;
                if (C && C.length) {
                    const nat = c => c.pv ? [86, 86 / c.r] : c.k === 'tape' ? [86, 86] : c.r ? [86, 86 / c.r + 12] : [86, 100], hh = Math.min(ih * .72, iw * .3), mw = Math.max(...C.map(c => nat(c)[0])), fw = iw / (C.length * mw + (C.length - 1) * mw * .12), z = Math.min(hh / Math.max(...C.map(c => nat(c)[1])), fw), cw = mw * z;   // 칸 폭에 다 들어가게 (나란히 · 도련 12-07 '씰도 나란히')   // 카드 본래 크기 (서랍 창 86px) → 작게 (칸 높이 72% · 칸 폭 30% 중 작은 쪽 · 도련 12-07 '아주 작게')
                    const step = cw * 1.12;   // 다른 물건처럼 나란히 (겹치지 않게 · 도련 12-07)
                    return C.map((c, i) => `<i class="dks-bk" style="left:${(i * step).toFixed(1)}px;width:${nat(c)[0]}px;height:${nat(c)[1]}px;transform:scale(${z.toFixed(3)})">${c.h}</i>`).join('');
                }
            }
            return '';
        }
        function dksPaint() {
            document.querySelectorAll('#deskStage .desk-item').forEach(el => {
                el.querySelectorAll(':scope > .dks').forEach(x => x.remove());
                const u = el.dataset.u, o = DK.items.find(x => x.u === u), c = o && dkCat(o.id), img = el.querySelector(':scope > img');
                const gl = c && (c.door || c.glass); if (!gl || !c.slots || !img) return;   // 🚪 문 그림 따로 = 서랍속 → 든 물건 → 문 그림 (도련 12-07)
                const Z = dkHomes()[u] || [], eh = parseFloat(el.style.height) || el.offsetHeight, ew = parseFloat(el.style.width) || el.offsetWidth, L = [];
                c.slots.forEach((r, s) => {
                    if (!dkSeeOf(c.see, s)) return;
                    const W = r[2] - r[0], H = r[3] - r[1], z = Z.find(e => e.s === s), b = document.createElement('i');
                    b.className = 'dks'; b.dataset.s = s; b.style.cssText = `left:${r[0]}%;top:${r[1]}%;width:${W}%;height:${H}%`;
                    const cp = `left:${-r[0] / W * 100}%;top:${-r[1] / H * 100}%;width:${100 / W * 100}%;height:${100 / H * 100}%`;
                    b.innerHTML = (c.door ? `<img class="dks-g" src="${htmlEsc(c.inside)}" alt="" draggable="false" style="${cp}">` : '') + `<b class="dks-in">${dksInner(u, s, z && z.k, eh * H / 100 * .84, ew * W / 100 * .9)}</b><img class="dks-g" src="${htmlEsc(gl)}" alt="" draggable="false" crossorigin="anonymous" style="${cp}">`;
                    if (el.querySelector(`:scope > .dkd-front[data-ss~="${s}"]`)) {   // 지금 열린 칸 = 앞판 · 서랍 속이 들고 있어요 → 그 모습도 지금 것으로 (열린 채로 빼고 넣어도 바로 · 도련 12-07 '실시간으로')
                        b.style.visibility = 'hidden';
                        const old = el.querySelector(`:scope > .dkd-in[data-s="${s}"] > .dks-in, :scope > .dkd-front[data-mv="${s}"] > .dks-in`), nw = b.querySelector(':scope > .dks-in');
                        if (old && nw) old.replaceWith(nw.cloneNode(true));
                    }
                    L.push(b);
                });
                if (L.length) img.after(...L);
            });
        }
        let dksT = 0; const dkSeeSoon = () => { clearTimeout(dksT); dksT = setTimeout(() => { try { dksPaint(); } catch (e) { console.warn('🔍 투명 칸', e); } }, 120); };
        window.dkSeePaint = () => { try { dksPaint(); } catch (e) { console.warn('🔍 투명 칸', e); } }; window.dkSeeSoon = dkSeeSoon;
        /* 🗄 서랍에서 내려온 스티커 · 마테 서랍 창 = 창 밖 빈 책상 · 벽 톡 = 창이 올라가며 서랍도 닫혀요 (도련 11-13 · ✏️ 문구함처럼)
           그 창은 뒤가 눌려야 해서(꺼낸 스티커 끌기) 창 밖이 책상으로 그대로 와요 → 소품이 없는 빈 곳만 · 소품 톡은 그 소품 기능 그대로 */
        document.addEventListener('click', e => {
            const D = DKD.cur; if (!D || !D.win || DK.edit || !D.win[1].classList.contains('modal')) return;
            const t = e.target; if (!t || !t.closest || !t.closest('#deskStage') || t.closest('.desk-item')) return;
            if ([...document.querySelectorAll('#deskStage .desk-item')].some(el => dkSolidAt(el, e.clientX, e.clientY))) return;   // 그림 모양대로 소품 위 = 그 소품
            dkDrawerShut(true);
        });
        window.dkDrawerU = () => DKD.cur ? String(DKD.cur.key).split('|')[0] : '';   // 지금 열린 서랍의 서랍장 (js/deskmove.js 넣기 · 도련 11-12)
        window.dkDrawerOwns = h => !!DKD.cur && !!DKD.cur.win && DKD.cur.win[1] === h;   // 이 창이 열린 서랍에서 나온 창이에요 (🗄️ 문구함 ✕ = 서랍 닫듯이 · js/deskgd.js dkwClose)
        function dkHomeOpen(k) { if (k === 'desk') { deskBoxOpen(); return; } if (window.shGoSee) setTimeout(() => shGoSee(k, 0), 0); }
