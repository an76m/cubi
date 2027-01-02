/* 말랑달콤 다이어리 - js/nation.js
   🇰🇷 외국에서 처음 여는 기기 = 흰 화면 (도련 2027-01-02) : 모든 쪽의 맨 앞 (제목 · 그림 · 로그인 창보다 먼저 · index.html · shop · 안내 쪽)
   쓰는 부품 : dash
   - 이 기기에 앱을 쓴 흔적이 있으면 = 아무것도 안 묻고 바로 열어요 (외국이어도 통과)
   - 흔적이 없으면 = 앱은 하나도 안 열고 빈 쪽 (blank.html) 에서 서버에 '우리나라예요?' 를 물어봐요 (도구/말랑달콤서버/member.js 'gate' · 구글 로그인은 안 봐요)
       우리나라 = 흔적을 남기고 열려던 쪽으로 · 외국 = 흰 화면 그대로 · 답이 없으면 = 흰 화면에서 3초마다 다시 물어봐요
   - 내 컴퓨터에서 여는 시험 (localhost · file) = 안 물어봐요 */
const MALANG_SERVER = 'https://malang-server.podcast20260131.workers.dev';   // 🌐 말랑달콤 서버 주소 한 곳 (편지 · 회원 · 건의 · 스티커 공유 · 모임터 · js/util.js srvFetch) · 상품 서버는 js/prod.js PROD_BASE
(function () {
    const IN = 'malang_in', TO = 'malang_to', me = document.currentScript;
    const has = k => { try { return !!localStorage.getItem(k); } catch (e) { return false; } };
    if (me.dataset.ask === undefined) {                                      // 앱 쪽
        if (!/^http/.test(location.protocol) || /^(localhost|127\.0\.0\.1)$/.test(location.hostname) || window.name === IN || [IN, 'gdrive_authed', 'malang_dev_mode', 'malang_code'].some(has)) return;   // 우리나라에서 연 적 · 로그인한 적 · 로그인 없이 쓴 적
        try { sessionStorage.setItem(TO, location.href); } catch (e) {}
        location.replace(new URL('../blank.html', me.src).href); document.write('<plaintext style="display:none">'); return;   // 뒤의 것 (제목 · 그림 · 코드) 은 하나도 안 읽어요
    }
    const go = () => {                                                       // 빈 쪽 : 우리나라
        try { localStorage.setItem(IN, '1'); } catch (e) {} if (!has(IN)) window.name = IN;   // 저장이 막힌 브라우저 = 이 창에서만 기억
        const home = new URL('./', location.href).href; let to = ''; try { to = sessionStorage.getItem(TO) || ''; sessionStorage.removeItem(TO); } catch (e) {}
        location.replace(to.startsWith(home) && !/blank\.html/.test(to) ? to : home);
    };
    const ask = () => {
        const c = new AbortController(), t = setTimeout(() => c.abort(), 6000);
        fetch(MALANG_SERVER + '/member', { method: 'POST', body: JSON.stringify({ action: 'gate' }), signal: c.signal }).then(r => r.json()).then(j => { clearTimeout(t); if (j && j.ok) go(); else if (!j || j.error !== 'abroad') throw 0; }).catch(() => setTimeout(ask, 3000));
    };
    ask();
})();
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['nation'] = true;
