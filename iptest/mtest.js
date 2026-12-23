/* 말랑달콤 다이어리 - iptest/mtest.js · 🧪 아이패드 시험 8 (도련 12-24 '⚡ 모션 테스트 진행해줘' · 끝나면 이 폴더 · index.html 마지막 줄 지워요)
   - 🎬 모션 예시 12개 (iptest/mo.json) : 모션 칸 한 장면 그리기 ms = ⚡ 셰이더 (512 · 1024 · 30장면) ↔ 예전 캔버스 (10장면)
   - 📔 다이어리 ⚡ 모션 스티커 1 · 3 · 6 · 12장 한 번 그리기 ms · 🌡 6장 20초 틀기 (처음 ↔ 마지막 5초)
   - 결과 = 서버 /tl 로 보내요 (관리센터 → 다운로드\말랑달콤\시험기록) · 못 보내면 📋 복사 */
(function () {
const RUN = 8, KEY = 'mt_8', wait = ms => new Promise(r => setTimeout(r, ms)), now = () => performance.now(), R1 = v => Math.round(v * 10) / 10;
const out = [], log = s => { out.push(s); const p = document.getElementById('mtOut'); if (p) p.textContent = out.join('\n'); };
async function go() {
  for (let i = 0; i < 60 && !(window.jsNeed && document.body); i++) await wait(500);
  const bt = document.createElement('button'); bt.textContent = '🧪 시험 ' + RUN; bt.style.cssText = 'position:fixed;z-index:2147483647;right:12px;top:45%;font:700 15px sans-serif;padding:10px 14px;border-radius:12px;border:2px solid #c2457a;background:#fff;color:#c2457a';
  document.body.appendChild(bt); await new Promise(r => bt.onclick = r); bt.remove();
  const box = document.createElement('div'); box.style.cssText = 'position:fixed;z-index:2147483647;left:5%;top:5%;width:90%;height:88%;background:#fff;border:3px solid #c2457a;border-radius:14px;padding:12px;box-sizing:border-box;display:flex;flex-direction:column;gap:8px;font:13px sans-serif';
  box.innerHTML = '<b style="font-size:17px">🧪 시험 ' + RUN + ' · ⚡ 모션</b><div id="mtSay">준비 중…</div><pre id="mtOut" style="flex:1;overflow:auto;white-space:pre-wrap;background:#fff7fa;border-radius:10px;padding:8px;margin:0"></pre><div style="display:flex;gap:8px"><button id="mtCopy" style="flex:1;padding:12px;font:700 15px sans-serif;border-radius:10px;border:0;background:#ff6f91;color:#fff">📋 결과 복사</button><button id="mtX" style="padding:12px;font:700 15px sans-serif;border-radius:10px;border:2px solid #ccc;background:#fff">닫기</button></div>';
  document.body.appendChild(box); const say = s => { box.querySelector('#mtSay').textContent = s; };
  box.querySelector('#mtX').onclick = () => box.remove();
  box.querySelector('#mtCopy').onclick = async () => { const t = out.join('\n'); try { await navigator.clipboard.writeText(t); say('📋 복사했어요 · 채팅에 붙여 넣어 주세요'); } catch (e) { const ta = document.createElement('textarea'); ta.value = t; box.appendChild(ta); ta.select(); try { document.execCommand('copy'); say('📋 복사했어요'); } catch (e2) { say('복사가 안 돼요 · 화면을 찍어 주세요'); } ta.remove(); } };
  try {
    log('시험 ' + RUN + ' · 기기 = ' + navigator.userAgent);
    await jsNeed('paint'); await jsNeed('motion'); const K = window.ShapeKit, G = window.GlShape;
    if (!window.moApp || !window.moApp.render) { const had = document.getElementById('moRoot'), KEEP = ['ppMoPics', 'ppShapeList'].map(k => [k, window[k]]); KEEP.forEach(([k]) => { window[k] = () => []; }); try { window.moBoot(document.body); } finally { KEEP.forEach(([k, f]) => { window[k] = f; }); } const R = document.getElementById('moRoot'); if (R && !had) R.hidden = true; }   // 그림판이 닫혀 있어도 그리기 엔진만
    const A = window.moApp, MO = await fetch('iptest/mo.json?v=1').then(r => r.json());
    const GM = window.GlMotion; if (!GM || !GM.ok()) throw new Error('⚡ 셰이더가 안 돼요');
    const sink = document.createElement('canvas'); sink.width = sink.height = 4; const sx = sink.getContext('2d'), done = c => { sx.drawImage(c, 0, 0, 4, 4); sx.getImageData(0, 0, 1, 1); };   // 그래픽 칩이 다 그릴 때까지 기다려요
    const av = a => a.reduce((s, v) => s + v, 0) / a.length, mx = a => Math.max(...a);
    log('\n🎬 모션 칸 한 장면 그리기 · 30장면 · ms (⚡ 셰이더 ↔ 예전 캔버스)');
    log('예시 | 층 | ⚡ 512 평균 | ⚡ 512 가장 느림 | ⚡ 1024 평균 | 예전 512 평균 | 예전 1024 평균');
    let T = [0, 0, 0, 0];
    for (const [k, P] of MO) { say('모션 ' + k); await wait(30);
      const dur = P.dur || 2, lay = [...new Set(P.layers.map(l => l.type))].join(','), m = { g5: [], g10: [], c5: [], c10: [] };
      done(GM.render(P, 0, 512));
      for (let i = 0; i < 30; i++) { let t0 = now(); done(GM.render(P, dur * i / 30, 512)); m.g5.push(now() - t0); t0 = now(); done(GM.render(P, dur * i / 30, 1024)); m.g10.push(now() - t0); }
      Object.defineProperty(window, 'GlMotion', { configurable: true, value: null });
      try { for (let i = 0; i < 10; i++) { let t0 = now(); done(A.render(P, dur * i / 10, 512)); m.c5.push(now() - t0); t0 = now(); done(A.render(P, dur * i / 10, 1024)); m.c10.push(now() - t0); } } finally { Object.defineProperty(window, 'GlMotion', { configurable: true, writable: true, value: GM }); }
      T[0] += av(m.g5); T[1] += av(m.g10); T[2] += av(m.c5); T[3] += av(m.c10);
      log(`${k} | ${lay} | ${R1(av(m.g5))} | ${R1(mx(m.g5))} | ${R1(av(m.g10))} | ${R1(av(m.c5))} | ${R1(av(m.c10))}`); }
    log(`합계 평균 | | ${R1(T[0])} | | ${R1(T[1])} | ${R1(T[2])} | ${R1(T[3])}`);
    /* 📔 다이어리 = ⚡ 모션 스티커 여러 장 (같은 판에 차례로 · 1초 30장 목표 = 33ms) */
    const mk = P => 'data:image/svg+xml,' + encodeURIComponent(`<svg data-gm="${JSON.stringify({ v: 1, W: 700, H: 1000, E: { r: 14, c: '#ffffff' }, L: [{ m: P }] }).replace(/"/g, '`')}" xmlns="http://www.w3.org/2000/svg" width="420" height="600" viewBox="0 0 700 1000"></svg>`);
    const X = MO.map(([k, P]) => GM.parse(mk(P))).filter(Boolean); for (const x of X) await GM.need(x);
    log('\n📔 다이어리 스티커 (⚡ 모션 · 한 장 300 × 430 · 붙인 장수마다 한 번 그리는 데 ms · 60번)');
    log('장수 | 평균 | 가장 느림 | 33ms 넘음');
    for (const n of [1, 3, 6, 12]) { say('스티커 ' + n + '장'); await wait(30); const a = [];
      for (let f = 0; f < 60; f++) { const t0 = now(); for (let i = 0; i < n; i++) done(GM.paint(X[i % X.length], f / 30 + i * .1, 300, 430)); a.push(now() - t0); }
      log(`${n} | ${R1(av(a))} | ${R1(mx(a))} | ${a.filter(v => v > 33).length}`); }
    log('\n🌡 오래 틀기 = 스티커 6장 · 20초 (뜨거워지면 느려져요 · 처음 5초 ↔ 마지막 5초)');
    { say('🌡 20초 · 그대로 두세요'); const a = [], t00 = now(); let f = 0;
      while (now() - t00 < 20000) { const t0 = now(); for (let i = 0; i < 6; i++) done(GM.paint(X[i], f / 30 + i * .1, 300, 430)); a.push([now() - t00, now() - t0]); f++; await new Promise(r => requestAnimationFrame(r)); }
      const A5 = a.filter(q => q[0] < 5000).map(q => q[1]), Z5 = a.filter(q => q[0] > 15000).map(q => q[1]);
      log(`그린 수 ${a.length} | 처음 5초 평균 ${R1(av(A5))} | 마지막 5초 평균 ${R1(av(Z5))} | 가장 느림 ${R1(mx(a.map(q => q[1])))} | 33ms 넘음 ${a.filter(q => q[1] > 33).length}`); }
    say('결과 보내는 중…'); const r = await send(); say(r ? '✅ 끝 · 결과를 보냈어요 (Claude 에게 "테스트 봐줘")' : '⚠ 보내지 못했어요 · 📋 결과 복사로 보내 주세요'); try { localStorage.setItem(KEY, '1'); } catch (e) { }
  } catch (e) { log('❌ ' + (e && e.stack || e)); say('❌ 중간에 멈췄어요 · 📋 복사해서 보내 주세요'); }
}
/* 📮 결과 = 말랑달콤 서버 /tl → 관리센터가 가져가 다운로드\말랑달콤\시험기록 (아이패드 → PC · 같은 곳 30초에 한 번이라 'wait' 면 30초 뒤 한 번 더) */
async function send(again) {
  try { const r = await fetch(MALANG_SERVER + '/tl', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ kind: 'mtest' + RUN, text: out.join('\n') }) }).then(r => r.json());
    if (r && r.ok) return true; if (r && r.error === 'wait' && !again) { await wait(31000); return send(true); } } catch (e) { }
  return false; }
go();
})();
