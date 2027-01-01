/* 말랑달콤 다이어리 - js/diag.js
   🩺 오류 기록 : 저장 · 읽기가 안 됐을 때 이 기기에 남기는 쪽지
   쓰는 부품 : 없음 */

        /* =====================================================================
           🧾 문제 기록 (도련 11-06 · 마테 목록이 사라졌을 때 원인을 알 수 없어서) : 파일을 지우거나 · 휴지통에 넣거나 · 폴더를 만들고 합치거나 · 되살릴 때마다 한 줄
           - 저장 : 이 기기 브라우저 (localStorage 'malang_diag_q' · 400줄까지) 만 · 드라이브 파일 (예전 말랑달콤 / 설정 / _문제기록.json) 은 만들지 않아요 (도련 11-19 · 1317 영구삭제)
           - 보기 : 💻 📊 백엔드 상황판 → 🧾 기록 탭 (📋 복사 → Claude 에게 붙여 넣기)
           - 일기 · 스티커 내용 · 계정은 적지 않아요 (언제 · 어느 기기 · 무엇을 · 어떤 파일 이름 · 번호 · 누가 불렀는지만)
           ===================================================================== */
        const DIAG_MAX = 400, DIAG_LS = 'malang_diag_q', DIAG = { q: [] };
        try { const L = JSON.parse(localStorage.getItem(DIAG_LS) || '[]'); if (Array.isArray(L)) DIAG.q = L.slice(-DIAG_MAX).map(r => { delete r.up; return r; }); } catch (e) {}
        const diagKeep = () => lsSet(DIAG_LS, DIAG.q.slice(-DIAG_MAX));
        const diagDev = devId();
        const diagVer = () => { try { return (document.querySelector('meta[name="app-version"]') || {}).content || ''; } catch (e) { return ''; } };   // 앱 버전 (파일 ?v= 는 지문이라 meta 로 · 1442)
        function diagWho() {                                                     // 누가 불렀는지 (함수 이름 두 개)
            const L = String(new Error().stack || '').split('\n').slice(1).map(l => (/at (?:async )?([\w$.]+) /.exec(l) || [])[1]).filter(n => n && !/^(diag|diagWho|driveKill|ownFileKill|Object\.|Promise|new |eval|async$)/.test(n));
            return L.slice(0, 2).join('<');
        }
        function diag(e, o) {
            try {
                const r = Object.assign({ t: new Date().toISOString(), d: diagDev, v: diagVer(), e }, o || {});
                if (!r.who && e !== 'start') r.who = diagWho();
                DIAG.q.push(r); if (DIAG.q.length > DIAG_MAX) DIAG.q.splice(0, DIAG.q.length - DIAG_MAX); diagKeep();
                console.info('🧾', e, o || '');
            } catch (x) {}
        }
        async function diagRead() { return DIAG.q.map(r => Object.assign({}, r)).sort((a, b) => (a.t < b.t ? -1 : 1)); }   // 보기 = 이 기기 기록
        window.diag = diag; window.diagRead = diagRead; window.diagWho = diagWho; window.diagDev = diagDev; window.diagVer = diagVer;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['diag'] = true;
