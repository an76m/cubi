/* 말랑달콤 다이어리 - iptest/ntest.js
   🧪 아이패드 자동 시험 10 = 부품 만들기 시안 52번 (도련 12-27 '자동으로 알아서 테스트되고 결과도 알아서 AI 가 받게 · 난 아이패드 로그인만')
   - 불러오는 곳 = index.html 맨 끝 한 줄 (아이패드에서 처음 한 번 · 또는 주소 ?ntest) · 로그인하고 불러오기가 끝나면 누르지 않아도 시작해요
   - iptest/node.html = 시안 52번 그대로 + 저절로 만지고 재는 글 (nRun)
   - 결과 = 말랑달콤 서버 /tl (kind node10) → 관리센터 tlPull → 다운로드\말랑달콤\시험기록
   - ⚠ 시험이 끝나면 지워요 (iptest 폴더 · index.html 한 줄 · 서버 /tl · 관리센터 tlPull) */
(function () {
'use strict';
if (window.__nT) return; window.__nT = 1;
const KEY = 'nd_10', force = /[?&]ntest/.test(location.search), wait = ms => new Promise(r => setTimeout(r, ms)), out = [];
const inn = () => { try { return drive.ready || drive.guest || drive.local; } catch (e) { return false; } };
async function send(again) {
  try { const r = await fetch(MALANG_SERVER + '/tl', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ kind: 'node10', text: out.join('\n') }) }).then(r => r.json());
    if (r && r.ok) return true; if (r && r.error === 'wait' && !again) { await wait(31000); return send(true); } } catch (e) { if (!again) { await wait(31000); return send(true); } }
  return false; }
async function go() {
  while (!force && !inn()) await wait(1000);
  await wait(force ? 500 : 8000);
  let lock = null; try { lock = await navigator.wakeLock.request('screen'); } catch (e) { }   // 재는 동안 화면이 저절로 꺼지지 않게
  const box = document.createElement('div'); box.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#fff';
  box.innerHTML = '<iframe title="부품 만들기 시험" style="position:absolute;inset:0;width:100%;height:100%;border:0"></iframe><div style="position:absolute;left:50%;top:8px;transform:translateX(-50%);max-width:80vw;pointer-events:none;background:#c2457a;color:#fff;border-radius:16px;padding:8px 18px;font:700 15px sans-serif;box-shadow:0 4px 14px #0003" role="status">🧪 준비 중…</div><button hidden style="position:absolute;left:50%;top:58px;transform:translateX(-50%);font:700 16px sans-serif;padding:12px 28px;border-radius:16px;border:2px solid #c2457a;background:#fff;color:#c2457a">닫기</button>';
  const [fr, tx, bt] = box.children, say = s => { tx.textContent = '🧪 ' + s; }, stop = e => e.stopPropagation(); bt.onclick = () => box.remove(); ['keydown', 'pointerdown', 'touchstart'].forEach(k => box.addEventListener(k, stop)); document.body.appendChild(box);
  out.push('시험 10 · 부품 만들기 시안 52 · 기기 = ' + navigator.userAgent);
  try { const gl = document.createElement('canvas').getContext('webgl2'), di = gl && gl.getExtension('WEBGL_debug_renderer_info'); out.push('그래픽 = ' + (gl ? gl.getParameter(di ? di.UNMASKED_RENDERER_WEBGL : gl.RENDERER) : 'WebGL2 없음')); const x = gl && gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } catch (e) { }
  try {
    await new Promise((ok, no) => { fr.onload = ok; setTimeout(() => no(new Error('시안을 못 불러왔어요')), 60000); fr.src = 'iptest/node.html?v=2'; });
    let last = Date.now(); const beat = s => { last = Date.now(); say(s + ' · 그대로 두세요'); };
    await Promise.race([fr.contentWindow.nRun(s => { last = Date.now(); out.push(s); }, beat), (async () => { while (Date.now() - last < 90000) await wait(2000); throw new Error('90초 동안 멈춤 · ' + tx.textContent); })()]);
  } catch (e) { out.push('❌ ' + (e && e.message || e)); }
  if (lock) lock.release().catch(() => { });
  fr.remove(); box.style.background = '#fff0f5'; say('결과 보내는 중…'); const ok = await send();
  if (ok) { try { localStorage.setItem(KEY, '1'); } catch (e) { } }
  say(ok ? '끝났어요 · 결과를 보냈어요' : '보내지 못했어요 · 다시 열면 한 번 더 해요'); bt.hidden = false; window.__nOut = out;
}
go();
})();
