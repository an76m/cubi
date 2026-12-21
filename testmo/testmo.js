/* 🧪 임시 시험 2 (도련 12-21) : ① 진짜 씰과 똑같이 구운 용량 비교 (네 가지를 섞어 놓고 눈으로 고르기) ② 만들기 화면 = 지금 ↔ 기억하기 — 지우기 = testmo 폴더 + index.html 의 testmo.js 한 줄 + 서버 /tl · 관리센터 tlPull
   - 앱 모션 · 굽기 (js/motion.js · js/padpaint.js) 는 그대로 · 여기서만 품질 · 크기를 바꿔 구워 봐요 · 씰 셈 = padpaint.js moBake + edgeArt 와 같게 (세로 씰 시트 700 × 1000 · 테두리 14 · 한 칸 긴 쪽 360) */
(function () {
'use strict';
const PW = 700, PH = 1000, SEAL_R = 14, PAD = SEAL_R + 2;
const WAY = [['지금', 1, 0], ['품질 낮춤', 1, 55], ['크기 줄임', .75, 0], ['크기 · 품질 줄임', .75, 55]];   // [이름, 한 칸 크기 배, 품질 (0 = 지금처럼 앱이 고름)]
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, wait = ms => new Promise(r => setTimeout(r, ms)), n1 = v => Math.round(v * 10) / 10;
const S = { st: null, out: [], pick: {}, lab: null, err: [], busy: 0, page: 0, size: 180, sent: 0 };
const alphaBox = c => { const w = c.width, h = c.height, d = c.getContext('2d').getImageData(0, 0, w, h).data; let x0 = w, y0 = h, x1 = -1, y1 = -1; for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) if (d[(y * w + x) * 4 + 3] > 16) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } return x1 < 0 ? null : [x0, y0, Math.min(w, x1 + 2), Math.min(h, y1 + 2)]; };
  function edgeOf(src, sx, sy, w, h, r, col, sh, k) {                        // src 의 (sx, sy, w, h) 칸 모양 → 테두리 (+그림자) 만 그린 캔버스 (k = 그림 px / 종이 px)
      const c = mk(w, h), g = c.getContext('2d'); g.drawImage(src, sx, sy, w, h, 0, 0, w, h);
      const im = g.getImageData(0, 0, w, h), a = im.data, N = w * h, d = new Float32Array(N), BIG = 1e9;
      for (let i = 0; i < N; i++) d[i] = a[i * 4 + 3] > 8 ? 0 : BIG;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; let v = d[i]; if (!v) continue; if (x) v = Math.min(v, d[i - 1] + 1); if (y) { v = Math.min(v, d[i - w] + 1); if (x) v = Math.min(v, d[i - w - 1] + 1.4142); if (x < w - 1) v = Math.min(v, d[i - w + 1] + 1.4142); } d[i] = v; }
      for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) { const i = y * w + x; let v = d[i]; if (!v) continue; if (x < w - 1) v = Math.min(v, d[i + 1] + 1); if (y < h - 1) { v = Math.min(v, d[i + w] + 1); if (x < w - 1) v = Math.min(v, d[i + w + 1] + 1.4142); if (x) v = Math.min(v, d[i + w - 1] + 1.4142); } d[i] = v; }
      const rr = r * k, m = /^#?([0-9a-f]{6})$/i.exec(String(col || '#fff').replace(/^#?([0-9a-f])([0-9a-f])([0-9a-f])$/i, '#$1$1$2$2$3$3')), cr = m ? parseInt(m[1].slice(0, 2), 16) : 255, cg = m ? parseInt(m[1].slice(2, 4), 16) : 255, cb = m ? parseInt(m[1].slice(4, 6), 16) : 255;
      for (let i = 0; i < N; i++) { const al = Math.max(0, Math.min(1, rr + .5 - d[i])); a[i * 4] = cr; a[i * 4 + 1] = cg; a[i * 4 + 2] = cb; a[i * 4 + 3] = Math.round(al * 255); }
      g.putImageData(im, 0, 0); if (!sh) return c;
      const o2 = mk(w, h), g2 = o2.getContext('2d'); g2.shadowColor = 'rgba(61,53,82,.35)'; g2.shadowOffsetY = 5 * k; g2.shadowBlur = 10 * k; g2.drawImage(c, 0, 0); return o2;   // 🔲 다이컷 그림자 (필터 feDropShadow dy 5 · 흐림 5 와 같게)
  }
async function enc(cv, q) {                                                  // q 0 = 앱 그대로 (imgBakeBest) · 아니면 그 품질로만
  if (!q) return (await imgBakeBest(cv)).url;
  const K = ['Q_STEPS', 'Q_BIG', 'Q_MIN', 'LOSS_MAX'], o = K.map(k => IMGS[k]); try { IMGS.Q_STEPS = [q]; IMGS.Q_BIG = IMGS.Q_MIN = q; IMGS.LOSS_MAX = 101; return (await imgBakeBest(cv)).url; } finally { K.forEach((k, i) => { IMGS[k] = o[i]; }); }
}
async function bakeSeal(A, it, tell) {
  const mo = JSON.stringify(it.P); A.render(mo, 0, 64, 512); await wait(150);
  const t0 = performance.now(), dur = it.P.dur, n = Math.max(1, Math.round(dur * 15)), lo = 192, k = 512 / PH; let wb = null;
  for (let i = 0; i < n; i++) { const b = alphaBox(A.render(mo, dur * i / n, lo, 512)); if (b) wb = wb ? [Math.min(wb[0], b[0]), Math.min(wb[1], b[1]), Math.max(wb[2], b[2]), Math.max(wb[3], b[3])] : b; }
  const q = 512 / lo, cx = (wb[0] + wb[2]) / 2 * q, cy = (wb[1] + wb[3]) / 2 * q, ws = Math.min(1024, Math.max(wb[2] - wb[0], wb[3] - wb[1]) * q + 8), cs = ws / k, fs = Math.max(48, Math.min(Math.round(cs), 320, Math.floor(16000 / n))), F = []; let box = null;
  for (let i = 0; i < n; i++) { const c = A.render(mo, dur * i / n, fs, ws, cx, cy), b = alphaBox(c); F.push(c); if (b) box = box ? [Math.min(box[0], b[0]), Math.min(box[1], b[1]), Math.max(box[2], b[2]), Math.max(box[3], b[3])] : b; }
  const u = cs / fs, vx = box[0] * u - PAD, vy = box[1] * u - PAD, vw = (box[2] - box[0]) * u + PAD * 2, vh = (box[3] - box[1]) * u + PAD * 2, V = []; const base = performance.now() - t0;
  for (const [nm, f, ql] of WAY) { tell(nm); await wait(20); const t1 = performance.now();
    const s = Math.min(360 / Math.max(vw, vh), Math.sqrt(6400000 / (n * vw * vh)), 16000 / (n * vw), 4) * f, w = Math.max(8, Math.floor(vw * s + 1e-6)), h = Math.max(8, Math.round(vh * s)), st = mk(w * n, h), sg = st.getContext('2d'), fr = mk(w, h), fg = fr.getContext('2d');
    for (let i = 0; i < n; i++) { fg.clearRect(0, 0, w, h); fg.drawImage(F[i], -vx * s, -vy * s, cs * s, cs * s); sg.drawImage(edgeOf(fr, 0, 0, w, h, SEAL_R, '#fff', false, s), i * w, 0); sg.drawImage(fr, i * w, 0); }
    const t2 = performance.now(), im = await enc(st, ql), id = 'q' + it.k + V.length;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><style>@keyframes ${id}{from{transform:translateX(0)}to{transform:translateX(${-n * w}px)}}</style><image x="0" y="0" width="${n * w}" height="${h}" href="${im}" style="animation:${id} ${dur}s steps(${n}) infinite"/></svg>`;
    V.push({ nm, w, h, kb: Math.round(svg.length / 1024), fmt: (/^data:image\/(\w+)/.exec(im) || [])[1], ms: Math.round(performance.now() - t1), ems: Math.round(performance.now() - t2), u: URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })) }); }
  const o = [0, 1, 2, 3]; for (let i = 3; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; }   // 섞기 = 어느 게 지금 것인지 모르게
  return { k: it.k, n: it.n, fr: n, base: Math.round(base), r: vw / vh, V, o };
}
async function ready() {
  if (S.out.length) return; say('⏳ 준비해요');
  if (!S.st) { const r = await fetch('testmo/st.json?t=' + Date.now(), { cache: 'no-store' }); if (!r.ok) throw new Error('st.json ' + r.status); S.st = await r.json(); }
  if (!window.moApp) { if (typeof PaperView === 'undefined') await jsNeed('paint'); await jsNeed('motion'); }
  if (!document.getElementById('moRoot')) { const h = document.createElement('div'); h.style.cssText = 'position:fixed;left:-9999px;top:0;width:10px;height:10px;overflow:hidden'; document.body.appendChild(h); const pp = window.ppMoPics; window.ppMoPics = () => []; try { window.moBoot(h).hidden = true; } finally { window.ppMoPics = pp; } }
  const L = ['bear', 'magic', 'jelly'].map(k => S.st.find(x => x.k === k)), out = []; for (let i = 0; i < L.length; i++) out.push(await bakeSeal(window.moApp, L[i], nm => say(`⏳ 굽는 중 ${L[i].n} (${i + 1} / ${L.length}) · 앱을 그대로 두세요`))); S.out = out;
}
/* 👀 비교판 = 다이어리 종이 위에 네 장 */
let BD = null;
function board() {
  if (!BD) { BD = document.createElement('div'); BD.id = 'tmoB'; document.body.appendChild(BD); ['pointerdown', 'touchstart', 'mousedown', 'click'].forEach(k => BD.addEventListener(k, e => e.stopPropagation()));
    BD.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset, X = S.out[S.page]; if (d.z) S.size = +d.z; else if (d.p) S.page = Math.max(0, Math.min(S.out.length - 1, S.page + (+d.p))); else if (d.v) { const p = S.pick[X.k] || (S.pick[X.k] = {}); p[d.i] = p[d.i] === d.v ? '' : d.v; } else if (d.x) { BD.remove(); BD = null; say('✅ 골랐어요 · ② 를 눌러요'); paint(); return; }
      if (d.v) BD.querySelectorAll(`button[data-i="${d.i}"]`).forEach(q => q.classList.toggle('on', S.pick[X.k][d.i] === q.dataset.v)); else board(); }); }
  BD.classList.toggle('big', S.size > 200); const X = S.out[S.page], p = S.pick[X.k] || {}, last = S.page === S.out.length - 1;
  BD.innerHTML = `<div class="t"><b>👀 ${X.n} (${S.page + 1} / ${S.out.length})</b><span>크기 ${[120, 180, 280].map(z => `<button data-z="${z}" class="${S.size === z ? 'on' : ''}">${z === 120 ? '작게' : z === 180 ? '보통' : '크게'}</button>`).join('')}</span></div>
  <p>네 장 중 용량이 다른 것들이 섞여 있어요 · 하나씩 보고 눌러 주세요</p><div class="g">${X.o.map((v, i) => `<div class="c"><div class="im" style="height:${Math.round(S.size / Math.max(1, X.r)) + 10}px"><img src="${X.V[v].u}" style="width:${Math.round(S.size * Math.min(1, X.r))}px" alt=""></div><b>${'가나다라'[i]}</b><div><button data-i="${v}" data-v="ok" class="${p[v] === 'ok' ? 'on' : ''}">😊 괜찮아요</button><button data-i="${v}" data-v="bad" class="${p[v] === 'bad' ? 'on' : ''}">😕 흐려요</button></div></div>`).join('')}</div>
  <div class="t">${S.page ? '<button data-p="-1">◀ 앞</button>' : '<span></span>'}${last ? '<button data-x="1" class="on">✅ 다 봤어요</button>' : '<button data-p="1" class="on">다음 ▶</button>'}</div>`;
}
async function open() { if (S.busy) return; S.busy = 1; paint(); try { await ready(); S.page = 0; board(); say('👀 비교판이 떴어요'); } catch (e) { S.err.push(String(e && e.message || e)); say('❌ ' + (e && e.message || e)); } S.busy = 0; paint(); }
/* 예전 시험 스티커 떼기 */
const mine = () => [...document.querySelectorAll('#canvasArea .element-box')].filter(el => { const im = el.querySelector('img'), s = im && im.getAttribute('src') || ''; return s.includes('tmoA_') || s.includes('tmoC_'); });
function clearMine() { const L = mine(); L.forEach(el => el.remove()); if (L.length) try { if (typeof saveData === 'function') saveData(false); } catch (e) { S.err.push('saveData ' + e.message); } return L.length; }
function report() {
  const ua = navigator.userAgent, sv = (/Version\/([\d.]+)/.exec(ua) || /Chrome\/([\d.]+)/.exec(ua) || [])[1] || '?', o = ['🧪 모션 시험 2 (testmo2 · 씰 용량 · 기억하기)', '때 : ' + new Date().toLocaleString('ko-KR'), `기기 : ${/Chrome\//.test(ua) ? '크롬' : '사파리'} ${sv} · 배율 ${devicePixelRatio} · 창 ${innerWidth}×${innerHeight} · 터치 ${navigator.maxTouchPoints}`, '', '[씰 용량] 진짜 씰과 같은 굽기 · 눈으로 본 것'];
  S.out.forEach(X => { o.push(`  ${X.n} (${X.fr}장 · 장면 그리기 ${X.base}ms)`); X.V.forEach((v, i) => { const p = (S.pick[X.k] || {})[i]; o.push(`    ${v.nm} : ${v.kb}KB ${v.fmt} ${v.w}×${v.h} · 굽기 ${v.ms}ms (압축 ${v.ems}ms) · ${p === 'ok' ? '😊 괜찮아요' : p === 'bad' ? '😕 흐려요' : '말 안 함'} · 자리 ${'가나다라'[X.o.indexOf(i)]}`); }); });
  if (!S.out.length) o.push('  아직 안 봤어요'); o.push('', S.lab || '[만들기 화면] 아직 안 쟀어요', '', '한마디 : ' + ((P && P.querySelector('#tmoMemo') || {}).value || '없음'), '오류 : ' + (S.err.length ? S.err.slice(0, 8).join(' | ') : '없음')); return o.join('\n');
}
async function send(b) {
  b.disabled = true; b.textContent = '📤 보내는 중…'; const text = report(); let why = '';
  try { const r = await fetch(MALANG_SERVER + '/tl', { method: 'POST', headers: { 'content-type': 'text/plain' }, body: JSON.stringify({ kind: 'testmo2', text }) }), j = await r.json(); if (!j.ok) why = j.error === 'wait' ? '30초 뒤에 다시 눌러 주세요' : j.error || r.status; } catch (e) { why = '인터넷'; }
  b.disabled = false; b.textContent = why ? '📤 다시 보내기' : '✅ 보냈어요 · 또 보내기';
  if (why) { say('❌ 못 보냈어요 (' + why + ') · 아래 글을 복사해 주세요'); const t = P.querySelector('#tmoTxt'); t.hidden = false; t.value = text; } else say('✅ 보냈어요 · 관리센터가 켜져 있으면 1분 안에 도착해요');
}
/* 🎬 만들기 화면 (따로 된 창 · 모션 사본) */
function lab() {
  if (S.busy || S.lab_on) return; S.lab_on = 1; const f = document.createElement('iframe'); f.src = 'testmo/lab.html?t=' + Date.now(); f.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:2147483300;background:#fff';
  const end = t => { removeEventListener('message', on); clearTimeout(T); f.remove(); S.lab_on = 0; if (t) { S.lab = t; say('✅ 만들기 화면을 쟀어요'); } else say('만들기 화면 재기를 멈췄어요'); paint(); };
  const on = e => { if (e.source === f.contentWindow && e.data && e.data.tmo) end(e.data.text); }, T = setTimeout(() => { S.err.push('만들기 화면 시간 넘김'); end(''); }, 240000); addEventListener('message', on); document.body.appendChild(f);
}
/* 기록창 */
let P = null; const css = document.createElement('style');
css.textContent = `#tmoBtn{position:fixed;right:14px;bottom:14px;z-index:1600;padding:10px 14px;border-radius:999px;border:2px solid #f1a7c2;background:#fff;color:#c2457a;font:800 14px sans-serif;box-shadow:0 3px 10px rgba(120,40,70,.2)}
#tmoP{position:fixed;left:10px;top:56px;width:264px;max-height:calc(100vh - 150px);overflow:auto;z-index:5000;background:#fffafc;border:2px solid #f1a7c2;border-radius:16px;padding:0 12px 12px;font:600 13px/1.45 sans-serif;color:#5b3a47;box-shadow:0 6px 20px rgba(120,40,70,.25);-webkit-user-select:none;user-select:none}
#tmoP .h{position:sticky;top:0;background:#fffafc;display:flex;justify-content:space-between;align-items:center;padding:10px 0 6px;font-weight:800;touch-action:none;cursor:move}
#tmoP button{font:700 13px sans-serif;border:1.5px solid #f1a7c2;background:#fff;color:#a63d68;border-radius:10px;padding:9px 10px;margin:3px 0}#tmoP button.w{width:100%}#tmoP button.on{background:#ffd9e6}#tmoP button:disabled{opacity:.5}
#tmoP .x{border:0;background:none;padding:4px 8px;font-size:16px}#tmoSay{background:#fff0f5;border-radius:8px;padding:6px 8px;margin:4px 0}#tmoP textarea{width:100%;box-sizing:border-box;border:1.5px solid #f1cbd8;border-radius:8px;font:13px sans-serif;padding:6px;-webkit-user-select:text;user-select:text}#tmoP details{border-top:1px dashed #f1cbd8;padding:4px 0}#tmoP.fold>*:not(.h){display:none!important}
#tmoB{position:fixed;inset:0;z-index:2147483200;background:#fff8ee repeating-linear-gradient(#fff8ee 0 34px,#f3dcc8 34px 35px);overflow:auto;padding:14px 18px;box-sizing:border-box;font:600 14px/1.4 sans-serif;color:#5b3a47;-webkit-user-select:none;user-select:none}#tmoB .t{display:flex;justify-content:space-between;align-items:center;max-width:1160px;margin:0 auto}#tmoB p{text-align:center;margin:6px 0}
#tmoB .g{display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:8px;max-width:1160px;margin:0 auto 10px;text-align:center}#tmoB.big .g{grid-template-columns:1fr 1fr}#tmoB .im{display:flex;align-items:center;justify-content:center}#tmoB img{display:block;-webkit-touch-callout:none;pointer-events:none}#tmoB button{font:700 14px sans-serif;border:1.5px solid #f1a7c2;background:#fff;color:#a63d68;border-radius:10px;padding:9px 11px;margin:3px}#tmoB button.on{background:#ff9bbd;color:#fff}`;
document.head.appendChild(css);
let msg = '① 부터 차례로 해 보세요'; const say = t => { msg = t; const e = P && P.querySelector('#tmoSay'); if (e) e.textContent = t; };
function paint() {
  if (!P) return; const memo = (P.querySelector('#tmoMemo') || {}).value || '', dis = S.busy ? ' disabled' : '', N = Object.values(S.pick).reduce((n, p) => n + Object.values(p).filter(Boolean).length, 0), old = mine().length;
  P.innerHTML = `<div class="h"><span>🧪 모션 시험 2</span><span><button class="x" data-a="fold">${S.fold ? '▾' : '▴'}</button><button class="x" data-a="x">✕</button></span></div><div id="tmoSay"></div>
  <button class="w" data-a="see"${dis}>① 👀 씰 네 장 비교하기${N ? ` ✅ ${N} / 12` : ''}</button><small>처음엔 굽느라 몇 분 걸려요 · 그동안 화면이 멈춘 것처럼 보여도 기다려 주세요</small>
  <button class="w" data-a="lab"${dis}>② 🎬 만들기 화면 재기 (2분쯤 · 저절로)${S.lab ? ' ✅' : ''}</button><textarea id="tmoMemo" rows="2" placeholder="하고 싶은 말 (안 적어도 돼요)"></textarea>
  <button class="w on" data-a="send"${dis}>③ 📤 결과 보내기</button>${old ? `<button class="w" data-a="clr"${dis}>🧹 지난 시험 스티커 ${old}개 떼기</button>` : ''}<textarea id="tmoTxt" rows="5" hidden readonly></textarea>`;
  P.querySelector('#tmoMemo').value = memo; say(msg); P.classList.toggle('fold', !!S.fold);
}
function show() {
  if (P) return; P = document.createElement('div'); P.id = 'tmoP'; document.body.appendChild(P); paint();
  ['pointerdown', 'touchstart', 'mousedown', 'click'].forEach(k => P.addEventListener(k, e => e.stopPropagation()));
  P.addEventListener('pointerdown', e => { const h = e.target.closest('.h'); if (!h || e.target.closest('button')) return; const r = P.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top, mv = v => { P.style.left = Math.max(0, Math.min(innerWidth - 80, v.clientX - dx)) + 'px'; P.style.top = Math.max(0, Math.min(innerHeight - 60, v.clientY - dy)) + 'px'; }, up = () => { removeEventListener('pointermove', mv, true); removeEventListener('pointerup', up, true); }; addEventListener('pointermove', mv, true); addEventListener('pointerup', up, true); });
  P.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a; if (a === 'fold') { S.fold = !S.fold; paint(); } else if (a === 'x') { P.remove(); P = null; } else if (a === 'see') open(); else if (a === 'lab') lab(); else if (a === 'send') send(b); else if (a === 'clr') { say(`🧹 ${clearMine()}개를 떼었어요`); paint(); } });
}
const b = document.createElement('button'); b.id = 'tmoBtn'; b.type = 'button'; b.textContent = '🧪 모션 시험 2'; b.hidden = true; document.body.appendChild(b);
b.onclick = () => show();
setInterval(() => { const on = typeof isCoverOpen !== 'undefined' && !!isCoverOpen; b.hidden = !on || !!P; }, 700);
window.tmoTest = { S, mine, report };
})();
