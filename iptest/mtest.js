/* 말랑달콤 다이어리 - iptest/mtest.js · 🧪 아이패드 시험 7 (도련 12-24 '모션 테스트하자' · 끝나면 이 폴더 · index.html 마지막 줄 지워요)
   - 🎬 모션 예시 12개 (iptest/mo.json = 예시 구경하기가 만든 모션 그대로) : 모션 칸이 한 장면 그리는 시간 (512 · 1024) · 30장면 평균 · 가장 느린 장면
   - ⚡ 패턴 예시 6개 (ShapeKit.REC 그대로 · 속지 900 × 1269) : 셰이더 처음 · 다시 · 값 바꿔 다시 ↔ 🔲 패턴 (자바스크립트 계산 + 테두리 따기)
   - 결과 = 서버 /tl 로 보내요 (관리센터 → 다운로드\말랑달콤\시험기록) · 못 보내면 📋 복사 */
(function () {
const RUN = 7, KEY = 'mt_7b', wait = ms => new Promise(r => setTimeout(r, ms)), now = () => performance.now(), R1 = v => Math.round(v * 10) / 10;
const out = [], log = s => { out.push(s); const p = document.getElementById('mtOut'); if (p) p.textContent = out.join('\n'); };
async function go() {
  for (let i = 0; i < 60 && !(window.jsNeed && document.body); i++) await wait(500);
  const bt = document.createElement('button'); bt.textContent = '🧪 시험 ' + RUN; bt.style.cssText = 'position:fixed;z-index:2147483647;right:12px;top:45%;font:700 15px sans-serif;padding:10px 14px;border-radius:12px;border:2px solid #c2457a;background:#fff;color:#c2457a';
  document.body.appendChild(bt); await new Promise(r => bt.onclick = r); bt.remove();
  const box = document.createElement('div'); box.style.cssText = 'position:fixed;z-index:2147483647;left:5%;top:5%;width:90%;height:88%;background:#fff;border:3px solid #c2457a;border-radius:14px;padding:12px;box-sizing:border-box;display:flex;flex-direction:column;gap:8px;font:13px sans-serif';
  box.innerHTML = '<b style="font-size:17px">🧪 시험 ' + RUN + ' · 🎬 모션 · ⚡ 패턴</b><div id="mtSay">준비 중…</div><pre id="mtOut" style="flex:1;overflow:auto;white-space:pre-wrap;background:#fff7fa;border-radius:10px;padding:8px;margin:0"></pre><div style="display:flex;gap:8px"><button id="mtCopy" style="flex:1;padding:12px;font:700 15px sans-serif;border-radius:10px;border:0;background:#ff6f91;color:#fff">📋 결과 복사</button><button id="mtX" style="padding:12px;font:700 15px sans-serif;border-radius:10px;border:2px solid #ccc;background:#fff">닫기</button></div>';
  document.body.appendChild(box); const say = s => { box.querySelector('#mtSay').textContent = s; };
  box.querySelector('#mtX').onclick = () => box.remove();
  box.querySelector('#mtCopy').onclick = async () => { const t = out.join('\n'); try { await navigator.clipboard.writeText(t); say('📋 복사했어요 · 채팅에 붙여 넣어 주세요'); } catch (e) { const ta = document.createElement('textarea'); ta.value = t; box.appendChild(ta); ta.select(); try { document.execCommand('copy'); say('📋 복사했어요'); } catch (e2) { say('복사가 안 돼요 · 화면을 찍어 주세요'); } ta.remove(); } };
  try {
    log('시험 ' + RUN + ' · 기기 = ' + navigator.userAgent);
    await jsNeed('paint'); await jsNeed('motion'); const K = window.ShapeKit, G = window.GlShape;
    if (!window.moApp || !window.moApp.render) { const had = document.getElementById('moRoot'), KEEP = ['ppMoPics', 'ppShapeList'].map(k => [k, window[k]]); KEEP.forEach(([k]) => { window[k] = () => []; }); try { window.moBoot(document.body); } finally { KEEP.forEach(([k, f]) => { window[k] = f; }); } const R = document.getElementById('moRoot'); if (R && !had) R.hidden = true; }   // 그림판이 닫혀 있어도 그리기 엔진만
    const A = window.moApp, MO = await fetch('iptest/mo.json?v=1').then(r => r.json());
    log('\n🎬 모션 칸 한 장면 그리기 (자바스크립트 캔버스 · 지금 길) · 30장면 · ms');
    log('예시 | 층 | 512 평균 | 512 가장 느림 | 1024 평균 | 1024 가장 느림 | 15장면/초 버벅 (66ms 넘음)');
    let T5 = 0, T10 = 0;
    for (const [k, P] of MO) { say('모션 ' + k); await wait(30);
      const dur = P.dur || 2, lay = [...new Set(P.layers.map(l => l.type))].join(','), m = { 512: [], 1024: [] };
      for (const z of [512, 1024]) for (let i = 0; i < 30; i++) { const t0 = now(); const c = A.render(P, dur * i / 30, z); c.getContext('2d').getImageData(0, 0, 1, 1); m[z].push(now() - t0); }
      const av = a => a.reduce((s, v) => s + v, 0) / a.length, mx = a => Math.max(...a), slow = m[512].filter(v => v > 66).length;
      T5 += av(m[512]); T10 += av(m[1024]);
      log(`${k} | ${lay} | ${R1(av(m[512]))} | ${R1(mx(m[512]))} | ${R1(av(m[1024]))} | ${R1(mx(m[1024]))} | ${slow}`); }
    log(`합계 평균 | | ${R1(T5)} | | ${R1(T10)} |`);
    /* ⚡ 패턴 */
    log('\n⚡ 패턴 (셰이더) ↔ 🔲 패턴 (자바스크립트 계산 + 테두리 따기) · 속지 900 × 1269 · ms');
    log('예시 | 모양 수 | ⚡ 처음 | ⚡ 다시 | ⚡ 값 바꿔 | 🔲 계산 | 🔲 값 바꿔');
    const W = 900, H = 1269, u = 3, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const cx = cv.getContext('2d');
    for (const R of K.REC.filter(r => r.kit === 'pat')) { say('패턴 ' + R.n); await wait(30);
      const Gs = [], SRC = []; let g = null, last = null;
      R.s.forEach(([t, v]) => { if (t === 'src') { g = { c: v, steps: [], id: 's' + SRC.length }; SRC.push(g); return; } if (t === 'new') { g = { c: v, steps: [] }; Gs.push(g); return; } if (t === 'cols') { g.cols = v; return; } if (['grad', 'look', 'blend'].includes(t)) return; if (t === 'set') { Object.assign(last.v, v); return; } const st = K.newStep(t, g.steps.some(q => K.P[q.t].prim)); Object.assign(st.v, v); if (t === 'use') st.v.ref = 's' + (SRC.length - 1 - (v.ref || 0)); g.steps.push(st); last = st; });
      const src = id => { const s = SRC.find(q => q.id === id); return s ? { steps: s.steps } : null; }; K.CTX.src = src; G.src = src;
      const SH = Gs.map(x => { K.fixModes(x.steps); return { steps: x.steps, c: x.c, cols: x.cols, ox: 0, oy: 0, sx: 1, sy: 1, r: 0, gpu: 1 }; });
      let t0 = now(); G.paint(cx, W, H, SH, u); cx.getImageData(0, 0, 1, 1); const g1 = now() - t0;
      t0 = now(); G.paint(cx, W, H, SH, u); cx.getImageData(0, 0, 1, 1); const g2 = now() - t0;
      const tile = SH[SH.length - 1].steps.find(st => ['tsq', 'thex', 'poisson', 'tdia'].includes(st.t)); let g3 = 0;
      for (let k2 = 0; k2 < 5; k2++) { if (tile) { if (tile.v.dx) tile.v.dx += k2 % 2 ? -1 : 1; else if (tile.v.a) tile.v.a += k2 % 2 ? -1 : 1; else if (tile.v.r) tile.v.r += k2 % 2 ? -1 : 1; } t0 = now(); G.paint(cx, W, H, SH, u); cx.getImageData(0, 0, 1, 1); g3 += (now() - t0) / 5; }
      Object.assign(K.CTX, { x0: -W / 2 / u, y0: -H / 2 / u, x1: W / 2 / u, y1: H / 2 / u });
      const js = () => { let n = 0; SH.forEach(sh => { const F = K.compile(sh.steps); if (!F) return; if (sh.cols && sh.cols.length > 1 && F.col) n += K.loopsMulti(F, sh.cols.length, -W / 2 / u, -H / 2 / u, W / 2 / u, H / 2 / u, 1.6).length; else n += K.loops(F, -W / 2 / u, -H / 2 / u, W / 2 / u, H / 2 / u, 1.6).length; }); return n; };
      t0 = now(); js(); const j1 = now() - t0;
      let j2 = 0; for (let k2 = 0; k2 < 2; k2++) { if (tile) { if (tile.v.dx) tile.v.dx += k2 % 2 ? -1 : 1; else if (tile.v.a) tile.v.a += k2 % 2 ? -1 : 1; else if (tile.v.r) tile.v.r += k2 % 2 ? -1 : 1; } t0 = now(); js(); j2 += (now() - t0) / 2; }
      log(`${R.e} ${R.n} | ${SH.length} | ${R1(g1)} | ${R1(g2)} | ${R1(g3)} | ${R1(j1)} | ${R1(j2)}`); }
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
