/* 말랑달콤 다이어리 - js/vault.js
   🔐 암호 보관 : 출석 · 화분 기록을 알아볼 수 없게
   쓰는 부품 : drvkey */

        const VAULT_SALT = 'mL4q!z9Rw2';
        function vaultHash(t) { return (fnv32(t) >>> 0).toString(36).padStart(7, '0').slice(-7); }   // 🔢 js/util.js fnv32
        function vaultMix(bytes) {
            let s = parseInt(vaultHash(VAULT_SALT), 36) || 1;
            return bytes.map(b => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return b ^ (s & 255); });
        }
        function vaultSeal(obj) {
            const bytes = vaultMix(Array.from(new TextEncoder().encode(JSON.stringify(obj))));
            const b64 = btoa(String.fromCharCode.apply(null, bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
            return vaultHash(VAULT_SALT + b64) + b64;
        }
        function vaultOpen(text) {
            if (typeof text !== 'string' || text.length < 8) return null;
            const chk = text.slice(0, 7), b64 = text.slice(7);
            if (vaultHash(VAULT_SALT + b64) !== chk) return null;                     // 누가 고쳤어요 → 버리기
            try {
                const bin = atob(b64.replace(/-/g, '+').replace(/_/g, '/'));
                const bytes = vaultMix(Array.from(bin, c => c.charCodeAt(0)));
                return JSON.parse(new TextDecoder().decode(new Uint8Array(bytes)));
            } catch (e) { return null; }
        }
        /* 읽기 · 쓰기 (로그인 → 드라이브 설정 / 게스트 → 이 기기) */
        function vaultGet(key, sync) {
            try { const raw = sync ? store.getItem(key) : drive.guest ? localStorage.getItem(key) : null; /* 고르기 전엔 브라우저 옛 기억을 안 읽어요 */ return raw ? vaultOpen(JSON.parse(raw)) : null; } catch (e) { return null; }
        }
        function vaultPut(key, obj, sync) {
            const t = JSON.stringify(vaultSeal(obj));
            try { if (sync) store.setItem(key, t); else if (drive.guest) localStorage.setItem(key, t); } catch (e) {}
        }

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['vault'] = true;
