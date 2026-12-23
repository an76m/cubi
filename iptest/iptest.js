/* 말랑달콤 다이어리 - iptest/iptest.js
   🧪 아이패드 자동 시험 (도련 12-23 '자동으로 아이패드 테스트 · 난 아이패드에 접속해서 실행만') = 주소 끝에 ?iptest 를 붙여 열면 (index.html 한 줄) 저절로 재고 → 서버 /tl → PC 관리센터 → 다운로드\말랑달콤\시험기록
   - 무엇을 잴지 = 아래 CASES (AI 가 그때그때 바꿔요 · 조립법처럼 팔 것은 넣지 않아요 · 이 파일은 누구나 받을 수 있어요)
   - 결과 = 글 + 작은 그림 (그림 한 줄 = 'IMG 이름 data:image/…') · 60KB 안 · 끝나면 저절로 보내요 (실패하면 30초 뒤 한 번 더)
   - 앱 데이터는 건드리지 않아요 (화면 아래에 가짜 다이어리 칸을 잠깐 만들어 쓰고 지워요) · 로그인 안 해도 돼요 */
(function () {
'use strict';
const VER = '12-23 필터', OUT = [], IMGS = [], ERR = [], wait = ms => new Promise(r => setTimeout(r, ms)), frame = () => new Promise(r => requestAnimationFrame(r)), n1 = v => Math.round(v * 10) / 10;
let BEAR = null, P = null, stopAt = 0;
const log = s => { OUT.push(s); paint(); }, say = s => { const e = P && P.querySelector('.st'); if (e) e.textContent = s; };
function sheet(name, cells, cw, ch, cols) {                                   // 작은 그림 모음 한 장 → IMG 줄
  const rows = Math.ceil(cells.length / cols), c = document.createElement('canvas'); c.width = cols * cw; c.height = rows * ch; const x = c.getContext('2d'); x.fillStyle = '#fff8ee'; x.fillRect(0, 0, c.width, c.height);
  cells.forEach((s, i) => { if (s) x.drawImage(s, (i % cols) * cw, Math.floor(i / cols) * ch, cw, ch); }); IMGS.push([name, c]);
}
function bearCv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), s = Math.min(w / BEAR.width, h / BEAR.height) * .9; x.drawImage(BEAR, (w - BEAR.width * s) / 2, (h - BEAR.height * s) / 2, BEAR.width * s, BEAR.height * s); return c; }
const opt = (k, W, H, t, st) => { const h = 400, w = h * BEAR.width / BEAR.height; return Object.assign({}, EnvFx.DEF, { k, st, a: 100, mv: true, tr: [0, 0, w, h], vr: [-w * .25, -h * .1, w * 1.5, h * 1.45], box: { x: 0, y: 0, w, h }, page: [-1e4, -1e4, 2e4, 2e4], W, H, t, q: 2 }); };
const sync = g => { const px = new Uint8Array(4); g.gl.readPixels(0, 0, 1, 1, g.gl.RGBA, g.gl.UNSIGNED_BYTE, px); };
const snap = cv => { const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; c.getContext('2d').drawImage(cv, 0, 0); return c; };

/* ====== 시험 목록 (AI 가 바꿔요) ====== */
const CASES = [
  ['기기 · 셰이더', async () => {
    const ua = navigator.userAgent, sv = (/Version\/([\d.]+)/.exec(ua) || /Chrome\/([\d.]+)/.exec(ua) || [])[1] || '?', c = document.createElement('canvas'), gl = c.getContext('webgl2'), ri = gl && gl.getExtension('WEBGL_debug_renderer_info');
    log(`기기 : ${/Chrome\//.test(ua) ? '크롬' : '사파리'} ${sv} · 배율 ${devicePixelRatio} · 창 ${innerWidth}×${innerHeight} · 터치 ${navigator.maxTouchPoints} · 움직임 줄이기 ${matchMedia('(prefers-reduced-motion: reduce)').matches ? '켜짐' : '꺼짐'}`);
    log(`그래픽 : ${gl ? (ri ? gl.getParameter(ri.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)) + ' · 큰 그림 ' + gl.getParameter(gl.MAX_TEXTURE_SIZE) : 'webgl2 없음'} · 셰이더 ${EnvFx.ok() ? '돼요' : '안 돼요'}`);
  }],
  ['기본 필터 모두', async () => {                                            // 엮기 · 한 장 셈 · 작은 그림
    const K = Object.keys(EnvFx.KINDS), c = document.createElement('canvas'), g = EnvFx.make(c), src = bearCv(256, 288), cells = [], bad = [], slow = []; let tot = 0;
    for (const k of K) { say(`기본 필터 ${cells.length + 1}/${K.length}`); const t0 = performance.now(); const o = EnvFx.run(src, opt(k, 160, 180, .3), g); if (!o) { bad.push(k); cells.push(null); continue; } sync(g); const t1 = performance.now();
      for (let i = 0; i < 4; i++) { EnvFx.run(src, opt(k, 160, 180, i / 4), g); sync(g); } const ms = (performance.now() - t1) / 4; tot += ms; if (ms > 30) slow.push(k + ' ' + n1(ms)); cells.push(snap(EnvFx.run(src, opt(k, 160, 180, .3), g))); if (t1 - t0 > 400) slow.push(k + ' 켜기 ' + Math.round(t1 - t0)); await frame(); }
    log(`기본 필터 ${K.length} : 못 그림 ${bad.length ? bad.join(' · ') : '없음'} · 한 장 셈 평균 ${n1(tot / Math.max(1, K.length - bad.length))}ms (160×180) · 느린 것 ${slow.join(' · ') || '없음'}`);
    sheet('기본필터 (' + K.join(',') + ')', cells, 44, 50, 11); const L = g.gl.getExtension('WEBGL_lose_context'); if (L) L.loseContext();
  }],
  ['🧱 부품 하나씩', async () => {                                            // 사파리 셰이더 엮기 (부품마다 내 그림 → 부품 → 바꾸기)
    const D = StackFx.D, K = Object.keys(D).filter(k => D[k].t !== 'mix' && D[k].t !== 'put'), c = document.createElement('canvas'), g = EnvFx.make(c), src = bearCv(256, 288), cells = [], bad = []; let i = 0;
    for (const k of K) { say(`부품 ${++i}/${K.length}`); const st = { v: 1, L: [StackFx.mk('img'), StackFx.mk('put'), StackFx.mk('cloud'), StackFx.mk('put'), StackFx.mk('img'), StackFx.mk(k), Object.assign(StackFx.mk('mix'), { v: { m: 5, a: 1 } })] }; st.L[3].v.k = 1;
      const key = StackFx.reg(st); const o = key && EnvFx.run(src, opt(key, 120, 135, .3, st), g); if (!o) { bad.push(D[k].n + (StackFx.err ? ' (' + StackFx.err + ')' : '')); cells.push(null); continue; } cells.push(snap(o)); if (i % 8 === 0) await frame(); }
    log(`부품 ${K.length} : 못 그림 ${bad.length ? bad.join(' · ') : '없음'}`); sheet('부품 (' + K.join(',') + ')', cells, 36, 40, 12); const L = g.gl.getExtension('WEBGL_lose_context'); if (L) L.loseContext();
  }],
  ['여러 겹 필터 스티커 (다이어리)', async () => {                             // fxlive : 1 겹 · 2 겹 + 그림 1 겹 스티커 (진짜) 를 가짜 페이지에 1 · 3 · 6 장
    const get = f => fetch('iptest/' + f + '?t=1').then(r => r.text()), one = await get('one.txt'), two = await get('two.txt');   // 앱에서 만든 진짜 스티커 (곰 물결 1 겹 · 물결 + 잔잔한 반사 2 겹 + 그림 1 겹 · tests/t_fxsticker.py 로 만들었어요)
    const pg = document.createElement('div'); pg.className = 'canvas-area'; pg.style.cssText = 'position:fixed;left:0;right:0;bottom:0;height:320px;z-index:99990;background:#fff8ee;overflow:hidden'; document.body.appendChild(pg);
    const cells = [], R = [];
    try {
      for (const [nm, src] of [['1 겹', one], ['2 겹 + 그림', two]]) for (const n of [1, 3, 6]) {
        say(`스티커 ${nm} ${n}장 재는 중 (5초)`); pg.innerHTML = ''; FxPic.lv(0);
        for (let i = 0; i < n; i++) { const el = document.createElement('div'); el.className = 'element-box'; el.style.cssText = `position:absolute;left:${10 + i * 150}px;top:10px;width:140px;height:190px`; const im = document.createElement('img'); im.style.cssText = 'width:100%;height:100%'; el.appendChild(im); pg.appendChild(el); im.src = src; }   // 붙인 다음 주소 (fxlive 는 칸 안의 그림만 움직여요)
        await wait(1500); const L0 = [...FxPic.live]; let fr = 0, up = 0, lastF = -1; const t0 = performance.now(); while (performance.now() - t0 < 3500) { await frame(); fr++; const q = L0[0]; if (q && q.f !== lastF) { up++; lastF = q.f; } }
        const s = (performance.now() - t0) / 1000; R.push(`${nm} ${n}장 = 화면 ${Math.round(fr / s)} · 스티커 바뀜 ${n1(up / s)}/초 · 단계 ${FxPic.lv()} · 살아 있는 ${FxPic.live.size}`);
        if (n === 1) { const q = L0[0]; if (q && q.cv) cells.push(snap(q.cv)); }
      }
    } finally { pg.remove(); FxPic.lv(0); }
    log('여러 겹 스티커 (단계 0 = 모아서 · 1 = 한 장씩 · 2 = 다섯 장만 · 스티커 바뀜 목표 15/초)'); R.forEach(r => log('  ' + r)); sheet('스티커 (1겹,2겹)', cells, 140, 190, 2);
  }]
];

/* ====== 돌리기 · 보내기 ====== */
async function run() {
  OUT.length = 0; IMGS.length = 0; ERR.length = 0; stopAt = 0; log(`🧪 아이패드 자동 시험 (${VER}) · ${new Date().toLocaleString('ko-KR')}`);
  try { await jsNeed('envfx'); BEAR = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('곰돌이 그림')); i.src = 'iptest/bear.webp?t=1'; }); } catch (e) { ERR.push('준비 : ' + (e.message || e)); }
  for (const [n, f] of CASES) { if (!BEAR) break; say('⏳ ' + n + ' · 화면을 켜 둔 채 기다려 주세요'); const t0 = performance.now(); try { await f(); } catch (e) { ERR.push(n + ' : ' + (e && e.message || e)); } log(`  (${n} ${n1((performance.now() - t0) / 1000)}초)`); }
  if (document.hidden) ERR.push('재는 동안 화면이 꺼졌어요'); log('오류 : ' + (ERR.join(' | ') || '없음')); await send();
}
function text() {                                                             // 글 + 그림 · 60KB 안 (그림 질을 낮춰 맞춰요)
  const body = OUT.join('\n'); for (const q of [.6, .45, .3, .2]) { const im = IMGS.map(([n, c]) => { let d = c.toDataURL('image/webp', q); if (!d.startsWith('data:image/webp')) d = c.toDataURL('image/jpeg', q); return `IMG ${n} ${d}`; }); const t = body + '\n\n' + im.join('\n'); if (t.length < 58000) return t; }
  return body + '\n(그림은 너무 커서 뺐어요)';
}
async function send(again) {
  say('📤 보내는 중이에요'); let why = '';
  try { const r = await fetch(MALANG_SERVER + '/tl', { method: 'POST', headers: { 'content-type': 'text/plain' }, body: JSON.stringify({ kind: 'iptest', text: text() }) }), j = await r.json(); if (!j.ok) why = j.error || '?'; } catch (e) { why = '인터넷'; }
  if (why === 'wait' && !again) { say('⏳ 30초 뒤에 다시 보내요'); await wait(31000); return send(true); }
  say(why ? `❌ 못 보냈어요 (${why}) · 아래 📤 다시 보내기` : '✅ 다 끝났어요 · 보냈어요 (PC 관리센터가 켜져 있으면 1분 안에 도착) · 창을 닫아도 돼요'); paint(true);
}
/* ====== 작은 창 ====== */
function paint(end) {
  if (!P) { P = document.createElement('div'); P.id = 'ipT'; P.style.cssText = 'position:fixed;left:10px;top:10px;width:330px;max-height:60vh;overflow:auto;z-index:2147483600;background:#fffafc;border:2px solid #f1a7c2;border-radius:16px;padding:10px 12px;font:600 13px/1.45 sans-serif;color:#5b3a47;box-shadow:0 6px 20px rgba(120,40,70,.25)'; document.body.appendChild(P);
    ['pointerdown', 'touchstart', 'mousedown', 'click', 'keydown'].forEach(k => P.addEventListener(k, e => e.stopPropagation())); P.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.a === 'send') send(true); if (b.dataset.a === 'again') run(); if (b.dataset.a === 'x') { P.remove(); P = null; } }); }
  const st = (P.querySelector('.st') || {}).textContent || '⏳ 잠깐만요';
  P.innerHTML = `<div style="display:flex;justify-content:space-between;font-weight:800">🧪 아이패드 자동 시험<button data-a="x" style="border:0;background:none;font-size:16px">✕</button></div><div class="st" style="background:#fff0f5;border-radius:8px;padding:6px 8px;margin:6px 0">${st}</div><pre style="white-space:pre-wrap;font:12px/1.4 sans-serif;margin:0">${OUT.map(s => s.replace(/[<&]/g, c => c === '<' ? '&lt;' : '&amp;')).join('\n')}</pre>${end ? '<div style="display:flex;gap:6px;margin-top:8px"><button data-a="send" style="flex:1;padding:8px">📤 다시 보내기</button><button data-a="again" style="flex:1;padding:8px">🔁 다시 재기</button></div>' : ''}`;
}
const go = () => { if (window.jsNeed && window.FxPic) { paint(); setTimeout(run, 1500); } else setTimeout(go, 500); };
go();
})();
