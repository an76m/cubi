/* 말랑달콤 다이어리 - js/ipadtest.js · 🧪 임시 시험 창 (도련 11-30 : 아이패드 사파리에서 ② CSS 그대로 svg 안에 · ③ 짧은 svg 주소 시험 · 통과하면 이 파일 + index.html 한 줄을 지워요)
   로그인해서 다이어리가 열리면 (로그인 없이 이 브라우저로 열어도) 바로 한 번 떠요 → 순서대로 재고 ✅ / ❌ 를 보여 줘요
   ① 짧은 svg 주소 (한글 · 띄어쓰기 · < > 그대로) 가 열리고 캔버스에서 읽혀요 ② CSS 그대로 든 svg 가 그려져요 ③ 그 svg 를 캔버스에 그려 읽을 수 있어요 (자르기 · 떼기 · 미리보기가 써요)
   ④ 씰 하얀 테두리(svg 필터)로 감싸도 그려져요 ⑤ 그림으로 바꾸기(toDataURL)도 돼요 ⑥ 👀 눈으로 : 오른쪽 상자가 움직이나요 */
(function () {
    let shown = false;
    const gate = () => { const g = document.getElementById('driveGate'); return !g || getComputedStyle(g).display === 'none'; };
    const ready = () => typeof drive !== 'undefined' && (drive.token || drive.local) && gate() && window.CB && CB.foOf;
    if (navigator.webdriver && !window.__wtForce) return;                       // 🤖 자동 시험(Playwright)에선 안 떠요 (tests/t_ipadcss.py 만 __wtForce)
    const iv = setInterval(() => { if (!shown && ready()) { shown = true; clearInterval(iv); setTimeout(run, 800); } }, 700);
    const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    const load = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('안 열려요')); i.src = u; });
    const ink = (im, w, h) => { const c = mk(w, h), x = c.getContext('2d'); x.drawImage(im, 0, 0, w, h); const d = x.getImageData(0, 0, w, h).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 20) n++; return { n, c }; };
    async function run() {
        const box = document.createElement('div');
        box.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:rgba(40,25,40,.55);display:flex;align-items:center;justify-content:center;font-family:sans-serif';
        box.innerHTML = `<div style="background:#fff;border-radius:18px;padding:18px 20px;width:min(580px,92vw);max-height:90vh;overflow:auto;color:#4a3a42;box-shadow:0 10px 40px rgba(0,0,0,.3)">
            <h3 style="margin:0 0 6px;color:#e0457b">🧪 CSS · SVG 시험 (임시)</h3><p style="margin:0 0 10px;font-size:12px;color:#8a7a82">${navigator.userAgent.replace(/[<>]/g, '')}</p>
            <ol id="itL" style="padding-left:20px;line-height:1.7;font-size:14px;margin:0"></ol><div id="itP" style="display:flex;gap:10px;margin-top:10px;flex-wrap:wrap;align-items:flex-end"></div>
            <h2 id="itR" style="margin:12px 0 8px;font-size:20px">재는 중…</h2><button id="itX" type="button" style="border:0;border-radius:12px;background:#ff8fab;color:#fff;font-size:16px;padding:9px 20px">닫기</button></div>`;
        document.body.appendChild(box); box.querySelector('#itX').onclick = () => box.remove();
        const L0 = box.querySelector('#itL'), ok = [];
        const say = (good, t) => { ok.push(good); const li = document.createElement('li'); li.innerHTML = (good ? '✅ ' : '❌ ') + t; L0.appendChild(li); };
        const show = (lab, u, w) => { const d = document.createElement('div'); d.style.cssText = 'font-size:12px;text-align:center'; d.innerHTML = `<div style="background:repeating-conic-gradient(#ddd 0 25%,#fff 0 50%) 0 0/16px 16px;border:1px solid #ccc;padding:4px"><img src="${u}" style="width:${w}px;display:block"></div>${lab}`; box.querySelector('#itP').appendChild(d); };
        try {
            // ① 짧은 svg 주소
            const s1 = svgData('<svg xmlns="http://www.w3.org/2000/svg" width="120" height="60"><rect x="4" y="4" width="112" height="52" rx="14" fill="#ffb3c9" stroke="#5b3f4a" stroke-width="3"/><text x="60" y="38" font-size="20" text-anchor="middle" fill="#5b3f4a" font-family="\'Gowun Dodum\', sans-serif">말랑 &amp; 달콤 #1</text></svg>');
            let a = false; try { const im = await load(s1); a = ink(im, 120, 60).n > 1000; } catch (e) { }
            say(a, `짧은 svg 주소 (한글 · 띄어쓰기 · &lt; &gt; 그대로) 가 열리고 읽혀요`);
            show('① 짧은 주소', s1, 120);
            // ② CSS 그대로 든 svg (그림판이 저장하는 모양 · 글 · 그라데이션 · 흐림 · 움직임)
            const L = { blocks: ['linear-gradient', 'border-radius', 'shadow', 'animation'].map(t => CB.fresh(t)), text: '말랑', kids: [], pb: [], pa: [], pfl: [], pfn: [], cls: {} };
            const W = 180, H = 120, F = await CB.foOf(L, W, H, { cls: 'cbxT', live: true }), SW = 360, SH = 260, ax = 90 - F.M, ay = 70 - F.M;
            const art = `<g transform="translate(${ax} ${ay})">${F.fo}</g>`;
            const s2 = svgData(`<svg xmlns="http://www.w3.org/2000/svg" width="${SW}" height="${SH}" viewBox="0 0 ${SW} ${SH}">${art}</svg>`);
            let im2 = null; try { im2 = await load(s2); } catch (e) { }
            say(!!(im2 && im2.naturalWidth), `CSS 그대로 든 svg 가 열려요 (${(s2.length / 1024).toFixed(1)}KB)`);
            let rd = false, n2 = 0; if (im2) { try { await new Promise(r => setTimeout(r, 300)); n2 = ink(im2, SW, SH).n; rd = true; } catch (e) { } }
            say(rd, `그 svg 를 캔버스에 그려 읽기 : ${rd ? '돼요' : '막혀요 (자르기 · 떼기가 안 돼요)'}`);
            say(rd && n2 > 2000, `그려진 모습이 있어요 (색 있는 점 ${n2}개)`);
            // ④ 씰 하얀 테두리로 감싸기
            const s3 = svgData(`<svg xmlns="http://www.w3.org/2000/svg" width="${SW}" height="${SH}" viewBox="0 0 ${SW} ${SH}"><defs><filter id="mseal" filterUnits="userSpaceOnUse" x="0" y="0" width="${SW}" height="${SH}"><feMorphology in="SourceAlpha" operator="dilate" radius="14" result="r0"/><feFlood flood-color="#fff"/><feComposite in2="r0" operator="in" result="o"/><feMerge><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><g filter="url(#mseal)">${art}</g></svg>`);
            let n3 = 0, r3 = false; try { const im3 = await load(s3); await new Promise(r => setTimeout(r, 300)); n3 = ink(im3, SW, SH).n; r3 = true; } catch (e) { }
            say(r3 && n3 > n2, `씰 하얀 테두리로 감싸도 그려져요 (점 ${n3}개 · 테두리만큼 늘어요)`);
            // ⑤ 그림으로 바꾸기
            let td = false; if (im2) { try { const c = mk(SW, SH); c.getContext('2d').drawImage(im2, 0, 0); td = c.toDataURL('image/png').length > 1000; } catch (e) { } }
            say(td, `그림으로 바꾸기 (미리보기 · 썸네일) : ${td ? '돼요' : '막혀요'}`);
            show('② CSS 그대로', s2, 200); show('④ 씰 테두리', s3, 200);
            const li = document.createElement('li'); li.innerHTML = '👀 <b>눈으로 :</b> 아래 ② · ④ 상자가 <b>움직이면</b> 움직임도 돼요 (사진으로 알려 주세요)'; L0.appendChild(li);
        } catch (e) { say(false, '멈췄어요 : ' + String(e && e.message || e).replace(/[<>]/g, '')); }
        const all = ok.every(Boolean); const R = box.querySelector('#itR'); R.textContent = all ? '✅ 통과' : '❌ 실패 (화면을 찍어서 보여 주세요)'; R.style.color = all ? '#2a9d5c' : '#d33';
    }
})();
