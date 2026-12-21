/* 🧪 임시 시험 4 (도련 12-22 '프레임과 셰이더 속성 + 엔진 두 방식을 비교 · 만들어줘') — 지우기 = testmo 폴더 + index.html 의 testmo.js 한 줄 + tests/t_testmo.py
   - A 프레임 = 앱의 도안완료가 만든 파일 그대로 (장면 30개) · B 엔진 = 그림 1장 + 속성 → 페이지에서 셰이더 (js/envfx.js) 가 그려요 · 캔버스는 공용 실행기 (js/glrun.js glrAdd) 가 돌려요
   - ① 저절로 재기 (1 · 5 · 10장 × A · B · 가만히 / 끌 때) ② 눈으로 보기 ③ 📤 보내기 = 서버 /tl → 관리센터 tlPull → 시험기록 (AI 가 봐요 · 다 재면 저절로 한 번 보내요) */
(function () {
'use strict';
const W = { A: '프레임', B: '엔진' }, EYE = ['버벅여요', '흐려요', '모습이 이상해요', '기기가 뜨거워요'], n1 = v => Math.round(v * 10) / 10;
const S = { st: null, m: 'A', n: 0, big: false, busy: '', log: [], eye: { A: [], B: [] }, err: [], cost: 0, draws: 0 };
const need = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error(src)); document.head.appendChild(s); });
const pic = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('그림')); i.src = u; });
async function ready() {
  if (S.st) return; say('⏳ 준비하고 있어요'); await jsNeed('charmove'); if (!window.EnvFx) await need('js/envfx.js?v=' + Date.now());
  if (!EnvFx.ok()) throw new Error('이 기기는 셰이더가 안 돼요');
  const r = await fetch('testmo/st.json?t=' + Date.now(), { cache: 'no-store' }); if (!r.ok) throw new Error('st.json ' + r.status); const L = await r.json();
  for (let i = 0; i < L.length; i++) { const x = L[i], b = x.B, [, , w, h] = b.vb, im = await pic(b.src), c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; c.getContext('2d').drawImage(im, 0, 0); b.cv = c;
    x.a = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(x.A.replace('</svg>', `<!--tmoA_${i}--></svg>`)); x.b = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><image width="${w}" height="${h}" href="${b.still}"/><!--tmoB_${i}--></svg>`); }
  S.st = L;
}
/* 붙인 시험 스티커 */
const mine = m => [...document.querySelectorAll('#canvasArea .element-box:not(.el-dying):not(.el-peel-back)')].filter(el => { const im = el.querySelector(':scope > img'), s = im && im.getAttribute('src') || ''; return s.length > 5000 && (m ? [m] : ['A', 'B']).some(q => s.slice(-60).includes(`tmo${q}_`)); });
const clear = () => { const L = mine(); L.forEach(el => el.remove()); return L.length; };
const save = () => { try { saveData(false); } catch (e) { S.err.push('saveData ' + e.message); } };
/* B = 그림 위에 캔버스를 겹쳐 엔진이 그려요 (1초 15번 · 보이는 크기에 맞게 640까지) */
function dress(el) {
  if (el.querySelector(':scope > canvas.gl-live')) return; const im = el.querySelector(':scope > img'), i = +(/tmoB_(\d)/.exec(im.getAttribute('src').slice(-60)) || [])[1], x = S.st && S.st[i]; if (!x) return;
  const b = x.B, cv = document.createElement('canvas'), o = Object.assign({}, b.env, { tr: b.tr, vr: b.vb, box: b.box, page: b.page, same: false, keep: true }); cv.className = 'gl-live'; cv.width = cv.height = 2; let last = -1, chk = 0;
  const it = { ctx: cv.getContext('2d'), t0: 0, born: performance.now(), seen: false, free() { }, draw() {
    const now = performance.now(), f = Math.floor(now / 1000 * 15) % 30; if (f === last) return; last = f;
    if (now > chk) { chk = now + 700; const k = Math.min(devicePixelRatio || 1, 2) * (pageK(document.getElementById('canvasArea')).k || 1), w = im.offsetWidth * k, h = im.offsetHeight * k, q = Math.min(1, 640 / Math.max(w, h, 1)), W2 = Math.max(2, Math.round(w * q)), H2 = Math.max(2, Math.round(h * q)); if (Math.abs(cv.width - W2) > 3 || Math.abs(cv.height - H2) > 3) { cv.width = W2; cv.height = H2; } }
    o.W = cv.width; o.H = cv.height; o.t = f / 30; const r = EnvFx.run(b.cv, o); if (!r) { im.style.opacity = ''; return; } it.ctx.clearRect(0, 0, cv.width, cv.height); it.ctx.drawImage(r, 0, 0); im.style.opacity = 0; S.cost += performance.now() - now; S.draws++; } };
  el.appendChild(cv); glrAdd(it);
}
const dressAll = () => { if (S.st) mine('B').forEach(dress); };
/* n 장 놓기 : 페이지에 골고루 */
async function put(m, n) {
  await ready(); clear(); S.m = m; S.n = n; const pg = document.getElementById('canvasArea'), pw = pg.offsetWidth, ph = pg.offsetHeight, cols = n < 2 ? 1 : n < 6 ? 3 : 4, rows = Math.ceil(n / cols), w0 = Math.min(pw / cols * .92, ph / rows * .8, S.big ? 9999 : 230) * (S.big ? 1.6 : 1);
  for (let i = 0; i < n; i++) { const x = S.st[i % S.st.length], b = x.B.vb, before = pg.querySelectorAll('.element-box').length; if (addImage(m === 'A' ? x.a : x.b) === false) throw new Error('다이어리를 펼친 뒤 눌러 주세요');
    const L = pg.querySelectorAll('.element-box'); if (L.length <= before) throw new Error('붙지 않았어요'); const el = L[L.length - 1], h = w0 * b[3] / b[2]; el.style.width = w0 + 'px'; el.style.height = h + 'px'; el.dataset.ts = 1; el.dataset.rotation = 0; elPut(el, Math.round((i % cols + .5) * pw / cols - w0 / 2 - 7), Math.round((Math.floor(i / cols) + .5) * ph / rows - h / 2 - 7), 0); }
  dressAll(); paint();
}
const wait = ms => new Promise(r => setTimeout(r, ms));
/* 재기 : ms 동안 1초에 몇 번 화면이 바뀌나 · 끊긴 횟수 (50ms 넘게 멈춤) · 끌기 = 첫 스티커를 둥글게 옮겨요 */
function meter(ms, mv) {
  return new Promise(done => { const t0 = performance.now(), D = []; let last = t0; const el = mv && mine()[0], x0 = el && +el.dataset.posX, y0 = el && +el.dataset.posY; S.cost = S.draws = 0;
    const go = () => { const t = performance.now(); D.push(t - last); last = t; if (el) elPut(el, x0 + Math.sin((t - t0) / 300) * 60, y0 + (1 - Math.cos((t - t0) / 300)) * 40, 0); if (t - t0 < ms) return requestAnimationFrame(go);
      if (el) elPut(el, x0, y0, 0); const s = (t - t0) / 1000; done({ f: D.length / s, worst: Math.max(...D), jank: D.filter(d => d > 50).length / s, cost: S.cost / s }); }; requestAnimationFrame(go); });
}
async function auto() {
  await ready(); S.log = []; S.big = false; const base = await (clear(), wait(1200).then(() => meter(3000))); S.log.push({ m: '-', n: 0, a: base, b: null });
  for (const n of [1, 5, 10]) for (const m of ['A', 'B']) { say(`⏳ ${W[m]} ${n}장 재는 중 · 손대지 말고 기다려 주세요 (${S.log.length}/6)`); const t = performance.now(); await put(m, n); await wait(2000); const a = await meter(4000), b = await meter(3000, true); S.log.push({ m, n, a, b, up: t }); paint(); }
  if (document.hidden) S.err.push('재는 동안 화면이 꺼졌어요'); if (await send()) say('✅ 다 재고 보냈어요 · ②에서 눈으로 본 뒤 📤 를 한 번 더 눌러 주세요');
}
function report() {
  const ua = navigator.userAgent, sv = (/Version\/([\d.]+)/.exec(ua) || /Chrome\/([\d.]+)/.exec(ua) || [])[1] || '?', o = ['🧪 필터 시험 4 (A 프레임 ↔ B 엔진)', '때 : ' + new Date().toLocaleString('ko-KR'), `기기 : ${/Chrome\//.test(ua) ? '크롬' : '사파리'} ${sv} · 배율 ${devicePixelRatio} · 창 ${innerWidth}×${innerHeight} · 터치 ${navigator.maxTouchPoints} · 코어 ${navigator.hardwareConcurrency || '?'}`, ''];
  if (S.st) { o.push('[용량] A 프레임 / B 엔진 (그림 1장 + 속성 · 괄호 = 다른 곳에 보일 멈춘 그림까지)'); S.st.forEach(x => o.push(`  ${x.n} : ${x.ka}KB / ${Math.round(x.ks)}KB (${x.kb}KB)`)); o.push(''); }
  o.push('[속도] 1초에 바뀐 화면 · 가장 긴 멈춤 · 1초에 끊긴 횟수 · 엔진 셈'); const g = (t, r) => r ? ` ${t} ${n1(r.f)}번 ${Math.round(r.worst)}ms 끊김 ${n1(r.jank)} 셈 ${Math.round(r.cost)}ms` : ''; S.log.forEach(r => o.push(`  ${r.m === '-' ? '스티커 없음' : `${r.m} ${W[r.m]} ${r.n}장`} :${g('가만히', r.a)} |${g('끌 때', r.b)}`)); if (!S.log.length) o.push('  아직 안 쟀어요');
  o.push('', '[눈으로 본 것]'); ['A', 'B'].forEach(m => o.push(`  ${m} ${W[m]} : ${S.eye[m].join(' · ') || '표시 없음'}`)); o.push('', '한마디 : ' + ((P && P.querySelector('#tmoMemo') || {}).value || '없음'), '오류 : ' + (S.err.slice(0, 8).join(' | ') || '없음')); return o.join('\n');
}
async function send() {
  const text = report(); let why = ''; say('📤 보내는 중이에요');
  try { const r = await fetch(MALANG_SERVER + '/tl', { method: 'POST', headers: { 'content-type': 'text/plain' }, body: JSON.stringify({ kind: 'testmo4', text }) }), j = await r.json(); if (!j.ok) why = j.error === 'wait' ? '방금 보냈어요 · 30초 뒤에 다시 눌러 주세요' : '못 보냈어요 (' + (j.error || r.status) + ')'; } catch (e) { why = '인터넷이 안 돼요'; }
  say(why ? '❌ ' + why : '✅ 보냈어요 · PC 관리센터가 켜져 있으면 1분 안에 도착해요'); return !why;
}
async function job(f) { if (S.busy) return; S.busy = 1; paint(); try { await f(); } catch (e) { S.err.push(String(e && e.message || e)); say('❌ ' + (e && e.message || e)); } S.busy = 0; paint(); }
/* 기록창 */
let P = null; const css = document.createElement('style');
css.textContent = `#tmoBtn{position:fixed;right:14px;bottom:14px;z-index:1600;padding:10px 14px;border-radius:999px;border:2px solid #f1a7c2;background:#fff;color:#c2457a;font:800 14px sans-serif;box-shadow:0 3px 10px rgba(120,40,70,.2)}
#tmoP{position:fixed;left:10px;top:56px;width:250px;max-height:calc(100vh - 120px);overflow:auto;z-index:5000;background:#fffafc;border:2px solid #f1a7c2;border-radius:16px;padding:0 12px 12px;font:600 13px/1.45 sans-serif;color:#5b3a47;box-shadow:0 6px 20px rgba(120,40,70,.25);-webkit-user-select:none;user-select:none}
#tmoP .h{position:sticky;top:0;background:#fffafc;display:flex;justify-content:space-between;align-items:center;padding:10px 0 6px;font-weight:800;touch-action:none;cursor:move}#tmoP b{display:block;margin-top:8px}
#tmoP button{font:700 13px sans-serif;border:1.5px solid #f1a7c2;background:#fff;color:#a63d68;border-radius:10px;padding:9px 6px;margin:3px 0}#tmoP button.w{width:100%}#tmoP button.on{background:#ffd9e6}#tmoP button:disabled{opacity:.5}#tmoP .r{display:flex;gap:5px}#tmoP .r button{flex:1}
#tmoP .chip{padding:6px 8px;font-size:12px;margin:2px 2px 2px 0;border-radius:999px}#tmoP .x{border:0;background:none;padding:4px 8px;font-size:16px}#tmoSay{background:#fff0f5;border-radius:8px;padding:6px 8px;margin:4px 0}#tmoP textarea{width:100%;box-sizing:border-box;border:1.5px solid #f1cbd8;border-radius:8px;font:13px sans-serif;padding:6px;-webkit-user-select:text;user-select:text}#tmoP.fold>*:not(.h):not(#tmoSay){display:none!important}`; document.head.appendChild(css);
let msg = '①을 먼저 눌러 주세요'; const say = t => { msg = t; const e = P && P.querySelector('#tmoSay'); if (e) e.textContent = t; };
function paint() {
  if (!P) return; const memo = (P.querySelector('#tmoMemo') || {}).value || '', dis = S.busy ? ' disabled' : '', on = v => v ? ' class="on"' : '';
  P.innerHTML = `<div class="h"><span>🧪 필터 비교</span><span><button class="x" data-a="fold">${S.fold ? '▾' : '▴'}</button><button class="x" data-a="x">✕</button></span></div><div id="tmoSay"></div>
  <b>① 속도</b><button class="w" data-a="auto"${dis}>저절로 재기 (1분쯤)</button><b>② 눈으로 보기</b><div class="r"><button data-m="A"${on(S.m === 'A' && S.n)}${dis}>A 프레임</button><button data-m="B"${on(S.m === 'B' && S.n)}${dis}>B 엔진</button></div>
  <div class="r">${[1, 5, 10].map(n => `<button data-n="${n}"${on(S.n === n)}${dis}>${n}장</button>`).join('')}<button data-a="big"${on(S.big)}${dis}>크게</button></div>
  ${S.n ? `<div>${S.m} ${W[S.m]} · 이상하면 눌러요</div>${EYE.map(t => `<button class="chip${S.eye[S.m].includes(t) ? ' on' : ''}" data-e="${t}">${t}</button>`).join('')}` : ''}
  <textarea id="tmoMemo" rows="2" placeholder="하고 싶은 말 (안 적어도 돼요)"></textarea><b>③ 끝나면</b><button class="w on" data-a="send"${dis}>📤 결과 보내기</button><button class="w" data-a="clr"${dis}>🧹 시험 스티커 모두 떼기</button>`;
  P.querySelector('#tmoMemo').value = memo; say(msg); P.classList.toggle('fold', !!S.fold);
}
function show() {
  if (P) return; P = document.createElement('div'); P.id = 'tmoP'; document.body.appendChild(P); paint(); ['pointerdown', 'touchstart', 'mousedown', 'click'].forEach(k => P.addEventListener(k, e => e.stopPropagation()));
  P.addEventListener('pointerdown', e => { const h = e.target.closest('.h'); if (!h || e.target.closest('button')) return; const r = P.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top, mv = v => { P.style.left = Math.max(0, Math.min(innerWidth - 80, v.clientX - dx)) + 'px'; P.style.top = Math.max(0, Math.min(innerHeight - 60, v.clientY - dy)) + 'px'; }, up = () => { removeEventListener('pointermove', mv, true); removeEventListener('pointerup', up, true); }; addEventListener('pointermove', mv, true); addEventListener('pointerup', up, true); });
  P.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset, say2 = () => say(`${S.m} ${W[S.m]} ${S.n}장 · 끌고 · 키우고 · A/B 를 바꿔 보세요`);
    if (d.e) { const a = S.eye[S.m], i = a.indexOf(d.e); i < 0 ? a.push(d.e) : a.splice(i, 1); paint(); } else if (d.m) job(async () => { await put(d.m, S.n || 5); say2(); }); else if (d.n) job(async () => { await put(S.m, +d.n); say2(); });
    else if (d.a === 'big') job(async () => { S.big = !S.big; await put(S.m, S.n || 5); say2(); }); else if (d.a === 'auto') job(auto); else if (d.a === 'send') job(send); else if (d.a === 'clr') { say(`🧹 ${clear()}개를 떼었어요`); S.n = 0; save(); paint(); }
    else if (d.a === 'fold') { S.fold = !S.fold; paint(); } else if (d.a === 'x') { if (S.busy) return; clear(); save(); S.n = 0; P.remove(); P = null; } });
}
const b = document.createElement('button'); b.id = 'tmoBtn'; b.type = 'button'; b.textContent = '🧪 필터 비교'; b.hidden = true; document.body.appendChild(b); b.onclick = show;
setInterval(() => { const on = typeof isCoverOpen !== 'undefined' && !!isCoverOpen; b.hidden = !on || !!P; if (P) dressAll(); }, 700);
window.tmoTest = { S, mine, report, auto };
})();
