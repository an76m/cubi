/* 🧪 임시 시험 (도련 12-19 '다이어리에 적당한 크기로 css · svg · 모션 스티커를 섞어서 붙여 보기') — 롤백 = 이 파일 + img/testex.json + index.html 의 testmix.js 한 줄 + js/motion.js exList · exGet 두 줄 지우기
   - 오른쪽 아래 🧪 섞어 붙이기 단추 → 한 시트 = 🎬 모션 예시 8개 (이 기기에서 지금 씰 도안완료 방식으로 굽기 · 테두리 + 그림 한 장 · 1928)
       + 🧩 CSS · SVG 예시 12개 (12-16 시험 그림 img/testex.json · 흰 테두리만 지금 방식으로 = 필터 빼고 · 움직이는 층 테두리는 그 층의 일부로 같이 움직여요 · js/padpaint.js edgeArt · borderCopy)
   - 크기 = 긴 쪽 180px (실제 씰처럼) · 다이어리 떼는 화면 (js/stickerpeel.js) · 내 것이 아니라서 서랍 · 드라이브 수량은 그대로예요 */
(function () {
'use strict';
const PW = 600, PH = 600, SEAL_R = 14;   // 시험 종이 · 씰 테두리 두께 (js/padpaint.js SEAL_R)
const n1 = v => Math.round(v * 10) / 10;
const mkCv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const alphaBox = c => { const W = c.width, H = c.height, d = c.getContext('2d').getImageData(0, 0, W, H).data; let x0 = W, y0 = H, x1 = -1, y1 = -1; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } return x1 < 0 ? null : [x0, y0, x1 + 1, y1 + 1]; };
function bake(A, mo) {
  const I = A.info(mo), dur = Math.max(.1, +I.dur || 1), n = Math.max(1, Math.min(150, Math.round(dur * ANIM_FPS))), M = Math.max(PW, PH), k = 512 / M;
  const lo = 192; let wb = null;
  for (let i = 0; i < n; i++) { const b = alphaBox(A.render(mo, dur * i / n, lo, 512)); if (b) wb = wb ? [Math.min(wb[0], b[0]), Math.min(wb[1], b[1]), Math.max(wb[2], b[2]), Math.max(wb[3], b[3])] : b; }
  if (!wb) return null;
  const q = 512 / lo, cx = (wb[0] + wb[2]) / 2 * q, cy = (wb[1] + wb[3]) / 2 * q, ws = Math.min(1024, Math.max(wb[2] - wb[0], wb[3] - wb[1]) * q + 8), cs = ws / k;
  const fs = Math.max(48, Math.min(Math.round(cs), 320, Math.floor(16000 / n))), st = mkCv(fs * n, fs), sx = st.getContext('2d');
  for (let i = 0; i < n; i++) sx.drawImage(A.render(mo, dur * i / n, fs, ws, cx, cy), i * fs, 0);
  let u = '', fmt = 'webp'; try { u = st.toDataURL('image/webp', .82); } catch (e) { } if (!/^data:image\/webp/.test(u)) { u = st.toDataURL('image/png'); fmt = 'png'; }
  return { u, fmt, n, fs, dur, W: fs * n, rect: [PW / 2 + (cx - 256) / k - cs / 2, PH / 2 + (cy - 256) / k - cs / 2, cs], first: A.render(mo, dur * .5, 140, ws, cx, cy) };
}
function edgeOf(src, sx, sy, w, h, r, col, sh, k) {                        // src 의 (sx, sy, w, h) 칸 모양 → 테두리 (+그림자) 만 그린 캔버스 (k = 그림 px / 종이 px)
    const c = mkCv(w, h), g = c.getContext('2d'); g.drawImage(src, sx, sy, w, h, 0, 0, w, h);
    const im = g.getImageData(0, 0, w, h), a = im.data, N = w * h, d = new Float32Array(N), BIG = 1e9;
    for (let i = 0; i < N; i++) d[i] = a[i * 4 + 3] > 8 ? 0 : BIG;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; let v = d[i]; if (!v) continue; if (x) v = Math.min(v, d[i - 1] + 1); if (y) { v = Math.min(v, d[i - w] + 1); if (x) v = Math.min(v, d[i - w - 1] + 1.4142); if (x < w - 1) v = Math.min(v, d[i - w + 1] + 1.4142); } d[i] = v; }
    for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) { const i = y * w + x; let v = d[i]; if (!v) continue; if (x < w - 1) v = Math.min(v, d[i + 1] + 1); if (y < h - 1) { v = Math.min(v, d[i + w] + 1); if (x < w - 1) v = Math.min(v, d[i + w + 1] + 1.4142); if (x) v = Math.min(v, d[i + w - 1] + 1.4142); } d[i] = v; }
    const rr = r * k, m = /^#?([0-9a-f]{6})$/i.exec(String(col || '#fff').replace(/^#?([0-9a-f])([0-9a-f])([0-9a-f])$/i, '#$1$1$2$2$3$3')), cr = m ? parseInt(m[1].slice(0, 2), 16) : 255, cg = m ? parseInt(m[1].slice(2, 4), 16) : 255, cb = m ? parseInt(m[1].slice(4, 6), 16) : 255;
    for (let i = 0; i < N; i++) { const al = Math.max(0, Math.min(1, rr + .5 - d[i])); a[i * 4] = cr; a[i * 4 + 1] = cg; a[i * 4 + 2] = cb; a[i * 4 + 3] = Math.round(al * 255); }
    g.putImageData(im, 0, 0); if (!sh) return c;
    const o2 = mkCv(w, h), g2 = o2.getContext('2d'); g2.shadowColor = 'rgba(61,53,82,.35)'; g2.shadowOffsetY = 5 * k; g2.shadowBlur = 10 * k; g2.drawImage(c, 0, 0); return o2;   // 🔲 다이컷 그림자 (필터 feDropShadow dy 5 · 흐림 5 와 같게)
}
function newWay(B) {                                                             // = js/padpaint.js edgeArt (모션만 있는 씰) : 스티커 칸 (테두리 자리까지) 을 장면마다 한 장 = 테두리 아래 + 그림 → 그림 띠 하나
  if (B.nw) return B.nw;
  return B.nw = new Promise(ok => { const st = new Image(); st.onload = () => {
    const [x, y, s2] = B.rect, pad = SEAL_R + 2, vw = s2 + pad * 2, sc = Math.min(360 / vw, 16000 / (B.n * vw), 4), W = Math.max(8, Math.round(vw * sc));
    const strip = mkCv(W * B.n, W), sg = strip.getContext('2d'), fr = mkCv(W, W), fg = fr.getContext('2d');
    for (let i = 0; i < B.n; i++) { fg.clearRect(0, 0, W, W); fg.drawImage(st, i * B.fs, 0, B.fs, B.fs, pad * sc, pad * sc, s2 * sc, s2 * sc); sg.drawImage(edgeOf(fr, 0, 0, W, W, SEAL_R, '#fff', false, sc), i * W, 0); sg.drawImage(fr, i * W, 0); }
    let u = ''; try { u = strip.toDataURL('image/webp', .82); } catch (e) {} if (!/^data:image\/webp/.test(u)) u = strip.toDataURL('image/png');
    ok({ u, W, vb: [x - pad, y - pad, vw, vw] });
  }; st.src = B.u; });
}
async function newSvg(B, id) {
  const E = await newWay(B), vb = E.vb.map(n1), d = n1(B.dur * 1000) / 1000;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.join(' ')}" width="${vb[2]}" height="${vb[3]}"><style>@keyframes ${id}{to{transform:translateX(${-B.n * E.W}px)}}</style><svg x="${vb[0]}" y="${vb[1]}" width="${vb[2]}" height="${vb[3]}" viewBox="0 0 ${E.W} ${E.W}" overflow="hidden"><image x="0" y="0" width="${B.n * E.W}" height="${E.W}" href="${E.u}" style="animation:${id} ${d}s steps(${B.n}) infinite"/></svg></svg>`);
}

const SIDE = 180;   // 🧷 스티커 긴 쪽 (실제 씰처럼)
const fitSide = d => d.replace(/^<svg([^>]*?) width="[\d.]+" height="[\d.]+"/, (m, a) => { const vb = (/viewBox="([^"]+)"/.exec(d) || [])[1].split(/\s+/).map(Number), k = SIDE / Math.max(vb[2], vb[3]); return `<svg${a} width="${n1(vb[2] * k)}" height="${n1(vb[3] * k)}"`; });
const svgOfUrl = u => decodeURIComponent(u.slice(u.indexOf(',') + 1));
const urlOfSvg = d => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(d);
const BC_SHAPE = new Set(['path', 'rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon', 'text', 'tspan', 'textPath', 'use']), BC_SKIP = new Set(['defs', 'style', 'filter', 'clipPath', 'mask', 'pattern', 'marker', 'symbol', 'linearGradient', 'radialGradient', 'title', 'desc', 'metadata']);
async function borderCopy(part, E) {
    const doc = new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">${part}</svg>`, 'image/svg+xml'), root = doc.documentElement;
    if (!root || root.querySelector('parsererror')) return '';
    const col = E.c || '#fff', jobs = [];
    const walk = (el, inNone) => {                                          // inNone = 위 묶음이 칠 없음 (선만 · 그대로 물려받아요)
        for (const c of [...el.children]) {
            const t = c.localName;
            if (BC_SKIP.has(t)) { c.remove(); continue; }
            if (/^(animate|set|animateColor)$/.test(t) && /^(fill|stroke|stroke-width|stroke-opacity|fill-opacity|filter|color)$/.test(c.getAttribute('attributeName') || '')) { c.remove(); continue; }   // 선 그리기 (stroke-dasharray · dashoffset) 움직임은 그대로 = 테두리도 같이 그려져요
            c.removeAttribute('filter'); c.removeAttribute('mask');
            const st0 = c.getAttribute('style') || '', f0 = (c.getAttribute('fill') || (/(?:^|;)\s*fill\s*:\s*([^;!]+)/.exec(st0) || [])[1] || '').trim(), none = f0 ? /^(none|transparent)$/i.test(f0) || /^#([0-9a-f]{3}0|[0-9a-f]{6}00)$/i.test(f0) || /rgba\([^)]*,\s*0(\.0*)?\s*\)/i.test(f0) || c.getAttribute('fill-opacity') === '0' : inNone;   // 칠 없음 = none · 투명 색 (#rrggbb00 …)
            if (BC_SHAPE.has(t)) {
                const st = c.getAttribute('style') || '', fa = (c.getAttribute('fill') || (/fill\s*:\s*([^;]+)/.exec(st) || [])[1] || '').trim(), sa = (c.getAttribute('stroke') || (/stroke\s*:\s*([^;]+)/.exec(st) || [])[1] || '').trim();
                const sw = sa && sa !== 'none' ? (parseFloat(c.getAttribute('stroke-width') || (/stroke-width\s*:\s*([\d.]+)/.exec(st) || [])[1] || '1') || 1) : (none ? 1 : 0), noFill = none;
                c.setAttribute('style', `${st}${st && !/;\s*$/.test(st) ? ';' : ''}fill:${noFill ? 'none' : col}!important;stroke:${col}!important;stroke-width:${n1(sw + E.r * 2)}px!important;stroke-linejoin:round!important;stroke-linecap:round!important;${noFill ? '' : 'stroke-dasharray:none!important;'}fill-opacity:1!important;stroke-opacity:1!important;filter:none!important`);
                ['fill', 'stroke', 'stroke-width', 'fill-opacity', 'stroke-opacity'].concat(noFill ? [] : ['stroke-dasharray']).forEach(a => c.removeAttribute(a));
            } else if (t === 'image') jobs.push(c);
            walk(c, none);
        }
    };
    walk(root, false);
    for (const im of jobs) {                                               // 🖼 그림 = 그 모양 테두리 그림 (테두리만큼 넓혀서 · 같은 자리)
        const href = im.getAttribute('href') || im.getAttributeNS('http://www.w3.org/1999/xlink', 'href') || ''; if (!href) { im.remove(); continue; }
        try {
            const g = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('bc img')); i.src = href; });
            const w = parseFloat(im.getAttribute('width')) || g.naturalWidth, h = parseFloat(im.getAttribute('height')) || g.naturalHeight, x = parseFloat(im.getAttribute('x')) || 0, y = parseFloat(im.getAttribute('y')) || 0;
            const su = g.naturalWidth / Math.max(1e-6, w), pp = Math.ceil(E.r * su) + 1, W = g.naturalWidth + pp * 2, H = g.naturalHeight + pp * 2, cv = mkCv(W, H); cv.getContext('2d').drawImage(g, pp, pp);
            const pu = pp / su; im.setAttribute('href', cvUrlT(edgeOf(cv, 0, 0, W, H, E.r, col, false, su))); im.removeAttributeNS('http://www.w3.org/1999/xlink', 'href');
            im.setAttribute('x', n1(x - pu)); im.setAttribute('y', n1(y - pu)); im.setAttribute('width', n1(w + pu * 2)); im.setAttribute('height', n1(h + pu * 2));
        } catch (e) { im.remove(); }
    }
    const xs = new XMLSerializer(); return [...root.childNodes].map(n => xs.serializeToString(n)).join('').replace(/ xmlns(:xlink)?="[^"]*"/g, '');
}
const cvUrlT = c => { let u = ''; try { u = c.toDataURL('image/webp', .82); } catch (e) {} return /^data:image\/webp/.test(u) ? u : c.toDataURL('image/png'); };
async function cssNew(u) {                                                       // 🧩 예전 시험 그림 (씰 테두리 필터) → 지금 방식 (js/padpaint.js edgeArt) = 안 움직이는 층 테두리 한 장 + 움직이는 층 테두리는 그 층의 일부로 (같이 움직여요) + 그림
  let d = svgOfUrl(u); const vb = (/viewBox="([^"]+)"/.exec(d) || [])[1].split(/\s+/).map(Number), r = +((/id="mseal"[^>]*>\s*<feMorphology[^>]*radius="([\d.]+)"/.exec(d) || [])[1] || SEAL_R);
  const i = d.indexOf('<g filter="url(#mseal)">'); if (i < 0) return urlOfSvg(fitSide(d));
  const j = d.lastIndexOf('</g>'); const art = d.slice(i + '<g filter="url(#mseal)">'.length, j), head = d.slice(0, i), tail = d.slice(j + 4);
  const P = new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">${art}</svg>`, 'image/svg+xml').documentElement, xs = new XMLSerializer();
  const kids = [...P.childNodes].map(n => xs.serializeToString(n).replace(/ xmlns(:xlink)?="[^"]*"/g, '')), mov = k => /animation\s*:|<animate|<set\b/.test(k);
  const E = { r, c: '#fff', sh: false }, still = kids.filter(k => !mov(k)); let base = '';
  if (still.length) {
    const sv = (head + still.join('') + tail).replace(/(<svg[^>]*>)/, '$1<style>*{animation:none!important}</style>');
    const sc = Math.min(2, 2048 / Math.max(vb[2], vb[3])), W = Math.round(vb[2] * sc), H = Math.round(vb[3] * sc);
    const im = await new Promise((ok, no) => { const m = new Image(); m.onload = () => ok(m); m.onerror = no; m.src = urlOfSvg(sv); });
    const c = mkCv(W, H); c.getContext('2d').drawImage(im, 0, 0, W, H);
    base = `<image x="${vb[0]}" y="${vb[1]}" width="${vb[2]}" height="${vb[3]}" href="${cvUrlT(edgeOf(c, 0, 0, W, H, r, '#fff', false, sc))}"/>`;
  }
  const live = (await Promise.all(kids.filter(mov).map(k => borderCopy(k, E).catch(() => '')))).join('');
  return urlOfSvg(fitSide(animFps(head + base + live + art + tail)));
}
let CACHE = null, BUSY = false;
const b = document.createElement('button'); b.type = 'button'; b.id = 'testMixBtn'; b.textContent = '🧪 섞어 붙이기'; b.title = '시험용 · 모션 + CSS · SVG 예시 씰 스티커 시트';
b.style.cssText = 'position:fixed;right:14px;bottom:14px;z-index:1600;padding:10px 14px;border-radius:999px;border:2px solid #f1a7c2;background:#fff;color:#c2457a;font:800 14px sans-serif;cursor:pointer;box-shadow:0 3px 10px rgba(120,40,70,.2)';
b.onclick = async () => {
  if (BUSY) return;
  if (typeof isCoverOpen === 'undefined' || !isCoverOpen) { if (window.showMsg) showMsg('🧪 먼저 다이어리를 펼쳐요'); return; }
  if (!CACHE) {
    BUSY = true; const t0 = b.textContent;
    try {
      if (!window.moApp || !window.moApp.exGet) { if (typeof PaperView === 'undefined') await jsNeed('paint'); await jsNeed('motion'); /* 모션은 종이 보기 (paperview) 와 한 벌 */ if (!document.getElementById('moRoot')) { const h = document.createElement('div'); h.style.cssText = 'position:fixed;left:-9999px;top:0;width:10px;height:10px;overflow:hidden'; document.body.appendChild(h); const pp = window.ppMoPics; window.ppMoPics = () => []; try { window.moBoot(h).hidden = true; } finally { window.ppMoPics = pp; } }   /* 그림판이 안 열려 있어도 (그림판 층 목록을 묻지 않게) */ }
      const A = window.moApp, L = A.exList(), out = [];
      for (let i = 0; i < L.length; i++) { b.textContent = `🧪 굽는 중 ${i + 1} / ${L.length}`; await new Promise(r => setTimeout(r, 30)); const B = bake(A, JSON.stringify(A.exGet(L[i][0]))); if (B) out.push(urlOfSvg(fitSide(svgOfUrl(await newSvg(B, 'tmo' + i))))); }
      b.textContent = '🧪 CSS · SVG 준비 중'; const X = await (await fetch('img/testex.json', { cache: 'no-store' })).json(); for (const x of X) { try { out.push(await cssNew(x.u)); } catch (e) { console.warn('🧪 css 예시', e); } }
      CACHE = out;
    } catch (e) { console.warn('🧪 섞어 붙이기', e, e && e.stack); if (window.showMsg) showMsg('🧪 시험 스티커를 못 만들었어요'); }
    b.textContent = t0; BUSY = false; if (!CACHE) return;
  }
  if (window.openStickerPeel) openStickerPeel(CACHE, { stay: true });
};
document.body.appendChild(b);
})();
