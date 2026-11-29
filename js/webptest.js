/* 말랑달콤 다이어리 - js/webptest.js · 🧪 임시 시험 창 (도련 11-30 : 아이패드 사파리에서 WebP 굽기 프로그램(WASM) 시험 · 통과하면 이 파일 + index.html 한 줄을 지워요)
   로그인해서 다이어리가 열리면 (로그인 없이 이 브라우저로 열어도) 바로 한 번 떠요 → 순서대로 재고 ✅ / ❌ 를 보여 줘요
   ① 프로그램 받기 ② 투명 그림 굽기 (WebP 인지 · 예전 사파리 PNG 보다 작은지 · 걸린 시간) ③ 구운 그림을 캔버스에 다시 그려 읽기 ④ 원본과 얼마나 다른지 ⑤ 바로 굽기(스티커 자르기 쪽)도 WebP 인지 */
(function () {
    let shown = false;
    const gate = () => { const g = document.getElementById('driveGate'); return !g || getComputedStyle(g).display === 'none'; };
    const ready = () => typeof drive !== 'undefined' && (drive.token || drive.local) && gate() && window.IMGS && IMGS.webpLoad;
    if (navigator.webdriver && !window.__wtForce) return;                       // 🤖 자동 시험(Playwright)에선 안 떠요 (다른 시험을 가리지 않게 · tests/t_webpwasm.py 만 __wtForce)
    const iv = setInterval(() => { if (!shown && ready()) { shown = true; clearInterval(iv); setTimeout(run, 800); } }, 700);
    const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    const kb = n => (n * 3 / 4 / 1024).toFixed(1) + 'KB';                         // data URL 글자 수 → 대략 파일 크기
    function sample() {                                                          // 🎨 사진 같은 투명 스티커 (부드러운 그라데이션 · 체크무늬 · 반투명 테두리 · 잔 무늬)
        const W = 420, H = 380, c = mk(W, H), x = c.getContext('2d');
        x.save(); x.beginPath(); x.moveTo(210, 350); x.bezierCurveTo(-40, 180, 70, 10, 210, 110); x.bezierCurveTo(350, 10, 460, 180, 210, 350); x.closePath();
        x.shadowColor = 'rgba(255,255,255,1)'; x.shadowBlur = 18; x.fillStyle = '#fff'; x.fill(); x.shadowBlur = 0; x.clip();
        const g = x.createRadialGradient(160, 140, 10, 210, 200, 260); g.addColorStop(0, '#fff3f6'); g.addColorStop(.5, '#ff9fbd'); g.addColorStop(1, '#c65a86'); x.fillStyle = g; x.fillRect(0, 0, W, H);
        x.globalAlpha = .35; x.fillStyle = '#7fb6ff'; for (let i = 0; i < W; i += 28) { x.fillRect(i, 0, 14, H); x.fillRect(0, i, W, 14); } x.globalAlpha = 1; x.restore();
        const d = x.getImageData(0, 0, W, H); for (let i = 0; i < d.data.length; i += 4) { if (!d.data[i + 3]) continue; const n = (Math.random() - .5) * 8; d.data[i] += n; d.data[i + 1] += n; d.data[i + 2] += n; }
        x.putImageData(d, 0, 0);
        x.font = 'bold 54px sans-serif'; x.textAlign = 'center'; x.lineWidth = 6; x.strokeStyle = '#fff'; x.strokeText('말랑', 210, 225); x.fillStyle = '#5b3f4a'; x.fillText('말랑', 210, 225);
        return c;
    }
    async function run() {
        const box = document.createElement('div');
        box.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:rgba(40,25,40,.55);display:flex;align-items:center;justify-content:center;font-family:sans-serif';
        box.innerHTML = `<div style="background:#fff;border-radius:18px;padding:18px 20px;width:min(560px,92vw);max-height:90vh;overflow:auto;color:#4a3a42;box-shadow:0 10px 40px rgba(0,0,0,.3)">
            <h3 style="margin:0 0 6px;color:#e0457b">🧪 WebP 굽기 시험 (임시)</h3><p style="margin:0 0 10px;font-size:12px;color:#8a7a82">${navigator.userAgent.replace(/[<>]/g, '')}</p>
            <ol id="wtL" style="padding-left:20px;line-height:1.7;font-size:14px;margin:0"></ol><div id="wtP" style="display:flex;gap:10px;margin-top:10px;flex-wrap:wrap"></div>
            <h2 id="wtR" style="margin:12px 0 8px;font-size:20px">재는 중…</h2><button id="wtX" type="button" style="border:0;border-radius:12px;background:#ff8fab;color:#fff;font-size:16px;padding:9px 20px">닫기</button></div>`;
        document.body.appendChild(box); box.querySelector('#wtX').onclick = () => box.remove();
        const L = box.querySelector('#wtL'), ok = [];
        const say = (good, t) => { ok.push(good); const li = document.createElement('li'); li.innerHTML = (good ? '✅ ' : '❌ ') + t; L.appendChild(li); };
        const show = (lab, u) => { const d = document.createElement('div'); d.style.cssText = 'font-size:12px;text-align:center'; d.innerHTML = `<div style="background:repeating-conic-gradient(#ddd 0 25%,#fff 0 50%) 0 0/16px 16px;border:1px solid #ccc;padding:4px"><img src="${u}" style="width:200px;display:block"></div>${lab}`; box.querySelector('#wtP').appendChild(d); };
        try {
            let t = performance.now(); const M = await IMGS.webpLoad(); const tl = performance.now() - t;
            say(!!M, `프로그램 받기 : ${M ? '됐어요' : '못 받았어요'} (${(tl / 1000).toFixed(2)}초)`);
            const c = sample(), png = c.toDataURL('image/png');
            t = performance.now(); const r = await imgBakeBest(c); const tb = performance.now() - t;
            say(r.how === 'webp' || /^data:image\/webp/.test(r.url), `투명 그림 굽기 = ${r.how} · ${kb(r.url.length)} (예전 사파리 PNG ${kb(png.length)}) · ${(tb / 1000).toFixed(2)}초`);
            say(r.url.length < png.length, `예전보다 작아요 : ${Math.round((1 - r.url.length / png.length) * 100)}% 작아짐`);
            let read = false, loss = 100;
            try { const im = new Image(); im.src = r.url; await im.decode(); const k = mk(c.width, c.height), kx = k.getContext('2d'); kx.drawImage(im, 0, 0); kx.getImageData(0, 0, 1, 1); read = true; loss = await IMGS.loss(c, r.url); } catch (e) { console.warn('🧪', e); }
            say(read, `구운 그림을 캔버스에 다시 그려 읽기 : ${read ? '돼요' : '막혀요'}`);
            say(read && loss <= IMGS.LOSS_MAX, `원본과 다른 점 : ${loss.toFixed(1)}% (허용 ${IMGS.LOSS_MAX}% 이하)`);
            const q = imgBake(c);
            say(/^data:image\/webp/.test(q), `바로 굽기 (스티커 자르기 쪽) = ${q.slice(11, q.indexOf(';'))} · ${kb(q.length)}`);
            show('원본', png); show('구운 것 (' + r.how + ')', r.url);
        } catch (e) { say(false, '멈췄어요 : ' + String(e && e.message || e).replace(/[<>]/g, '')); }
        const all = ok.every(Boolean); const R = box.querySelector('#wtR'); R.textContent = all ? '✅ 통과' : '❌ 실패 (화면을 찍어서 보여 주세요)'; R.style.color = all ? '#2a9d5c' : '#d33';
    }
})();
