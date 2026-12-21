/* 🧪 임시 시험 (도련 12-21 '아이패드에서 현재 모션과 svg 모션을 다이어리에 붙여 보고 · 기록을 서버로 보내면 AI 가 보고 판단') — 지우기 = testmo 폴더 + index.html 의 testmo.js 한 줄 + 서버 /tl · 관리센터 tlPull
   - 🧪 단추 (다이어리를 펼쳤을 때만) → 기록창 + 스티커 떼는 화면 · 앱 모션 (js/motion.js) 은 그대로 (moApp.render 로 굽기만 해요)
   - 두 벌 : A 지금 = js/padpaint.js moBake 와 같은 셈 (장면 띠) · C SVG = 미리 만들어 둔 글 (testmo/st.json) · 둘 다 테두리 없이 같은 크기 · 같은 칸
   - 1초마다 저절로 적어요 : 붙인 수 · 1초에 바꾼 화면 · 가장 늦은 한 장 · 손을 대고 있었나 */
(function () {
'use strict';
const SIDE = 180, EYE = ['안 움직여요', '잘려요', '끊겨요', '느려요', '흐려요', '모습이 달라요'];
const W = { A: '지금 방식', C: 'SVG 방식' };
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, wait = ms => new Promise(r => setTimeout(r, ms)), n1 = v => Math.round(v * 10) / 10;
const S = { st: null, out: null, log: {}, eye: { A: {}, C: {} }, lab: null, err: [], tab: 'A', busy: '', sent: 0 };
const alphaBox = c => { const w = c.width, h = c.height, d = c.getContext('2d').getImageData(0, 0, w, h).data; let x0 = w, y0 = h, x1 = -1, y1 = -1; for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) if (d[(y * w + x) * 4 + 3] > 16) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } return x1 < 0 ? null : [x0, y0, Math.min(w, x1 + 2), Math.min(h, y1 + 2)]; };
const url = s => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
async function bake(A, it) {
  const mo = JSON.stringify(it.P); A.render(mo, 0, 64, 512); await wait(150);   // 그림이 있는 층 = 먼저 불러 두기
  const t0 = performance.now(), dur = it.P.dur, n = Math.max(1, Math.round(dur * 15)), lo = 192, k = 512 / 1395; let wb = null;
  for (let i = 0; i < n; i++) { const b = alphaBox(A.render(mo, dur * i / n, lo, 512)); if (b) wb = wb ? [Math.min(wb[0], b[0]), Math.min(wb[1], b[1]), Math.max(wb[2], b[2]), Math.max(wb[3], b[3])] : b; }
  if (!wb) throw new Error('빈 그림 ' + it.k);
  const q = 512 / lo, cx = (wb[0] + wb[2]) / 2 * q, cy = (wb[1] + wb[3]) / 2 * q, ws = Math.min(1024, Math.max(wb[2] - wb[0], wb[3] - wb[1]) * q + 8), cs = ws / k;
  const fs0 = Math.max(48, Math.min(Math.round(cs), 320, Math.floor(Math.sqrt(6400000 / n)))), fs1 = Math.floor(16000 / n), fs = fs1 >= fs0 * .75 ? Math.max(Math.min(48, fs0), Math.min(fs0, fs1)) : fs0, st = mk(fs * n, fs), sx = st.getContext('2d');
  for (let i = 0; i < n; i++) sx.drawImage(A.render(mo, dur * i / n, fs, ws, cx, cy), i * fs, 0);
  let u = '', fmt = 'WebP'; try { u = st.toDataURL('image/webp', .82); } catch (e) {} if (!/^data:image\/webp/.test(u)) { u = st.toDataURL('image/png'); fmt = 'PNG'; }
  const ms = Math.round(performance.now() - t0), vb = [n1(cx - ws / 2), n1(cy - ws / 2), n1(ws), n1(ws)], head = m => `<svg xmlns="http://www.w3.org/2000/svg" id="tmo${m}_${it.k}_" viewBox="${vb.join(' ')}" width="${SIDE}" height="${SIDE}">`, id = 'tm' + it.k, dl = +(dur * .55).toFixed(3);   // dl = 첫 장면이 빈 그림 (하트 · 마법진) 도 잡아 뗄 수 있게 가운데 장면부터
  const a = head('A') + `<style>@keyframes ${id}{from{transform:translateX(0)}to{transform:translateX(${-n * fs}px)}}</style><svg x="${vb[0]}" y="${vb[1]}" width="${vb[2]}" height="${vb[3]}" viewBox="0 0 ${fs} ${fs}" overflow="hidden"><image x="0" y="0" width="${n * fs}" height="${fs}" href="${u}" style="transform:translateX(${-Math.floor(n * .55) * fs}px);animation:${id} ${dur}s steps(${n}) infinite;animation-delay:-${dl}s"/></svg></svg>`;
  const c = it.svg.replace(/^<svg[^>]*>/, head('C')).replace('<style>', `<style>*{animation-delay:-${dl}s!important}`).replace(/<animate /g, `<animate begin="-${dl}s" `);
  return { k: it.k, n: it.n, ms, fmt, fr: n, fs, A: url(a), C: url(c), ka: Math.round(a.length / 1024), kc: Math.round(c.length / 1024) };
}
async function ready() {
  if (S.out) return; say('⏳ 시험 스티커를 준비해요');
  if (!S.st) { const r = await fetch('testmo/st.json?t=' + Date.now(), { cache: 'no-store' }); if (!r.ok) throw new Error('st.json ' + r.status); S.st = await r.json(); }
  if (!window.moApp) { if (typeof PaperView === 'undefined') await jsNeed('paint'); await jsNeed('motion'); }
  if (!document.getElementById('moRoot')) { const h = document.createElement('div'); h.style.cssText = 'position:fixed;left:-9999px;top:0;width:10px;height:10px;overflow:hidden'; document.body.appendChild(h); const pp = window.ppMoPics; window.ppMoPics = () => []; try { window.moBoot(h).hidden = true; } finally { window.ppMoPics = pp; } }
  const L = S.st.filter(x => x.k !== 'l5'), out = [];
  for (let i = 0; i < L.length; i++) { say(`⏳ 굽는 중 ${i + 1} / ${L.length}`); await wait(30); out.push(await bake(window.moApp, L[i])); }
  S.out = out;
}
/* 붙인 시험 스티커 */
const mine = m => [...document.querySelectorAll('#canvasArea .element-box:not(.el-dying):not(.el-peel-back)')].filter(el => { const im = el.querySelector('img'); return im && (m ? [m] : ['A', 'C']).some(q => (im.getAttribute('src') || '').includes(`tmo${q}_`)); });
function clearMine() { const L = mine(); L.forEach(el => el.remove()); try { if (typeof saveData === 'function') saveData(false); } catch (e) { S.err.push('saveData ' + e.message); } return L.length; }
async function open(m) {
  if (S.busy) return; S.busy = 1; paint();
  try { await ready(); if (mine(m === 'A' ? 'C' : 'A').length) clearMine(); S.tab = m; if (window.closeStickerPeel && typeof pelS !== 'undefined' && pelS.on) closeStickerPeel(); await openStickerPeel(S.out.map(o => o[m]), { stay: true }); say(`${W[m]} 스티커를 떼어 붙여 보세요 · 저절로 적어요`); }
  catch (e) { S.err.push(String(e && e.message || e)); say('❌ ' + (e && e.message || e)); }
  S.busy = 0; paint();
}
/* 1초마다 적기 */
let fr = 0, last = 0, worst = 0, t0 = 0, down = 0, touch = 0, skip = 0;
addEventListener('pointerdown', () => { down = 1; touch = 1; }, true); ['pointerup', 'pointercancel'].forEach(k => addEventListener(k, () => { down = 0; }, true));
function tick(t) {
  if (!P) return; const now = performance.now(); if (last) worst = Math.max(worst, now - last); last = now; fr++; if (down) touch = 1;
  if (now - t0 >= 1000) { const f = fr / ((now - t0) / 1000), a = mine('A').length, c = mine('C').length, m = a && c ? 'AC' : a ? 'A' : c ? 'C' : '0', n = a + c, pel = typeof pelS !== 'undefined' && pelS.on ? 1 : 0;
    if (!skip && !S.busy && !S.lab_on && !document.hidden) { const k = [m, n, pel, touch].join('|'), o = S.log[k] || (S.log[k] = { s: 0, sum: 0, min: 999, w: 0 }); o.s++; o.sum += f; o.min = Math.min(o.min, f); o.w = Math.max(o.w, worst); }
    skip = 0; const el = P.querySelector('#tmoNow'); if (el) el.textContent = `지금 ${W[m] || (m === 'AC' ? '섞임' : '스티커 없음')} ${n}개 · 1초에 ${Math.round(f)}번`; fr = 0; worst = 0; t0 = now; touch = down; }
  requestAnimationFrame(tick);
}
document.addEventListener('visibilitychange', () => { skip = 1; last = 0; });
/* 결과 글 */
function report() {
  const ua = navigator.userAgent, sv = (/Version\/([\d.]+)/.exec(ua) || /Chrome\/([\d.]+)/.exec(ua) || [])[1] || '?', o = [];
  o.push('🧪 모션 붙이기 시험 (testmo · 지금 방식 A ↔ SVG 방식 C)', '때 : ' + new Date().toLocaleString('ko-KR'), `기기 : ${/Chrome\//.test(ua) ? '크롬' : '사파리'} ${sv} · 배율 ${devicePixelRatio} · 화면 ${screen.width}×${screen.height} · 창 ${innerWidth}×${innerHeight} · 터치 ${navigator.maxTouchPoints} · 코어 ${navigator.hardwareConcurrency || '?'}`, 'UA : ' + ua, '');
  if (S.out) { o.push('[스티커]'); S.out.forEach(x => o.push(`  ${x.n} : A ${x.fmt} ${x.ka}KB (${x.fr}장 × ${x.fs}px · 굽기 ${x.ms}ms) / C ${x.kc}KB`)); o.push(''); }
  o.push('[붙인 뒤 1초에 바꾼 화면] 방식 · 개수 · 떼는 창 · 손 = 평균 / 가장 낮을 때 / 가장 늦은 한 장 (잰 초)');
  Object.entries(S.log).sort().forEach(([k, v]) => { const [m, n, p, t] = k.split('|'); o.push(`  ${m === '0' ? '없음' : m} · ${n}개 · ${p === '1' ? '떼는 창 열림' : '창 닫힘'} · ${t === '1' ? '손 댐' : '가만히'} = ${n1(v.sum / v.s)} / ${n1(v.min)} / ${Math.round(v.w)}ms (${v.s}초)`); });
  o.push('', '[눈으로 본 것] (표시 없음 = 말 안 함)'); ['A', 'C'].forEach(m => { (S.st || []).filter(x => x.k !== 'l5').forEach(x => { const e = S.eye[m][x.k]; if (e && e.length) o.push(`  ${m} ${x.n} : ${e.join(' · ')}`); }); if (S.eye[m]._ok) o.push(`  ${m} = ✅ 모두 괜찮아요`); });
  o.push('', S.lab ? S.lab : '[만들기 화면] 아직 안 쟀어요', '', '한마디 : ' + ((P && P.querySelector('#tmoMemo') || {}).value || '없음'), '오류 : ' + (S.err.length ? S.err.slice(0, 8).join(' | ') : '없음'));
  return o.join('\n');
}
async function send(b) {
  b.disabled = true; b.textContent = '📤 보내는 중…'; const text = report(); let why = '';
  try { const r = await fetch(MALANG_SERVER + '/tl', { method: 'POST', headers: { 'content-type': 'text/plain' }, body: JSON.stringify({ kind: 'testmo', text }) }), j = await r.json(); if (!j.ok) why = j.error === 'wait' ? '30초 뒤에 다시 눌러 주세요' : j.error || r.status; } catch (e) { why = '인터넷'; }
  b.disabled = false; b.textContent = why ? '📤 다시 보내기' : '✅ 보냈어요 · 또 보내기';
  if (why) { say('❌ 못 보냈어요 (' + why + ') · 아래 글을 복사해 주세요'); const t = P.querySelector('#tmoTxt'); t.hidden = false; t.value = text; } else say('✅ 보냈어요 · 관리센터가 켜져 있으면 1분 안에 도착해요');
}
/* 🎬 만들기 화면 (따로 된 창 · 모션 사본) */
function lab() {
  if (S.busy || S.lab_on) return; S.lab_on = 1; if (typeof pelS !== 'undefined' && pelS.on) closeStickerPeel(); const f = document.createElement('iframe'); f.src = 'testmo/lab.html?t=' + Date.now(); f.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:2147483300;background:#fff';
  const end = t => { removeEventListener('message', on); clearTimeout(T); f.remove(); S.lab_on = 0; skip = 1; if (t) { S.lab = t; say('✅ 만들기 화면을 쟀어요'); } else say('만들기 화면 재기를 멈췄어요'); paint(); };
  const on = e => { if (e.source === f.contentWindow && e.data && e.data.tmo) end(e.data.text); }, T = setTimeout(() => { S.err.push('만들기 화면 시간 넘김'); end(''); }, 240000); addEventListener('message', on); document.body.appendChild(f);
}
/* 기록창 */
let P = null; const css = document.createElement('style');
css.textContent = `#tmoBtn{position:fixed;right:14px;bottom:14px;z-index:1600;padding:10px 14px;border-radius:999px;border:2px solid #f1a7c2;background:#fff;color:#c2457a;font:800 14px sans-serif;box-shadow:0 3px 10px rgba(120,40,70,.2)}
#tmoP{position:fixed;left:10px;top:56px;width:264px;max-height:calc(100vh - 150px);overflow:auto;z-index:5000;background:#fffafc;border:2px solid #f1a7c2;border-radius:16px;padding:0 12px 12px;font:600 13px/1.45 sans-serif;color:#5b3a47;box-shadow:0 6px 20px rgba(120,40,70,.25);-webkit-user-select:none;user-select:none}
#tmoP .h{position:sticky;top:0;background:#fffafc;display:flex;justify-content:space-between;align-items:center;padding:10px 0 6px;font-weight:800;touch-action:none;cursor:move}
#tmoP button{font:700 13px sans-serif;border:1.5px solid #f1a7c2;background:#fff;color:#a63d68;border-radius:10px;padding:9px 10px;margin:3px 0}#tmoP button.w{width:100%}#tmoP button.on{background:#ffd9e6}#tmoP button:disabled{opacity:.5}
#tmoP .chip{padding:5px 7px;font-size:12px;margin:2px 2px 2px 0;border-radius:999px}#tmoP .x{border:0;background:none;padding:4px 8px;font-size:16px}#tmoSay{background:#fff0f5;border-radius:8px;padding:6px 8px;margin:4px 0}#tmoP textarea{width:100%;box-sizing:border-box;border:1.5px solid #f1cbd8;border-radius:8px;font:13px sans-serif;padding:6px;-webkit-user-select:text;user-select:text}#tmoP details{border-top:1px dashed #f1cbd8;padding:4px 0}#tmoP.fold>*:not(.h):not(#tmoNow){display:none!important}`;
document.head.appendChild(css);
let msg = '① 부터 차례로 해 보세요'; const say = t => { msg = t; const e = P && P.querySelector('#tmoSay'); if (e) e.textContent = t; };
function paint() {
  if (!P) return; const memo = (P.querySelector('#tmoMemo') || {}).value || '', dis = S.busy ? ' disabled' : '', m = S.tab, L = (S.out || []);
  P.innerHTML = `<div class="h"><span>🧪 모션 기록창</span><span><button class="x" data-a="fold">${S.fold ? '▾' : '▴'}</button><button class="x" data-a="x">✕</button></span></div><div id="tmoNow" style="font-weight:800"></div><div id="tmoSay"></div>
  <button class="w${S.tab === 'A' && S.out ? ' on' : ''}" data-a="A"${dis}>① 지금 방식 스티커 꺼내기</button><button class="w${S.tab === 'C' && S.out ? ' on' : ''}" data-a="C"${dis}>② SVG 방식 스티커 꺼내기</button><small>①을 3~6개 붙이고 10초쯤 보고 · 끌어도 보고 → ②를 누르면 ①은 저절로 떼어져요</small>
  ${L.length ? `<div style="margin-top:6px;font-weight:800">👀 ${W[m]} · 이상하면 눌러요</div><button class="chip${S.eye[m]._ok ? ' on' : ''}" data-ok="1">✅ 모두 괜찮아요</button>` + L.map(x => { const e = S.eye[m][x.k] || []; return `<details${e.length || S.op === x.k ? ' open' : ''}><summary data-s="${x.k}">${x.n}${e.length ? ' ⚠' : ''}</summary>${EYE.map(t => `<button class="chip${e.includes(t) ? ' on' : ''}" data-k="${x.k}" data-e="${t}">${t}</button>`).join('')}</details>`; }).join('') : ''}
  <button class="w" data-a="lab"${dis}>③ 🎬 만들기 화면 재기 (2분쯤 · 저절로)${S.lab ? ' ✅' : ''}</button><textarea id="tmoMemo" rows="2" placeholder="하고 싶은 말 (안 적어도 돼요)"></textarea>
  <button class="w on" data-a="send"${dis}>④ 📤 결과 보내기</button><button class="w" data-a="clr"${dis}>🧹 시험 스티커 모두 떼기</button><textarea id="tmoTxt" rows="5" hidden readonly></textarea>`;
  P.querySelector('#tmoMemo').value = memo; say(msg); P.classList.toggle('fold', !!S.fold);
}
function show() {
  if (P) return; P = document.createElement('div'); P.id = 'tmoP'; document.body.appendChild(P); paint(); fr = last = worst = 0; t0 = performance.now(); requestAnimationFrame(tick);
  ['pointerdown', 'touchstart', 'mousedown', 'click'].forEach(k => P.addEventListener(k, e => e.stopPropagation()));
  P.addEventListener('pointerdown', e => { const h = e.target.closest('.h'); if (!h || e.target.closest('button')) return; const r = P.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top, mv = v => { P.style.left = Math.max(0, Math.min(innerWidth - 80, v.clientX - dx)) + 'px'; P.style.top = Math.max(0, Math.min(innerHeight - 60, v.clientY - dy)) + 'px'; }, up = () => { removeEventListener('pointermove', mv, true); removeEventListener('pointerup', up, true); }; addEventListener('pointermove', mv, true); addEventListener('pointerup', up, true); });
  P.addEventListener('click', e => { const s = e.target.closest('summary'); if (s) { S.op = S.op === s.dataset.s ? '' : s.dataset.s; return; } const b = e.target.closest('button'); if (!b) return; const d = b.dataset, E = S.eye[S.tab];
    if (d.ok) { E._ok = !E._ok; if (E._ok) Object.keys(E).forEach(k => { if (k !== '_ok') delete E[k]; }); paint(); return; }
    if (d.e) { const a = E[d.k] || (E[d.k] = []), i = a.indexOf(d.e); i < 0 ? a.push(d.e) : a.splice(i, 1); E._ok = false; S.op = d.k; paint(); return; }
    if (d.a === 'fold') { S.fold = !S.fold; paint(); } else if (d.a === 'x') { P.remove(); P = null; } else if (d.a === 'A' || d.a === 'C') open(d.a); else if (d.a === 'lab') lab(); else if (d.a === 'send') send(b); else if (d.a === 'clr') { say(`🧹 ${clearMine()}개를 떼었어요`); paint(); } });
}
const b = document.createElement('button'); b.id = 'tmoBtn'; b.type = 'button'; b.textContent = '🧪 모션 시험'; b.hidden = true; document.body.appendChild(b);
b.onclick = () => { show(); open('A'); };
setInterval(() => { const on = typeof isCoverOpen !== 'undefined' && !!isCoverOpen; b.hidden = !on || !!P; }, 700);
window.tmoTest = { S, mine, report };
})();
