/* 말랑달콤 다이어리 - js/dyfirst.js
   🎁 처음 온 다꾸러의 다이어리 : 가진 권 목록을 시작하고, 상품공방 '처음받기' 다이어리가 떠오르게 해요
   쓰는 부품 : dybox · dymaker · dyown · dyrescue · deskgift · diag · drive
   선물 권을 만드는 곳 = js/dymaker.js dmkStarter (책상 첫 준비 때) · 다 버린 사람에게는 다시 주지 않아요 */

        function dyFirst() {                                                   // 드라이브를 읽은 뒤마다 (js/drvload.js applyLoadedData)
            if (!dyoHas() && !window.PROD_OFF) {                               // 🛟 상품 서버가 없으면 쉬어요
                const again = drive.ready && !drive.guest && !drive.newbie && giftGiven();
                dyoSet([], again);                                             // 이미 선물을 받은 사람 = 빈 목록 (메모리에만)
                if (!again) {
                    const g = DY_TYPES.filter(p => p.gift);
                    diag('dygift', { pg: g.map(p => `${p.id} ${p.g} ${p.n} ${p.mm}`) });
                    window.dkGiftFloat = g.length ? 'pg' : '';                 // 🎈 선물 권이 만들어지면 그 권이 떠올라요 (js/deskfly.js deskLoginShow)
                    /* ⚡ 처음 온 사람 = 다이어리부터 바로 (도련 2027-01-01 '기본 다이어리가 10초쯤 뒤에 떠') : 다른 선물을 드라이브에 다 넣을 때까지 기다리지 않아요 · 저장은 선물 차례 때 (js/dymaker.js dmkStarter) */
                    if (g.length && window.dmkStarterNow) { const id = dmkStarterNow(); if (id) { window.dkGiftFloat = undefined; dySet(id); } }
                }
            }
            if (drive.ready && !drive.guest && !drive.newbie && giftGiven() && (drive.chunks && drive.keyNone && drive.keyNone.has('dyown') || dyListBad())) dyRescue();   // 🛟 목록이 없거나 · 못 열면 이름표로 다시 (js/dyrescue.js)
            dyPaint();
            if (window.dyRender) dyRender();
        }
        window.dyFirst = dyFirst;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['dyfirst'] = true;
