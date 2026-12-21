/* 🧪 임시 시험 3 (도련 12-21 '아이패드 만들어준 거 앱에 넣어 줘야 내가 앱에 접속해서 확인하지') — 지우기 = testmo 폴더 + index.html 의 testmo.js 한 줄
   - 🧪 단추 (다이어리를 펼쳤을 때만) → 기록창 + 스티커 떼는 화면 · 스티커 = 앱의 도안완료가 만든 파일 그대로 (testmo/st.json) : A 예전 = 장면 띠 · C 지금 앱 (1999) = 그림 한 장 + 움직임 글
   - 1초마다 저절로 적어요 : 붙인 수 · 1초에 바꾼 화면 · 손을 대고 있었나 · 결과 = 복사해서 대화에 붙이기 (서버 안 써요) */
(function () {
'use strict';
const EYE = ['안 움직여요', '잘려요', '끊겨요', '느려요', '흐려요', '모습이 달라요'];
const W = { A: '예전 방식', C: '지금 앱 방식' };
const n1 = v => Math.round(v * 10) / 10;
const S = { st: null, out: null, log: {}, eye: { A: {}, C: {} }, lab: null, err: [], tab: 'C', busy: '', sent: 0 };
const url = s => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
async function ready() {
  if (S.out) return; say('⏳ 시험 스티커를 준비해요');
  if (!S.st) { const r = await fetch('testmo/st.json?t=' + Date.now(), { cache: 'no-store' }); if (!r.ok) throw new Error('st.json ' + r.status); S.st = await r.json(); }
  S.out = S.st.map(x => ({ k: x.k, n: x.n, A: url(x.A), C: url(x.C), ka: x.ka, kc: x.kc }));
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
    if (!skip && !S.busy && !document.hidden) { const k = [m, n, pel, touch].join('|'), o = S.log[k] || (S.log[k] = { s: 0, sum: 0, min: 999, w: 0 }); o.s++; o.sum += f; o.min = Math.min(o.min, f); o.w = Math.max(o.w, worst); }
    skip = 0; const el = P.querySelector('#tmoNow'); if (el) el.textContent = `붙인 것 : ${W[m] || (m === 'AC' ? '섞임' : '스티커 없음')} ${n}개 · 1초에 ${Math.round(f)}번`; fr = 0; worst = 0; t0 = now; touch = down; }
  requestAnimationFrame(tick);
}
document.addEventListener('visibilitychange', () => { skip = 1; last = 0; });
/* 결과 글 */
function report() {
  const ua = navigator.userAgent, sv = (/Version\/([\d.]+)/.exec(ua) || /Chrome\/([\d.]+)/.exec(ua) || [])[1] || '?', o = [];
  o.push('🧪 모션 붙이기 시험 3 (A 예전 장면 띠 ↔ C 지금 앱 1999)', '때 : ' + new Date().toLocaleString('ko-KR'), `기기 : ${/Chrome\//.test(ua) ? '크롬' : '사파리'} ${sv} · 배율 ${devicePixelRatio} · 화면 ${screen.width}×${screen.height} · 창 ${innerWidth}×${innerHeight} · 터치 ${navigator.maxTouchPoints} · 코어 ${navigator.hardwareConcurrency || '?'}`, 'UA : ' + ua, '');
  if (S.out) { o.push('[스티커]'); S.out.forEach(x => o.push(`  ${x.n} : A ${x.ka}KB / C ${x.kc}KB`)); o.push(''); }
  o.push('[붙인 뒤 1초에 바꾼 화면] 방식 · 개수 · 떼는 창 · 손 = 평균 / 가장 낮을 때 / 가장 늦은 한 장 (잰 초)');
  Object.entries(S.log).sort().forEach(([k, v]) => { const [m, n, p, t] = k.split('|'); o.push(`  ${m === '0' ? '없음' : m} · ${n}개 · ${p === '1' ? '떼는 창 열림' : '창 닫힘'} · ${t === '1' ? '손 댐' : '가만히'} = ${n1(v.sum / v.s)} / ${n1(v.min)} / ${Math.round(v.w)}ms (${v.s}초)`); });
  o.push('', '[눈으로 본 것] (표시 없음 = 말 안 함)'); ['A', 'C'].forEach(m => { (S.st || []).forEach(x => { const e = S.eye[m][x.k]; if (e && e.length) o.push(`  ${m} ${x.n} : ${e.join(' · ')}`); }); if (S.eye[m]._ok) o.push(`  ${m} = ✅ 모두 괜찮아요`); });
  o.push('', '한마디 : ' + ((P && P.querySelector('#tmoMemo') || {}).value || '없음'), '오류 : ' + (S.err.length ? S.err.slice(0, 8).join(' | ') : '없음'));
  return o.join('\n');
}
async function copy() {
  const text = report(), t = P.querySelector('#tmoTxt'); t.hidden = false; t.value = text;
  try { await navigator.clipboard.writeText(text); say('✅ 복사했어요 · 대화창에 붙여 주세요'); } catch (e) { t.focus(); t.select(); say('아래 글을 길게 눌러 복사해 주세요'); }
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
  <button class="w${S.tab === 'C' && S.out ? ' on' : ''}" data-a="C"${dis}>① 지금 앱 방식 스티커 꺼내기</button><button class="w${S.tab === 'A' && S.out ? ' on' : ''}" data-a="A"${dis}>② 예전 방식 스티커 꺼내기</button><small>①을 여러 개 붙이고 보고 · 끌고 · 키워 보세요. ②는 견줄 때만 (누르면 ①은 저절로 떼어져요)<br>작아질 때 흰테두리가 얇은 것은 정상이에요</small>
  ${L.length ? `<div style="margin-top:6px;font-weight:800">👀 ${W[m]} · 이상하면 눌러요</div><button class="chip${S.eye[m]._ok ? ' on' : ''}" data-ok="1">✅ 모두 괜찮아요</button>` + L.map(x => { const e = S.eye[m][x.k] || []; return `<details${e.length || S.op === x.k ? ' open' : ''}><summary data-s="${x.k}">${x.n}${e.length ? ' ⚠' : ''}</summary>${EYE.map(t => `<button class="chip${e.includes(t) ? ' on' : ''}" data-k="${x.k}" data-e="${t}">${t}</button>`).join('')}</details>`; }).join('') : ''}
  <textarea id="tmoMemo" rows="2" placeholder="하고 싶은 말 (안 적어도 돼요)"></textarea>
  <button class="w on" data-a="copy"${dis}>③ 📋 결과 복사</button><button class="w" data-a="clr"${dis}>🧹 시험 스티커 모두 떼기</button><textarea id="tmoTxt" rows="5" hidden readonly></textarea>`;
  P.querySelector('#tmoMemo').value = memo; say(msg); P.classList.toggle('fold', !!S.fold);
}
function show() {
  if (P) return; P = document.createElement('div'); P.id = 'tmoP'; document.body.appendChild(P); paint(); fr = last = worst = 0; t0 = performance.now(); requestAnimationFrame(tick);
  ['pointerdown', 'touchstart', 'mousedown', 'click'].forEach(k => P.addEventListener(k, e => e.stopPropagation()));
  P.addEventListener('pointerdown', e => { const h = e.target.closest('.h'); if (!h || e.target.closest('button')) return; const r = P.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top, mv = v => { P.style.left = Math.max(0, Math.min(innerWidth - 80, v.clientX - dx)) + 'px'; P.style.top = Math.max(0, Math.min(innerHeight - 60, v.clientY - dy)) + 'px'; }, up = () => { removeEventListener('pointermove', mv, true); removeEventListener('pointerup', up, true); }; addEventListener('pointermove', mv, true); addEventListener('pointerup', up, true); });
  P.addEventListener('click', e => { const s = e.target.closest('summary'); if (s) { S.op = S.op === s.dataset.s ? '' : s.dataset.s; return; } const b = e.target.closest('button'); if (!b) return; const d = b.dataset, E = S.eye[S.tab];
    if (d.ok) { E._ok = !E._ok; if (E._ok) Object.keys(E).forEach(k => { if (k !== '_ok') delete E[k]; }); paint(); return; }
    if (d.e) { const a = E[d.k] || (E[d.k] = []), i = a.indexOf(d.e); i < 0 ? a.push(d.e) : a.splice(i, 1); E._ok = false; S.op = d.k; paint(); return; }
    if (d.a === 'fold') { S.fold = !S.fold; paint(); } else if (d.a === 'x') { P.remove(); P = null; } else if (d.a === 'A' || d.a === 'C') open(d.a); else if (d.a === 'copy') copy(); else if (d.a === 'clr') { say(`🧹 ${clearMine()}개를 떼었어요`); paint(); } });
}
const b = document.createElement('button'); b.id = 'tmoBtn'; b.type = 'button'; b.textContent = '🧪 모션 시험'; b.hidden = true; document.body.appendChild(b);
b.onclick = () => { show(); open('C'); };
setInterval(() => { const on = typeof isCoverOpen !== 'undefined' && !!isCoverOpen; b.hidden = !on || !!P; }, 700);
window.tmoTest = { S, mine, report };
})();
