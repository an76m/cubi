/* 🧪 임시 시험 6 = 필터 셰이더 코드 ↔ 노드 (도련 12-23 '필터도 노드로 만들면 · 아이패드 테스트부터') — 지우기 = testmo 폴더 + index.html 의 testmo.js 한 줄 + tests/t_testmo.py
   - 같은 필터 3개 (퍼지는 등고선 · 지지직 글리치 · 무지개 잔상) 를 A 코드 (js/envfxmore.js) · B 노드 (testmo/nodever.js · 기본 카드로 엮음) 로 그려 비교
   - 로그인하면 창이 저절로 떠서 재요 → 눈으로 보고 → 📤 보내기 = 서버 /tl → 관리센터 tlPull → 시험기록 */
(function () {
'use strict';
const F = [['ring', '퍼지는 등고선'], ['glch', '지지직 글리치'], ['trai', '무지개 잔상 (반복)']], VN = { A: '코드', B: '노드' }, n1 = v => Math.round(v * 10) / 10;
const S = { src: null, G: {}, R: {}, eye: {}, err: [], busy: 0, done: 0, len: {} };
const wait = ms => new Promise(r => setTimeout(r, ms)), frame = () => new Promise(r => requestAnimationFrame(r));
const need = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error(src)); document.head.appendChild(s); });
async function ready() {
  if (S.src) return; say('⏳ 준비하고 있어요'); if (!window.EnvFx || !window.NodeFx) await jsNeed('envfx'); if (!window.TMO_NODE) await need('testmo/nodever.js?v=' + Date.now());
  if (!EnvFx.ok()) throw new Error('이 기기는 셰이더가 안 돼요');
  const im = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('곰돌이 그림')); i.src = 'testmo/bear.webp?v=1'; });
  const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; c.getContext('2d').drawImage(im, 0, 0); S.src = c;
  F.forEach(([k]) => { const t0 = performance.now(), g = TMO_GRAPH(TMO_NODE[k]), nk = NodeFx.reg(g); S.G[k] = { g, nk, reg: performance.now() - t0 }; if (!nk) throw new Error(k + ' 노드를 못 엮었어요');
    const C = NodeFx.compile(g, { lit: true }); S.len[k] = { A: EnvFx.src(k).length, B: C.pre.length, cards: g.n.length }; });
}
const opt = (k, m, W, H, t) => { const s = S.src, h = 400, w = h * s.width / s.height, M = 400; return { k: m === 'A' ? k : S.G[k].nk, g: m === 'A' ? null : S.G[k].g, a: 100, b: 45, ln: 0, lx: -.525, ly: -1.075, mv: true, tr: [0, 0, w, h], box: { x: w / 2, y: h, h, w }, vr: [w / 2 - M * .68, h / 2 - M * .765, M * 1.36, M * 1.53], W, H, t }; };
const sync = g => { const px = new Uint8Array(4); g.gl.readPixels(0, 0, 1, 1, g.gl.RGBA, g.gl.UNSIGNED_BYTE, px); };
/* 재기 : 처음 켜기 (셰이더 엮기) · 한 장 셈 (60장 평균 · 기다려서) · 1초에 바뀐 화면 (1장 · 5장 동시) */
async function one(k, m) {
  const c = document.createElement('canvas'), g = EnvFx.make(c); if (!g) throw new Error('판을 못 만들어요'); const W = 512, H = 574;
  let t0 = performance.now(); if (!EnvFx.run(S.src, opt(k, m, W, H, 0), g)) throw new Error(k + m + ' 못 그려요'); sync(g); const first = performance.now() - t0 + (m === 'B' ? S.G[k].reg : 0);
  for (let i = 0; i < 5; i++) { EnvFx.run(S.src, opt(k, m, W, H, i / 30), g); sync(g); }
  t0 = performance.now(); for (let i = 0; i < 60; i++) { EnvFx.run(S.src, opt(k, m, W, H, i / 60), g); sync(g); } const cost = (performance.now() - t0) / 60;
  const fps = async n => { let f = 0; const t1 = performance.now(); while (performance.now() - t1 < 2500) { const t = (performance.now() / 1000) % 1; for (let j = 0; j < n; j++) EnvFx.run(S.src, opt(k, m, W, H, t), g); await frame(); f++; } return f / ((performance.now() - t1) / 1000); };
  const f1 = await fps(1), f5 = await fps(5); const lose = g.gl.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext();
  return { first, cost, f1, f5 };
}
async function auto() {
  await ready(); S.R = {}; let i = 0; const Q = []; F.forEach(([k]) => ['A', 'B', 'A', 'B'].forEach(m => Q.push([k, m])));
  for (const [k, m] of Q) { say(`⏳ 재는 중 ${++i}/${Q.length} · 손대지 말고 기다려 주세요`); await wait(300); const r = await one(k, m); (S.R[k + m] = S.R[k + m] || []).push(r); paint(); }
  if (document.hidden) S.err.push('재는 동안 화면이 꺼졌어요'); S.done = 1; say('✅ 다 쟀어요 · 아래 두 줄을 보고 같아 보이는지 눌러 주고 📤 보내기'); paint(); look();
}
const avg = (L, f) => L && L.length ? L.reduce((a, r) => a + r[f], 0) / L.length : 0;
/* 눈으로 보기 : 필터마다 A · B 를 나란히 (움직여요) */
let lookRaf = 0; const LV = [];
function look() {
  const box = P && P.querySelector('#tmoLook'); if (!box || !S.src || box.childElementCount) return; box.innerHTML = F.map(([k, n]) => `<div class="lk"><div>${n}${k === 'glch' ? ' <small>(흔들리는 자리는 달라도 돼요 · 제멋대로 숫자 셈이 달라요)</small>' : ''}</div><div class="r"><figure><canvas data-k="${k}" data-m="A" width="150" height="168"></canvas><figcaption>A 코드</figcaption></figure><figure><canvas data-k="${k}" data-m="B" width="150" height="168"></canvas><figcaption>B 노드</figcaption></figure></div><div class="r">${['같아요', '달라요'].map(t => `<button class="chip${S.eye[k] === t ? ' on' : ''}" data-e="${k}" data-t="${t}">${t}</button>`).join('')}</div></div>`).join('');
  LV.length = 0; box.querySelectorAll('canvas').forEach(cv => { const c = document.createElement('canvas'), g = EnvFx.make(c); if (g) LV.push({ cv, g, k: cv.dataset.k, m: cv.dataset.m }); }); if (!lookRaf) lookRaf = requestAnimationFrame(loop);
}
function loop() { lookRaf = 0; if (!P) return; const t = (performance.now() / 1000) % 1; LV.forEach(q => { if (!q.cv.isConnected) return; const o = EnvFx.run(S.src, opt(q.k, q.m, 300, 336, t), q.g); if (o) { const x = q.cv.getContext('2d'); x.clearRect(0, 0, 150, 168); x.drawImage(o, 0, 0, 150, 168); } }); lookRaf = requestAnimationFrame(loop); }
function report() {
  const ua = navigator.userAgent, sv = (/Version\/([\d.]+)/.exec(ua) || /Chrome\/([\d.]+)/.exec(ua) || [])[1] || '?', o = ['🧪 필터 시험 6 (셰이더 코드 A ↔ 노드 B)', '때 : ' + new Date().toLocaleString('ko-KR'), `기기 : ${/Chrome\//.test(ua) ? '크롬' : '사파리'} ${sv} · 배율 ${devicePixelRatio} · 창 ${innerWidth}×${innerHeight} · 터치 ${navigator.maxTouchPoints} · ${ua}`, ''];
  o.push('[속도] 512×574 · 두 번씩 잰 평균 · 처음 켜기 (셰이더 엮기) ms · 한 장 셈 ms · 1초에 바뀐 화면 (1장 · 5장 동시)');
  F.forEach(([k, n]) => { o.push('  ' + n); ['A', 'B'].forEach(m => { const L = S.R[k + m]; o.push(L ? `    ${m} ${VN[m]} : 켜기 ${Math.round(avg(L, 'first'))} · 셈 ${n1(avg(L, 'cost'))} · 화면 ${n1(avg(L, 'f1'))} / ${n1(avg(L, 'f5'))}  (${L.map(r => Math.round(r.first) + '·' + n1(r.cost) + '·' + Math.round(r.f1) + '·' + Math.round(r.f5)).join(' | ')})` : `    ${m} : 안 잼`); }); });
  o.push('', '[코드 길이] A 코드 글자 / B 노드가 만든 글자 · 카드 수'); F.forEach(([k, n]) => { const l = S.len[k]; if (l) o.push(`  ${n} : ${l.A} / ${l.B} · ${l.cards}장`); });
  o.push('', '[눈으로 본 것]'); F.forEach(([k, n]) => o.push(`  ${n} : ${S.eye[k] || '표시 없음'}`)); o.push('', '한마디 : ' + ((P && P.querySelector('#tmoMemo') || {}).value || '없음'), '오류 : ' + (S.err.slice(0, 8).join(' | ') || '없음')); return o.join('\n');
}
async function send() {
  const text = report(); let why = ''; say('📤 보내는 중이에요');
  try { const r = await fetch(MALANG_SERVER + '/tl', { method: 'POST', headers: { 'content-type': 'text/plain' }, body: JSON.stringify({ kind: 'testmo6', text }) }), j = await r.json(); if (!j.ok) why = j.error === 'wait' ? '방금 보냈어요 · 30초 뒤에 다시 눌러 주세요' : '못 보냈어요 (' + (j.error || r.status) + ')'; } catch (e) { why = '인터넷이 안 돼요'; }
  say(why ? '❌ ' + why : '✅ 보냈어요 · PC 관리센터가 켜져 있으면 1분 안에 도착해요'); return !why;
}
async function job(f) { if (S.busy) return; S.busy = 1; paint(); try { await f(); } catch (e) { S.err.push(String(e && e.message || e)); say('❌ ' + (e && e.message || e)); } S.busy = 0; paint(); }
/* 기록창 */
let P = null; const css = document.createElement('style');
css.textContent = `#tmoP{position:fixed;left:10px;top:56px;width:340px;max-height:calc(100vh - 80px);overflow:auto;z-index:99999;background:#fffafc;border:2px solid #f1a7c2;border-radius:16px;padding:0 12px 12px;font:600 13px/1.45 sans-serif;color:#5b3a47;box-shadow:0 6px 20px rgba(120,40,70,.25);-webkit-user-select:none;user-select:none}
#tmoP .h{position:sticky;top:0;z-index:1;background:#fffafc;display:flex;justify-content:space-between;align-items:center;padding:10px 0 6px;font-weight:800;touch-action:none;cursor:move}#tmoP b{display:block;margin-top:8px}
#tmoP button{font:700 13px sans-serif;border:1.5px solid #f1a7c2;background:#fff;color:#a63d68;border-radius:10px;padding:9px 6px;margin:3px 0}#tmoP button.w{width:100%}#tmoP button.on{background:#ffd9e6}#tmoP button:disabled{opacity:.5}#tmoP .r{display:flex;gap:6px}#tmoP .r button{flex:1}
#tmoP .chip{padding:6px 8px;font-size:12px;border-radius:999px}#tmoP .x{border:0;background:none;padding:4px 8px;font-size:16px}#tmoSay{background:#fff0f5;border-radius:8px;padding:6px 8px;margin:4px 0}#tmoP textarea{width:100%;box-sizing:border-box;border:1.5px solid #f1cbd8;border-radius:8px;font:13px sans-serif;padding:6px;-webkit-user-select:text;user-select:text}
#tmoP table{width:100%;border-collapse:collapse;font-size:12px}#tmoP td,#tmoP th{border-bottom:1px solid #f6dbe5;padding:3px 2px;text-align:right}#tmoP td:first-child,#tmoP th:first-child{text-align:left}#tmoP .lk{margin-top:8px}#tmoP figure{margin:0;flex:1;text-align:center}#tmoP canvas{width:100%;background:#fff8ee;border-radius:8px}#tmoP figcaption{font-size:11px}#tmoP.fold>*:not(.h){display:none}`;
document.head.appendChild(css);
let msg = '⏳ 잠깐만요'; const say = t => { msg = t; const e = P && P.querySelector('#tmoSay'); if (e) e.textContent = t; };
function table() {
  if (!Object.keys(S.R).length) return ''; return `<table><tr><th></th><th>켜기 ms</th><th>셈 ms</th><th>1장</th><th>5장</th></tr>${F.map(([k, n]) => ['A', 'B'].map(m => { const L = S.R[k + m]; return L ? `<tr><td>${m === 'A' ? n.replace(/ \(.*/, '') : ''} ${m} ${VN[m]}</td><td>${Math.round(avg(L, 'first'))}</td><td>${n1(avg(L, 'cost'))}</td><td>${Math.round(avg(L, 'f1'))}</td><td>${Math.round(avg(L, 'f5'))}</td></tr>` : ''; }).join('')).join('')}</table>`;
}
function paint() {
  if (!P) return; const memo = (P.querySelector('#tmoMemo') || {}).value || '', dis = S.busy ? ' disabled' : '', old = P.querySelector('#tmoLook');
  P.innerHTML = `<div class="h"><span>🧪 필터 코드 ↔ 노드</span><span><button class="x" data-a="fold">${S.fold ? '▾' : '▴'}</button><button class="x" data-a="x">✕</button></span></div><div id="tmoSay"></div>
  <b>① 속도</b>${table()}<button class="w" data-a="auto"${dis}>${S.done ? '다시 재기' : '재기'} (1~2분)</button><b>② 눈으로 보기</b><div id="tmoLook"></div>
  <textarea id="tmoMemo" rows="2" placeholder="하고 싶은 말 (안 적어도 돼요)"></textarea><b>③ 끝나면</b><button class="w on" data-a="send"${dis}>📤 결과 보내기</button>`;
  if (old && old.childElementCount) P.querySelector('#tmoLook').replaceWith(old); P.querySelector('#tmoMemo').value = memo; say(msg); P.classList.toggle('fold', !!S.fold);
}
function show() {
  if (P) return; P = document.createElement('div'); P.id = 'tmoP'; document.body.appendChild(P); paint(); ['pointerdown', 'touchstart', 'mousedown', 'click', 'keydown'].forEach(k => P.addEventListener(k, e => e.stopPropagation()));
  P.addEventListener('pointerdown', e => { const h = e.target.closest('.h'); if (!h || e.target.closest('button')) return; const r = P.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top, mv = v => { P.style.left = Math.max(0, Math.min(innerWidth - 80, v.clientX - dx)) + 'px'; P.style.top = Math.max(0, Math.min(innerHeight - 60, v.clientY - dy)) + 'px'; }, up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); }; addEventListener('pointermove', mv); addEventListener('pointerup', up); });
  P.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.e) { S.eye[d.e] = S.eye[d.e] === d.t ? '' : d.t; P.querySelectorAll(`[data-e="${d.e}"]`).forEach(x => x.classList.toggle('on', S.eye[d.e] === x.dataset.t)); }
    else if (d.a === 'auto') job(auto); else if (d.a === 'send') job(send); else if (d.a === 'fold') { S.fold = !S.fold; paint(); } else if (d.a === 'x') { if (S.busy) return; P.remove(); P = null; } });
  job(auto);
}
/* 로그인하면 한 번 저절로 */
const t = setInterval(() => { const on = !navigator.webdriver && typeof drive !== 'undefined' && drive.ready && !drive.guest; if (on || window.TMO_FORCE) { clearInterval(t); setTimeout(show, 1500); } }, 700);
window.tmoTest = { S, report, auto, show };
})();
