/* 말랑달콤 다이어리 - js/pref.js
   💾 설정 하나 읽기 · 쓰기 : 닉네임 · 쓰는 손 포함
   쓰는 부품 : drive */

        /* 💾 설정 하나 읽기 · 쓰기 (도련 10-30 · '드라이브가 기준 · localStorage 는 게스트 · 기기 설정만')
           - 로그인 = 드라이브(설정.json · 배치.json …)만 · 브라우저에는 사본을 남기지 않아요 (드라이브를 지워도 옛 기억이 되살아나던 것)
           - 게스트 = 이 기기 브라우저만 · 로그인 · 게스트를 고르기 전에는 처음 값 (읽은 뒤 applyLoadedData 가 다시 그려요)
           - 앱이 갑자기 꺼져 못 올린 것은 따로 (gdrive_pending_backup · 계정 확인 · 올리면 지움) */
        function prefGet(key, local) {
            if (window.SHOP_TRY && SHOP_TRY.on.size && SHOP_TRY.mem.has('p:' + key)) return JSON.parse(JSON.stringify(SHOP_TRY.mem.get('p:' + key)));   // 🏪 시연 중 = 메모리 (js/util.js)
            if (window.SHOP_TRY && SHOP_TRY.desk && SHOP_DESK.test(key)) return null;   // 🏪 빈 책상 = 내 책상 · 내 다이어리 것은 안 보여요 (새로 생기는 책상 설정도 저절로)
            let v = null;
            if (drive.ready && !drive.guest) { try { v = store.getItem(key); } catch (e) {} }
            else if (drive.guest) { try { v = localStorage.getItem(local); } catch (e) {} }
            if (v === null) return null;
            try { return JSON.parse(v); } catch (e) { return v; }
        }
        function prefSet(key, local, val) {
            if (window.shopTryOn && shopTryOn()) { SHOP_TRY.mem.set('p:' + key, val == null ? null : JSON.parse(JSON.stringify(val))); return; }   // 🏪 시연 중 = 메모리에만 (닫으면 지워져요)
            const t = JSON.stringify(val);
            try { if (drive.ready && !drive.guest) store.setItem(key, t); } catch (e) {}
            if (drive.guest) try { localStorage.setItem(local, t); } catch (e) {}
        }
        /* 🪪 주민증 닉네임 (도련 12-09 · js/resident.js) : 서버 이름을 기억만 해요 (js/fbase.js 가 들어올 때마다 맞춰요) · 만든 사람 칸 · 광장 · 명예의 전당이 이 이름 */
        const NICK_KEY = 'diary_id_nick', NICK_LOCAL = 'malang_id_nick';
        function nickGet() { const v = prefGet(NICK_KEY, NICK_LOCAL); return typeof v === 'string' ? v : ''; }
        function nickSet(v) { v = String(v || ''); if (v !== nickGet()) prefSet(NICK_KEY, NICK_LOCAL, v); }
        /* ✋ 쓰는 손 (도련 · 10-17) : 왼손 · 오른손 중 골라요 → 필기구 · 핀셋 · 🗑 삭제 · 스티커 칼이 그쪽 손에 든 모양으로 누워요 (끝 = 손끝은 그대로)
           저장: 설정.json 'diary_hand' ('left' | 'right') · 게스트는 이 기기 'malang_hand' */
        const HAND_KEY = 'diary_hand', HAND_LOCAL = 'malang_hand';
        let handL = null;
        function handLeft() { if (handL === null) handL = prefGet(HAND_KEY, HAND_LOCAL) === 'left'; return handL; }
        const handFlip = () => handLeft() ? ' scaleX(-1)' : '';                // 도구 끝을 기준으로 좌우를 뒤집어요
        function handSet(v) { prefSet(HAND_KEY, HAND_LOCAL, v === 'left' ? 'left' : 'right'); handL = v === 'left'; handRender(); }
        function handLoad() { handL = null; handRender(); }
        function handRender() { const l = handLeft(); document.querySelectorAll('#handPick [data-v]').forEach(b => b.classList.toggle('on', (b.dataset.v === 'left') === l)); }

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['pref'] = true;
