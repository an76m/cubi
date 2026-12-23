/* 말랑달콤 다이어리 - iptest/iptest.js
   🧪 아이패드 자동 시험 = ⚡ 모양 (셰이더) ↔ 💠 모양 (자바스크립트) (도련 12-23 '아이패드에 들어가면 알아서 테스트 창이 뜨고 결과도 알아서 보내지고')
   - 불러오는 곳 = index.html 맨 끝 한 줄 (아이패드에서 처음 한 번 · 또는 주소 ?iptest)
   - 재는 것 : 예시 모양 8개 (iptest/rec.json = 💠 모양 예시 레시피 그대로) 마다
     ① 만들기 = 자바스크립트 (거리 → 테두리 따기 · js/shapekit.js) ↔ 셰이더 (js/glshape.js) 처음 · 값만 바꿔 다시 (슬라이더)
     ② 용량 = 그림 (앱 굽기) ↔ 레시피 (⚡ 모양 스티커 글)
     ③ 다이어리 = ⚡ 모양 스티커 1 · 10 · 30장을 페이지에 붙였을 때 다 보일 때까지 ↔ 그림 스티커
   - 결과 = 말랑달콤 서버 /tl (kind gshp) → 관리센터 tlPull → 다운로드\말랑달콤\시험기록 · 보내면 다시 안 떠요 (gs_t1)
   - ⚠ 시험이 끝나면 지워요 (iptest 폴더 · index.html 한 줄 · 서버 /tl · 관리센터 tlPull) */
(function () {
'use strict';
if (window.__gsT) return; window.__gsT = 1;
const RUN = 6, KIND = 'gshp' + RUN, KEY = 'gs_t' + RUN, NOTE = '시험 5 그대로 + png ↔ webp (앱 엔진 imgsmall) 만드는 시간 · 크기';   // 🔢 시험 회차 (index.html 한 줄의 gs_t 와 같게)
const wait = ms => new Promise(r => setTimeout(r, ms)), now = () => performance.now(), R1 = v => Math.round(v * 10) / 10;
const box = document.createElement('div');
box.style.cssText = 'position:fixed;z-index:2147483000;left:50%;top:50%;transform:translate(-50%,-50%);width:min(560px,92vw);max-height:80vh;overflow:auto;background:#fff;border:3px solid #9b82e6;border-radius:18px;box-shadow:0 10px 40px #0004;padding:16px 18px;font:15px/1.5 sans-serif;color:#4e3a78';
box.innerHTML = '<b style="font-size:18px">🧪 ⚡ 모양 시험 ' + RUN + '</b><div id="gsTs" style="margin:8px 0">준비 중…</div><pre id="gsTo" style="white-space:pre-wrap;font-size:12px;background:#f6f2ff;border-radius:10px;padding:8px;max-height:40vh;overflow:auto"></pre><div id="gsTsk" style="position:relative;height:120px;overflow:hidden;background:#fbf7ff;border-radius:10px"></div><button id="gsTx" style="margin-top:10px;font:inherit;padding:6px 14px;border-radius:12px;border:2px solid #9b82e6;background:#f1ebff" hidden>닫기</button>';
const say = t => { box.querySelector('#gsTs').textContent = t; }, out = [], log = t => { out.push(t); box.querySelector('#gsTo').textContent = out.join('\n'); };
async function run() {
  for (let i = 0; i < 60 && !(window.jsNeed && document.body); i++) await wait(500);
  const bt = document.createElement('button'); bt.textContent = '🧪 시험 ' + RUN; bt.style.cssText = 'position:fixed;z-index:2147483647;right:12px;top:45%;font:700 15px sans-serif;padding:10px 16px;border-radius:16px;border:2px solid #9b82e6;background:#f1ebff;color:#5a3fb0;box-shadow:0 4px 14px #0003';   // 🔘 도련 님이 누를 때만 (12-23 '다음부턴 내가 테스트 버튼을 누르게')
  document.body.appendChild(bt); await new Promise(ok => { bt.onclick = ok; }); bt.remove();
  document.body.appendChild(box); say('엔진 불러오는 중…');
  await jsNeed('glshape'); const K = window.ShapeKit, G = window.GlShape; if (!K || !G) { say('엔진을 못 불러왔어요'); return; }
  const gl = document.createElement('canvas').getContext('webgl2'), di = gl && gl.getExtension('WEBGL_debug_renderer_info');
  log('시험 ' + RUN + ' · ' + NOTE); log('기기 = ' + navigator.userAgent); log('그래픽 = ' + (gl ? (di ? gl.getParameter(di.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)) : 'WebGL2 없음') + ' · 셰이더 = ' + (G.ok() ? '돼요' : '안 돼요') + ' · 한꺼번에 준비 = ' + (gl && gl.getExtension('KHR_parallel_shader_compile') ? '돼요' : '안 돼요'));
  if (!G.ok()) { await send(); return; }
  const REC = await fetch('iptest/rec.json?v=5').then(r => r.json()), W = 900, H = 1269, u = 3;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const cx = cv.getContext('2d');
  const bake = async c => { try { if (window.imgBakeBest) return (await imgBakeBest(c)).url; } catch (e) { } return c.toDataURL('image/webp', .9); };
  /* 자바스크립트 만들기 = 그림판 shpBuild 의 무거운 셈 (거리장 + 테두리 따기 · 칸 1.6) */
  const jsBuild = L => { Object.assign(K.CTX, { x0: -W / 2 / u, y0: -H / 2 / u, x1: W / 2 / u, y1: H / 2 / u }); let n = 0; L.forEach(sh => { const F = K.compile(sh.steps); if (F) n += K.loops(F, -W / 2 / u - 2, -H / 2 / u - 2, W / 2 / u + 2, H / 2 / u + 2, 1.6).length; }); return n; };
  /* ⚡ 모양 스티커 글 (그림판 gsSvg 와 같은 모양 · 기본값 빼기) */
  const DEF = { ox: 0, oy: 0, sx: 1, sy: 1, r: 0 }, sm = sh => { const o = {}; Object.keys(sh).forEach(k => { if (k === 'steps' || k === 'id' || k === 'gpu' || DEF[k] === sh[k]) return; o[k] = sh[k]; }); o.s = sh.steps.map(st => { const d = K.P[st.t] ? K.P[st.t].d : {}, v = {}; Object.keys(st.v).forEach(k => { if (JSON.stringify(st.v[k]) !== JSON.stringify(d[k])) v[k] = st.v[k]; }); const q = { t: st.t }; if (Object.keys(v).length) q.v = v; if (!st.on) q.o = 0; return q; }); return o; };
  const gsUrl = (L, vb, wh) => { const J = { v: 1, u, W, H, E: { r: 14, c: '#ffffff' }, L: [L.map(sm)] }, t = JSON.stringify(J).replace(/`/g, '\\u0060').replace(/&/g, '\\u0026').replace(/</g, '\\u003c').replace(/"/g, '`');
    return svgData(`<svg data-gs="${t}" xmlns="http://www.w3.org/2000/svg" width="${wh[0]}" height="${wh[1]}" viewBox="${vb.join(' ')}"></svg>`); };
  const SUM = { jb: 0, g1: 0, g2: 0, js2: 0, im: 0, gs: 0 }, ST = [];
  log('\n예시 | JS 만들기 ms | ⚡ 처음 ms | ⚡ 다시 ms | JS 다시 ms | 그림 KB | 레시피 KB');
  for (const [i, E] of REC.entries()) { say(`예시 ${i + 1} / ${REC.length} · ${E.n}`); await wait(50);
    const L = E.L.map(sh => Object.assign(JSON.parse(JSON.stringify(sh)), { gpu: 1 }));
    let t = now(); jsBuild(E.L); const jb = now() - t;
    t = now(); cx.clearRect(0, 0, W, H); G.paint(cx, W, H, L, u); cx.getImageData(0, 0, 1, 1); const g1 = now() - t;
    let g2 = 0; for (let k = 0; k < 10; k++) { const s0 = L[L.length - 1].steps.find(q => q.v && typeof q.v.r === 'number'); if (s0) s0.v.r *= k % 2 ? 1 / 1.02 : 1.02; t = now(); cx.clearRect(0, 0, W, H); G.paint(cx, W, H, L, u); cx.getImageData(0, 0, 1, 1); g2 += now() - t; } g2 /= 10;
    let js2 = 0; for (let k = 0; k < 3; k++) { t = now(); jsBuild(E.L); js2 += now() - t; } js2 /= 3;
    cx.clearRect(0, 0, W, H); G.paint(cx, W, H, L, u); const d = cx.getImageData(0, 0, W, H).data; let x0 = W, y0 = H, x1 = 0, y1 = 0; for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (d[(y * W + x) * 4 + 3] > 16) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    x0 = Math.max(0, x0 - 18); y0 = Math.max(0, y0 - 18); x1 = Math.min(W, x1 + 18); y1 = Math.min(H, y1 + 18); const cw = x1 - x0, ch = y1 - y0, c2 = document.createElement('canvas'); c2.width = cw; c2.height = ch; c2.getContext('2d').drawImage(cv, x0, y0, cw, ch, 0, 0, cw, ch);
    const im = await bake(c2), gs = gsUrl(E.L, [x0, y0, cw, ch], [cw, ch]); ST.push({ im, gs, n: E.n });
    SUM.jb += jb; SUM.g1 += g1; SUM.g2 += g2; SUM.js2 += js2; SUM.im += im.length; SUM.gs += gs.length;
    log(`${E.n} | ${R1(jb)} | ${R1(g1)} | ${R1(g2)} | ${R1(js2)} | ${R1(im.length / 1024)} | ${R1(gs.length / 1024)}`); }
  log(`합계 | ${R1(SUM.jb)} | ${R1(SUM.g1)} | ${R1(SUM.g2 * 1)} | ${R1(SUM.js2)} | ${R1(SUM.im / 1024)} | ${R1(SUM.gs / 1024)}`);
  /* 📔 다이어리 = 스티커 N 장 · 가 = 지금 길 (img → js/fxlive.js → 셰이더 → png 파일) · 나눠 재기 = 같은 셈을 바로 불러 단계마다 */
  const sk = box.querySelector('#gsTsk'); let tw = 0;
  const uniq = S => S.gs.replace('%23ffffff', '%23ff' + String(1000 + (tw++ % 9000)).slice(-4));   // 테두리 색만 바꿔 = 다른 글 · 같은 짜임
  sk.className = 'canvas-area';   // 📔 페이지와 같은 짜임 (canvas-area > element-box > img) = 페이지 위 길 그대로
  const put = async (N, kind) => { sk.innerHTML = ''; const t0 = now(), A = [];
    for (let k = 0; k < N; k++) { const S = ST[k % ST.length], el = document.createElement('div'), im = new Image(); el.className = 'element-box'; el.style.cssText = `position:absolute;left:${(k % 10) * 9}%;top:${Math.floor(k / 10) * 38}px;width:36px;height:40px`; im.style.cssText = 'position:absolute;left:6px;top:6px;width:calc(100% - 12px);height:calc(100% - 12px)'; el.appendChild(im); sk.appendChild(el); im.src = kind === 'gs' ? uniq(S) : S.im; A.push(im); }
    const vis = im => kind === 'gs' ? !!im._gsv : im.complete && im.naturalWidth > 0;
    for (let i = 0; i < 600; i++) { if (A.every(vis)) break; await wait(10); } const t1 = now() - t0;
    for (let i = 0; i < 600; i++) { if (A.every(im => /^blob:|^data:image\/(webp|png)/.test(im.getAttribute('src') || ''))) break; await wait(20); }
    return [R1(t1), A.filter(vis).length, R1(now() - t0)]; };
  const TMr = () => Object.assign(G.TM, { gen: 0, comp: 0, bake: 0, draw: 0, n: 0 });
  const split = async (N, how) => { G.OPT.seg = how !== 'bake'; const U = Array.from({ length: N }, (_, k) => uniq(ST[k % ST.length])), t0 = now(); await Promise.all(U.map(G.prep)); const comp = now() - t0;   // 준비 = 맡긴 때부터 다 될 때까지 (겹친 시간은 한 번만)
    TMr(); G.TM.on = true; G.OPT.fine = how !== 'rough'; let blob = 0;
    const C = await Promise.all(U.map(how === 'one' ? G.picA : G.picB));
    if (how !== 'nofile') { const t1 = now(); for (const c of C) { if (!c) continue; await new Promise(ok => c.toBlob(ok)); } blob = now() - t1; }
    G.TM.on = false; G.OPT.fine = true; G.OPT.seg = true; const T = G.TM; return `${R1(now() - t0)}ms = 준비 ${R1(comp)} · 재료 ${R1(T.bake)} · 그리기 ${R1(T.draw)} · 셰이더 글 ${R1(T.gen)} · 파일 ${R1(blob)}`; };
  log('\n다이어리 붙이기 (페이지 위 · 보일 때까지) · 그림 = 그림 스티커 · ⚡ = 지금 길 (처음 = 처음 보는 짜임 · 다시 = 같은 짜임 · png 까지 = 그림 파일로 바뀌는 데까지 · 이번부터 1.5초 쉬고 시작)');
  for (const N of [1, 10, 30]) { say(`다이어리 스티커 ${N}장`); const a = await put(N, 'im'); await wait(300); G.reset(); const b = await put(N, 'gs'); await wait(300); const c = await put(N, 'gs'); log(`${N}장 · 그림 ${a[0]}ms · ⚡ 처음 ${b[0]}ms (png 까지 ${b[2]}) · ⚡ 다시 ${c[0]}ms (png 까지 ${c[2]}) · ${b[1]} · ${c[1]}장`); await wait(300); }
  sk.innerHTML = ''; log('\n나눠 재기 (스티커 10장 · 30장) · 합계 = 준비 (컴파일) · 재료 그림 (점 부품) · 그리기 · 셰이더 글 만들기 · png 파일');
  for (const N of [10, 30]) { say(`나눠 재기 ${N}장`);
    G.reset(); log(`${N}장 처음 · png : ` + await split(N, 'png')); await wait(300);
    log(`${N}장 다시 · png : ` + await split(N, 'png')); await wait(300);
    G.reset(); log(`${N}장 처음 · 파일 없이 : ` + await split(N, 'nofile')); await wait(300);
    log(`${N}장 다시 · 파일 없이 : ` + await split(N, 'nofile')); await wait(300);
    log(`${N}장 다시 · 한 장씩 (시험 4 길) : ` + await split(N, 'one')); await wait(300);
    G.reset(); log(`${N}장 처음 · 점 부품 = 예전 재료 그림 : ` + await split(N, 'bake')); await wait(300);
    log(`${N}장 다시 · 점 부품 = 예전 재료 그림 : ` + await split(N, 'bake')); await wait(300);
  }
  log('\npng ↔ webp (화면용 그림 파일 · 스티커 10장 · 30장) · 시간 = 다 만드는 데 · 크기 = 모두 더한 것');
  { const t0 = now(), w = await IMGS.webpLoad(); log(`webp 프로그램 받기 (처음 한 번) : ${R1(now() - t0)}ms · ${w ? '받음' : '못 받음 = 브라우저 굽기'}`); }
  for (const N of [10, 30]) { say(`png ↔ webp ${N}장`);
    const C = (await Promise.all(Array.from({ length: N }, (_, k) => G.picB(uniq(ST[k % ST.length]))))).filter(Boolean);
    let t0 = now(), sz = 0, ty = ''; for (const c of C) { const b = await new Promise(ok => c.toBlob(ok)); sz += b.size; } log(`${N}장 · png (사파리 기본) : ${R1(now() - t0)}ms · ${R1(sz / 1024)}KB`);
    t0 = now(); sz = 0; for (const c of C) { const b = await new Promise(ok => c.toBlob(ok, 'image/webp', .9)); sz += b.size; ty = b.type; } log(`${N}장 · 브라우저 webp : ${R1(now() - t0)}ms · ${R1(sz / 1024)}KB · 나온 것 = ${ty}`);
    t0 = now(); sz = 0; const H = {}; for (const c of C) { const r = imgBakeInfo(c); sz += Math.round((r.url.length - r.url.indexOf(',') - 1) * 3 / 4); H[r.how] = (H[r.how] || 0) + 1; await wait(0); } log(`${N}장 · webp (앱 엔진 imgsmall) : ${R1(now() - t0)}ms · ${R1(sz / 1024)}KB · ${Object.entries(H).map(e => e.join(' ')).join(' · ')}`);
    await wait(300); }
  sk.innerHTML = ''; say('결과 보내는 중…'); await send();
}
async function send(again) {
  try { const r = await fetch(MALANG_SERVER + '/tl', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ kind: KIND, text: out.join('\n') }) }).then(r => r.json());
    if (!r || !r.ok) throw new Error(r && r.error || '서버'); try { localStorage.setItem(KEY, '1'); } catch (e) { } say('✅ 결과를 보냈어요 · 닫아도 돼요'); }
  catch (e) { if (!again) { say('보내기 실패 · 30초 뒤 한 번 더 (' + e.message + ')'); await wait(30000); return send(true); } say('❌ 보내지 못했어요 (' + e.message + ')'); }
  const x = box.querySelector('#gsTx'); x.hidden = false; x.onclick = () => box.remove(); }
run().catch(e => { log('오류 ' + (e && e.message)); send(); });
})();
