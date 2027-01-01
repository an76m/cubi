/* 말랑달콤 다이어리 - js/dystate.js
   🗂 권마다 상태 : 집게 · 구멍 · 링 · 꺼낸 종이를 그 권 폴더 / 상태.json 하나에
   쓰는 부품 : 저장 js/drive.js (store · STATE_KEY_RE) · 지금 권 js/dypage.js (dkType · dkMap)
   쓰는 곳 : js/clip.js · js/punch.js · js/bdring.js · js/bdfree.js (bsGet · bsSet) */

        /* 📕 권마다 상태 : diary_binder · diary_free · diary_holes { 권 : { 쪽 번호 : … } } · 📎 diary_clips { 권 : { 색 : 자리 } }
           💾 저장 = 그 권 폴더 / 상태.json 하나에 그 권 몫만 (키 'dys_<권 폴더 id>' · js/drvname.js STATE_KEY_RE) · 펼칠 때 그 권 것만 읽어요 · 버리면 폴더째 같이
           부르는 곳은 예전 모양 그대로 (bsGet · bsSet = 지금 권만 담은 { 권 : 값 }) · 게스트 = 이 기기 */
        const BS_LOCAL = { diary_clips: 'malang_diary_clips', diary_holes: 'malang_diary_holes', diary_free: 'malang_diary_free', diary_binder: 'malang_diary_binder' };
        const bsCloud = () => typeof drive !== 'undefined' && drive.ready && !drive.guest;
        function bsFid(b, make) {                                              // 권 → 그 권 폴더 id ('dk…')
            if (!b || b === DY_DEF) return '';
            const m = dkMap(); if (m[b]) return m[b];
            return make && typeof dyNow === 'function' && dyNow().id === b ? dkId(true) || '' : '';
        }
        const bsWait = new Set();
        function bsRead(f) {
            const k = 'dys_' + f;
            if (bsCloud() && drive.newbie && !drive.loadedDays.has(k)) drive.loadedDays.add(k);   // 🆕 처음 온 다꾸러 = 아직 상태가 없어요 (찾지 않아요)
            if (bsCloud() && !drive.loadedDays.has(k) && !bsWait.has(k) && typeof ensureKeyLoaded === 'function') { bsWait.add(k); ensureKeyLoaded(k).then(ok => { bsWait.delete(k); if (ok) bsLoaded(); }); }   // 💤 처음 볼 때 그 권 상태.json 을 읽고 다시 그려요
            try { const v = JSON.parse(store.getItem(k) || 'null'); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; }
        }
        function bsGet(K) {
            if (!bsCloud()) return prefGet(K, BS_LOCAL[K]) || {};
            const out = {};
            [bdBook(), typeof dyNow === 'function' ? (dyNow() || {}).id : ''].forEach(b => { const f = bsFid(b); if (f && !(b in out)) { const v = bsRead(f)[K]; if (v != null) out[b] = v; } });
            return out;
        }
        function bsSet(K, m) {
            if (!bsCloud()) { prefSet(K, BS_LOCAL[K], m); return; }
            Object.keys(m || {}).forEach(b => {
                const f = bsFid(b, true); if (!f) return;
                const o = Object.assign({}, bsRead(f)); if (JSON.stringify(o[K]) === JSON.stringify(m[b])) return;
                o[K] = m[b]; store.setItem('dys_' + f, JSON.stringify(o));
            });
        }
        function bsLoaded() { try { if (typeof gdSync === 'function') gdSync(); if (typeof gdHoleSync === 'function') gdHoleSync(); if (typeof bdSync === 'function') bdSync(); } catch (e) { console.warn('📔 상태 다시 그리기', e); } }

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['dystate'] = true;
