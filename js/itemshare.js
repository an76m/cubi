/* 말랑달콤 다이어리 - js/itemshare.js
   📤 공유 파일로 저장 · 📥 공유 파일 불러오기 (도련 10-27 · 스티커 · 책상 소품 · 문구 · 🎭 인형극 모두 같은 규칙 = 파일 주고받기는 여기 한 곳)
   쓰는 부품 : deskown · own · pref · ownlock · sharebox · app · ownuse
   - 유일한 1개 = 계정마다 따로 인식되는 1개 (도련) : 복사는 되지만 들어오는 순간 그 계정의 새 1개로 바뀌어요
   - 📤 저장 : 내 열쇠로 잠긴 물건을 풀어서 → 모든 말랑달콤 앱이 여는 '공용 포장'(사람은 못 고침)으로 다시 싸고 → 파일 번호(t)를 붙여 기기에 저장
       저장해도 내 것은 그대로 (공유 = 복사) · ✂️ 내가 만든 것(from: 'mine')만 저장돼요 (도련 11-09 · 무료 · 선물 · 공유받은 것 · 유료는 안 돼요)
   - 📥 불러오기 : 공용 포장을 열고 → 이 계정에서 이미 불러온 파일 번호면 거절 (같은 파일로 두 개 만들기 막기)
       → 스티커 = js/owntake.js ownTake (새 번호 · 🔐 내 열쇠) · 책상 소품 = js/deskget.js deskReceive (사진 넣은 그림째 · 📦 보관함) · 문구 = gdGive (이미 있으면 건너뛰어요) · 🎭 인형극 = js/puppet-data.js psTake (내 인형극에 새 1개)
       불러온 파일 번호는 설정 / 책상설정.json (🔐) 'diary_share_got' 에 기억해요
   - 🌈 스티커 공유 (js/stickershare.js · 도련 11-29) 도 같은 포장 · 같은 받기 (ishStickerItems · ishPack · ishReceive) · 🌈 = 몇 번이고 (상품처럼 살 때마다 새 1개) · 📤 파일 = 같은 묶음 번호(t)는 한 번만 (도련 12-30)
   - 파일 모양 : { malang_share: 1, kind, by, d: 공용 포장 } · 예전 공유 파일(malang_sticker · 포장 없음)은 안 받아요 (개발 중 · 옮기는 코드 없음) */

        /* 🙈 공유 스위치 (도련 11-10) : 지금은 💻 📲 📱 모두 숨김 · 카페 = 만든 스티커 선보이기 · 공유 = 나중에 🚪 이동 › 다꾸러 광장에서
           true 로 바꾸면 서랍 '공유' · 스티커 창 '공유 파일 불러오기' · 책상 꾸미기 '불러오기' · 🎭 인형극 '파일로 저장 · 파일 불러오기' 가 다시 보여요 (기능 코드는 그대로 둬요) */
        window.SHARE_ON = false;
        const ISH_WHO = 'malang-share|v1';                                      // 🔐 공용 포장 열쇠 이름 (모든 앱이 같아요 · 바꾸면 예전 공유 파일을 못 열어요)
        const ISH_GOT = 'diary_share_got', ISH_GOT_L = 'malang_share_got', ISH_GOT_MAX = 5000;
        const ishRid = () => Date.now().toString(36) + crypto.getRandomValues(new Uint32Array(2)).join('').slice(0, 12);
        const ishGot = () => { const v = typeof prefGet === 'function' ? prefGet(ISH_GOT, ISH_GOT_L) : null; return Array.isArray(v) ? v : []; };
        const ISH_NAME = { sticker: '스티커', desk: '책상 소품', gd: '문구', play: '인형극' };

        async function ishPack(kind, items, by) {
            const body = { v: 1, t: ishRid(), kind, by: by || '', at: Date.now(), items };
            return { malang_share: 1, kind, by: by || '', d: await ownLock(body, ISH_WHO) };
        }
        async function ishSave(kind, items, defName, paid) {
            if (!items.length) { showMsg(paid ? '📤 내가 만든 것만 공유 파일로 저장할 수 있어요.' : '저장할 것이 없어요.'); return false; }
            const a = await shxAsk('📤 공유 파일로 저장', defName, '', false, '받은 사람의 앱에서 그 사람의 <b>새 1개</b>가 돼요 · 내 것은 그대로예요');
            if (!a) return false;
            shxDownload(await ishPack(kind, items, a.by), a.name);
            if (paid) showMsg(`📤 저장했어요.<br><span style="font-size:12px;color:#777;">내가 만들지 않은 것 ${paid}개는 빼고 저장했어요.</span>`);   // paid = 빠진 수
            return true;
        }
        /* 📤 스티커 종이들 (id = 종이 id) → 공용 포장에 넣을 것 { items, paid } : 남은 칸 · 수량만 · ✂️ 내가 만든 것만 (📤 공유 파일 · 🌈 스티커 공유 js/stickershare.js 같이) */
        async function ishStickerItems(ids) {
            const items = []; let paid = 0;
            for (const id of ids) {
                const r = await ownSheet(id); if (!r) continue;
                const s = r.s, fr = (r.e && r.e.from) || s.from; if (fr !== 'mine') { paid++; continue; }   // ✂️ 내가 만든 것만 (목록 칸의 from · 없으면 종이 파일의 from)
                const keep = (s.imgs || []).map((u, i) => [u, i]).filter(([u]) => u != null);
                const it = { k: s.k, nm: s.nm || '', ts: s.ts ? 1 : 0, baked: !!s.baked, imgs: keep.map(x => x[0]), x: s.x || {}, th: r.e.th || '' };
                if (Array.isArray(s.wh) && s.wh.length) it.wh = keep.map(x => s.wh[x[1]] || [0, 0]);
                if (s.b) it.b = s.b;
                if (s.q0) it.q0 = Math.max(1, s.q || 0);                          // 남은 수량만큼
                if (!it.imgs.length) continue;
                items.push(it);
            }
            return { items, paid };
        }
        async function ishSaveStickers(ids, defName) { const r = await ishStickerItems(ids); return ishSave('sticker', r.items, defName || '스티커', r.paid); }
        /* 📤 책상 소품 하나 (u) : 사진 넣은 그림째 */
        async function ishSaveDesk(u) {
            const o = DK.items.find(x => x.u === u); if (!o) return false;
            let from = 'basic', img = '';
            if (o.c) { try { const it = await dkUnseal(await collItem(dkColl(o.id), o.c)); if (it) { from = it.from || from; if (typeof it.img === 'string') img = it.img; } } catch (e) { console.warn(e); } }
            if (from !== 'mine') return ishSave('desk', [], '', 1);   // ✂️ 내가 만든 소품만 (지금은 만드는 소품이 없어서 늘 막혀요 · 버튼도 숨김)
            return ishSave('desk', [Object.assign({ id: o.id }, img ? { img } : {})], dkName(o));
        }
        /* 📤 인형극 하나 (show = js/puppet-data.js psPack) : ✂️ 공유받은 것은 안 돼요 (다른 것과 같게 · 도련 12-30) */
        function ishSavePlay(show, defName) { return show.from === 'share' ? ishSave('play', [], '', 1) : ishSave('play', [show], defName); }
        /* 📥 불러오기 */
        function ishPick() {
            const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json,application/json';
            inp.onchange = () => { const f = inp.files && inp.files[0]; if (f) ishImport(f); };
            inp.click();
        }
        async function ishImport(f) {
            let o = null;
            try { o = JSON.parse(await f.text()); } catch (e) {}
            return ishReceive(o);
        }
        /* 📥 공용 포장 받기 (📥 공유 파일 · 🌈 스티커 공유 js/stickershare.js 같이) → 받은 수 (못 받으면 0 · 알림은 여기서) */
        /* 🛡 받은 것 검사 (도련 12-23 점검 · 공용 포장 열쇠는 앱 안에 있어서 누구나 만들 수 있어요 → 받을 때 값을 모두 봐요) : 그림 = imgOk 모양만 · 종류 = 정해진 이름만 · 나머지 = 숫자 · 짧은 글 · 숫자 줄만 (하나라도 이상한 그림이면 그 스티커는 빼요) */
        const ISH_BAD = /["'<>\\`]/, ishStr = (v, n) => typeof v === 'string' && v.length <= n && !ISH_BAD.test(v) ? v : '';
        const ishVal = (v, d) => typeof v === 'number' ? (isFinite(v) ? v : undefined) : typeof v === 'boolean' ? v : typeof v === 'string' ? (ishStr(v, 80) || (v === '' ? '' : undefined))
            : Array.isArray(v) ? (v.length <= 16 && v.every(n => typeof n === 'number' && isFinite(n)) ? v.slice() : undefined) : v && typeof v === 'object' && d < 1 ? ishObj(v, d + 1) : undefined;
        function ishObj(o, d) { const r = {}; if (!o || typeof o !== 'object' || Array.isArray(o)) return r; Object.keys(o).slice(0, 30).forEach(k => { if (!/^[A-Za-z0-9_가-힣]{1,20}$/.test(k) || k === '__proto__' || k === 'constructor' || k === 'prototype') return; const v = ishVal(o[k], d || 0); if (v !== undefined) r[k] = v; }); return r; }
        function ishCleanSticker(it) {
            if (!it || typeof it.k !== 'string' || !(window.OWN_KIND && Object.prototype.hasOwnProperty.call(OWN_KIND, it.k)) || !Array.isArray(it.imgs) || !it.imgs.length || it.imgs.length > 150 || !it.imgs.every(imgOk)) return null;
            const wh = Array.isArray(it.wh) ? it.wh.slice(0, 150).map(p => Array.isArray(p) && p.length === 2 && p.every(n => typeof n === 'number' && isFinite(n) && n >= 0 && n < 1e5) ? p.slice() : [0, 0]) : undefined;
            return { k: it.k, nm: String(it.nm == null ? '' : it.nm).replace(/[<>"'`\\]/g, '').slice(0, 40), ts: !!it.ts, baked: !!it.baked, imgs: it.imgs.slice(), wh, x: ishObj(it.x), q0: typeof it.q0 === 'number' && isFinite(it.q0) && it.q0 >= 0 && it.q0 < 1e4 ? it.q0 : undefined, b: ishStr(it.b, 16) || undefined, th: imgOk(it.th) ? it.th : '' };
        }
        async function ishReceive(o, board, oid) {                         // board = 🌈 스티커 공유에서 받음 = 🛍 몇 번이고 (남이 올린 스티커 = 상품처럼 살 때마다 새 1개 · 도련 12-30) · 없으면 📤 파일 = 한 번만
            let body = null;
            if (!o || o.malang_share !== 1 || typeof o.d !== 'string') { showMsg('⚠ 말랑달콤 공유 파일이 아니에요.'); return 0; }
            try { body = await ownUnlock(o.d, ISH_WHO); } catch (e) { body = null; }
            if (!body || !body.t || !Array.isArray(body.items) || !ISH_NAME[body.kind]) { showMsg('⚠ 공유 파일이 깨졌어요.'); return 0; }
            const got = ishGot();
            if (!board && got.includes(body.t)) { showMsg('📥 이미 불러온 파일이에요.<br><span style="font-size:12px;color:#777;">같은 파일로는 한 번만 받을 수 있어요.</span>'); return -1; }   // -1 = 이미 받은 묶음
            let n = 0, skip = 0; const g = gaugeWait('📥 받은 것을 넣고 있어요');   // ⏳ 가운데 게이지 (js/util.js · 도련 11-30)
            try {
                if (body.kind === 'sticker') {
                    if (!window.ownMode || !ownMode()) { showMsg('🔐 로그인하거나 🏠 로그인 없이 다꾸할 때 받을 수 있어요.'); return 0; }
                    for (const it of body.items) {
                        const c = ishCleanSticker(it); if (!c) { skip++; continue; }
                        await ownTake({ k: c.k, from: 'share', oid, by: String(body.by || '').replace(/[<>"'`\\]/g, '').slice(0, 40), nm: c.nm, ts: c.ts, baked: c.baked, imgs: c.imgs, wh: c.wh, x: c.x, q0: c.q0, b: c.b, th: c.th, noTh: !c.th });
                        n++; g.set((n + skip) / body.items.length * 100);
                    }
                } else if (body.kind === 'desk') {
                    if (window.deskOwnReady) await deskOwnReady();                  // 💤 먼저 가진 소품 목록 (도련 11-07)
                    for (const it of body.items) { if (it && window.deskReceive && deskReceive(it.id, 'share', imgOk(it.img) ? it.img : '')) n++; else skip++; }
                } else if (body.kind === 'play') {
                    await jsNeed('puppet');                                     // 🎭 쓸 때 읽는 파일 (js/util.js JS_LAZY)
                    for (const it of body.items) { if (await psTake(it, String(body.by || ''))) n++; else skip++; }
                } else {
                    for (const it of body.items) { const r = it && window.gdGive ? gdGive(it.id, true, 'share') : 'no'; /* 같은 것이 있어도 하나 더 (도련 11-07) */ if (r === 'ok') n++; else skip++; }
                }
            } catch (e) { console.warn(e); showMsg('⚠ 받다가 멈췄어요.<br>' + (window.ownErrText ? ownErrText(e) : '')); if (!n) return 0; }   // 하나도 못 받았으면 = 파일을 다시 쓸 수 있게 (받은 번호에 안 적어요)
            finally { g.close(); }
            if (!board && (n || !skip)) { got.push(body.t); if (typeof prefSet === 'function') prefSet(ISH_GOT, ISH_GOT_L, got.slice(-ISH_GOT_MAX)); }   // 하나라도 받았으면 이 파일은 끝
            const where = body.kind === 'sticker' ? '✨ 스티커 → 서랍' : body.kind === 'desk' ? '📦 소품 보관함' : body.kind === 'play' ? '🎭 내 인형극' : '🗄️ 문구함';
            showMsg(n ? `📥 받았어요! ${ISH_NAME[body.kind]} ${n}개${body.by ? ` <small>(by ${String(body.by).replace(/[<>&]/g, '')})</small>` : ''}<br><span style="font-size:12px;color:#777;">${where}에 넣었어요${skip ? ` · 이미 있는 ${skip}개는 건너뛰었어요` : ''}</span>`
                : `받을 것이 없었어요${skip ? ` (이미 있는 ${skip}개)` : ''}.`);
            return n;
        }
        window.ishSaveStickers = ishSaveStickers; window.ishStickerItems = ishStickerItems; window.ishPack = ishPack; window.ishReceive = ishReceive; window.ishSaveDesk = ishSaveDesk; window.ishSavePlay = ishSavePlay; window.ishPick = ishPick; window.ishImport = ishImport;
