/* 🐞 도안앱 기록창 (임시 · 도련 12-23 '도안앱 들어가니까 홈 단추만 가운데 · 하얀 화면 · 원인을 못 찾으면 기록창') : 페이지가 열릴 때부터 오류 · 경고 · 못 읽은 파일을 모아 두고 → 도안앱 (#tbWs.show) 이 열리면 오른쪽 아래 창
   - 📤 보내기 = 서버 /tl (kind pplog) → 관리센터 → 시험기록 · 📋 복사 · 원인을 찾으면 이 파일 + index.html 한 줄을 지워요 */
(function () {
'use strict';
const L = [], t0 = Date.now(), now = () => ((Date.now() - t0) / 1000).toFixed(1) + 's', put = (k, m) => { if (L.length < 150) L.push(now() + ' ' + k + ' ' + String(m).slice(0, 400)); paint(); };
const txt = a => a.map(x => x && x.stack ? (x.message + ' @ ' + String(x.stack).split('\n').slice(0, 3).join(' ← ')) : typeof x === 'object' ? (() => { try { return JSON.stringify(x).slice(0, 200); } catch (e) { return String(x); } })() : String(x)).join(' ');
['error', 'warn'].forEach(k => { const o = console[k]; console[k] = function (...a) { try { put(k === 'error' ? '❌' : '⚠', txt(a)); } catch (e) {} return o.apply(this, a); }; });
addEventListener('error', e => { const s = e.target; if (s && s !== window && (s.src || s.href)) put('📦 못 읽음', s.src || s.href); else put('💥', (e.message || '') + ' @ ' + (e.filename || '').split('/').pop() + ':' + e.lineno + ':' + e.colno + (e.error && e.error.stack ? ' ← ' + String(e.error.stack).split('\n').slice(0, 3).join(' ← ') : '')); }, true);
addEventListener('unhandledrejection', e => put('💥 약속', txt([e.reason])));
let P = null, seen = false;
function facts() {
  const q = s => document.querySelector(s), box = s => { const e = q(s); if (!e) return s + ' 없음'; const r = e.getBoundingClientRect(); return `${s} ${Math.round(r.left)},${Math.round(r.top)} ${Math.round(r.width)}×${Math.round(r.height)} 자식 ${e.children.length}${e.hidden ? ' 숨김' : ''}`; };
  const ld = typeof JS_ONCE !== 'undefined' ? Object.keys(JS_ONCE).join(',') : '?';
  return [`기기 ${navigator.userAgent}`, `창 ${innerWidth}×${innerHeight} · 배율 ${devicePixelRatio}`, `읽은 묶음 ${ld} · 진짜 ppOpen ${typeof ppTest !== 'undefined' ? '예' : '아니요'} · EnvFx ${!!window.EnvFx} · NodeFx ${!!window.NodeFx} · ShapeKit ${!!window.ShapeKit}`,
    box('#tbWs'), box('#tbWs .shm-bar'), box('#ppBarX'), box('#tbWsL'), box('#tbWsC'), box('#tbWsR'), box('#ppTools'), box('#ppLy'), box('#moRoot'),
    (() => { try { const S = typeof ppTest !== 'undefined' && ppTest(); return S ? `그림판 켜짐 ${S.on} · 종류 ${S.kind} · 종이 ${S.W}×${S.H} · 레이어 ${S.layers.map(l => l.type + (l.env ? '(' + l.env.k + ')' : '')).join(' ')} · 모드 ${S.mode} · 모션 ${!!S.mo}` : '그림판 상태 없음'; } catch (e) { return '그림판 상태 ' + e.message; } })()];
}
function report() { return ['🐞 도안앱 기록창', '때 : ' + new Date().toLocaleString('ko-KR'), ...facts(), '', '[오류 · 경고]', ...(L.length ? L : ['없음'])].join('\n'); }
const css = document.createElement('style'); css.textContent = `#ppLogP{position:fixed;right:10px;bottom:10px;width:330px;max-height:46vh;overflow:auto;z-index:999999;background:#fffafc;border:2px solid #f1a7c2;border-radius:14px;padding:8px 10px;font:600 12px/1.4 sans-serif;color:#5b3a47;box-shadow:0 6px 20px rgba(120,40,70,.25)}#ppLogP .h{display:flex;gap:6px;align-items:center;font-weight:800;margin-bottom:6px}#ppLogP .h span{flex:1}#ppLogP button{font:700 12px sans-serif;border:1.5px solid #f1a7c2;background:#fff;color:#a63d68;border-radius:9px;padding:6px 8px}#ppLogP pre{white-space:pre-wrap;word-break:break-all;margin:0;font:11px/1.35 monospace;-webkit-user-select:text;user-select:text}#ppLogP .s{color:#2a7a4a;margin:4px 0}`;
let msg = '';
function paint() { if (!P) return; P.querySelector('pre').textContent = report(); P.querySelector('.s').textContent = msg; }
function show() {
  if (P) return; document.head.appendChild(css); P = document.createElement('div'); P.id = 'ppLogP'; P.innerHTML = '<div class="h"><span>🐞 도안앱 기록창</span><button data-a="send">📤 보내기</button><button data-a="copy">📋</button><button data-a="x">✕</button></div><div class="s"></div><pre></pre>'; document.body.appendChild(P);
  ['pointerdown', 'touchstart', 'mousedown', 'click', 'keydown'].forEach(k => P.addEventListener(k, e => e.stopPropagation()));
  P.addEventListener('click', async e => { const a = e.target.dataset && e.target.dataset.a; if (a === 'x') { P.remove(); P = null; }
    else if (a === 'copy') { try { await navigator.clipboard.writeText(report()); msg = '📋 복사했어요'; } catch (er) { msg = '복사가 안 돼요 · 📤 를 눌러 주세요'; } paint(); }
    else if (a === 'send') { msg = '📤 보내는 중'; paint(); try { const r = await fetch(MALANG_SERVER + '/tl', { method: 'POST', headers: { 'content-type': 'text/plain' }, body: JSON.stringify({ kind: 'pplog', text: report() }) }), j = await r.json(); msg = j.ok ? '✅ 보냈어요 · PC 관리센터가 켜져 있으면 1분 안에 도착해요' : j.error === 'wait' ? '방금 보냈어요 · 30초 뒤에 다시' : '못 보냈어요 (' + j.error + ')'; } catch (er) { msg = '인터넷이 안 돼요'; } paint(); } });
  paint(); setInterval(paint, 1500);
}
/* 도안앱이 열리면 (열 때마다 한 번) 3초 뒤 창 */
setInterval(() => { const w = document.getElementById('tbWs'), on = !!(w && w.classList.contains('show')); if (on && !seen) { seen = true; put('🎨', '도안앱 열림'); if (!navigator.webdriver || window.PPLOG_FORCE) setTimeout(show, 3000); } if (!on) seen = false; }, 700);
window.ppLog = { L, report, show };
})();
