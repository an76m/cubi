/* 말랑달콤 다이어리 - js/motion.js
   🎬 그림판 모션 칸 (도련 12-15 '모션도 다른 칸처럼 칸만 바뀌게 · 잘 되던 기능이 안 되거나 안 보이면 안 돼') : 예전 motion.html (iframe) 을 그림판과 같은 페이지 안으로
   - window.moBoot(host) = 처음 한 번 : #moRoot 를 host (그림판 세 칸 자리) 에 붙이고 모션을 시작해요 · 모양 = css/motion.css (#moRoot 안에만)
   - 모션 코드는 이 함수 안에만 있어요 (앱 이름과 안 겹치게) · 밖으로 = window.moApp (그림판 → 모션) · window.fxTour (예시 따라 보기)
   - 화면 찾기 = ROOT 안에서만 ($) · 그림 모음 이름 = mo- · 숨어 있을 땐 그리기 쉼 · 단축키 · 붙여넣기 안 받음
   - ⚠ 관리센터 도구/시험도구/모션.html 은 따로 (건드리지 않아요) */
(function () {
'use strict';
const MARKUP = "<svg width=\"0\" height=\"0\" style=\"position:absolute\"><defs>\n<symbol id=\"mo-pen\" viewBox=\"0 0 24 24\"><path d=\"M4 20l4-1 11-11-3-3L5 16z\"/><path d=\"M14 6l3 3\"/></symbol>\n<symbol id=\"mo-grid\" viewBox=\"0 0 24 24\"><rect x=\"4\" y=\"4\" width=\"16\" height=\"16\" rx=\"2\"/><path d=\"M4 10h16M4 15h16M10 4v16M15 4v16\"/></symbol>\n<symbol id=\"mo-brush\" viewBox=\"0 0 24 24\"><path d=\"M19 4c-4 2-8 6-10 10l2 2c4-2 8-6 10-10z\"/><path d=\"M9 14c-3 0-4 2-4 5 2 0 5-1 5-4\"/></symbol>\n<symbol id=\"mo-text\" viewBox=\"0 0 24 24\"><path d=\"M5 6V5h14v1M12 5v14M9 19h6\"/></symbol>\n<symbol id=\"mo-img\" viewBox=\"0 0 24 24\"><rect x=\"4\" y=\"5\" width=\"16\" height=\"14\" rx=\"2\"/><circle cx=\"9\" cy=\"10\" r=\"1.5\"/><path d=\"M20 16l-5-5-8 8\"/></symbol>\n<symbol id=\"mo-grad\" viewBox=\"0 0 24 24\"><rect x=\"4\" y=\"4\" width=\"16\" height=\"16\" rx=\"3\"/><path d=\"M4 14l10-10M8 20L20 8\"/></symbol>\n<symbol id=\"mo-spark\" viewBox=\"0 0 24 24\"><path d=\"M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z\"/><path d=\"M19 16l.6 1.4L21 18l-1.4.6L19 20l-.6-1.4L17 18l1.4-.6z\"/></symbol>\n<symbol id=\"mo-path\" viewBox=\"0 0 24 24\"><circle cx=\"5\" cy=\"18\" r=\"2\"/><circle cx=\"19\" cy=\"6\" r=\"2\"/><path d=\"M7 17c6-1 3-9 10-10\" stroke-dasharray=\"2 2.5\"/></symbol>\n<symbol id=\"mo-ghost\" viewBox=\"0 0 24 24\"><rect x=\"3\" y=\"7\" width=\"10\" height=\"10\" rx=\"2\" opacity=\".45\"/><rect x=\"11\" y=\"7\" width=\"10\" height=\"10\" rx=\"2\"/></symbol>\n<symbol id=\"mo-tilt\" viewBox=\"0 0 24 24\"><path d=\"M12 3l8 4.5v9L12 21l-8-4.5v-9z\"/><path d=\"M12 12l8-4.5M12 12v9M12 12L4 7.5\"/></symbol>\n<symbol id=\"mo-undo\" viewBox=\"0 0 24 24\"><path d=\"M9 14L4 9l5-5\"/><path d=\"M4 9h10a6 6 0 010 12h-3\"/></symbol>\n<symbol id=\"mo-redo\" viewBox=\"0 0 24 24\"><path d=\"M15 14l5-5-5-5\"/><path d=\"M20 9H10a6 6 0 000 12h3\"/></symbol>\n<symbol id=\"mo-cap\" viewBox=\"0 0 24 24\"><path d=\"M2 9l10-5 10 5-10 5z\"/><path d=\"M6 11v5c3 2 9 2 12 0v-5\"/></symbol>\n<symbol id=\"mo-book\" viewBox=\"0 0 24 24\"><path d=\"M4 5h6a2 2 0 012 2v13a2 2 0 00-2-2H4zM20 5h-6a2 2 0 00-2 2v13a2 2 0 012-2h6z\"/></symbol>\n<symbol id=\"mo-new\" viewBox=\"0 0 24 24\"><path d=\"M6 3h8l4 4v14H6z\"/><path d=\"M12 10v6M9 13h6\"/></symbol>\n<symbol id=\"mo-open\" viewBox=\"0 0 24 24\"><path d=\"M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z\"/></symbol>\n\n<symbol id=\"mo-eye\" viewBox=\"0 0 24 24\"><path d=\"M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/></symbol>\n<symbol id=\"mo-lock\" viewBox=\"0 0 24 24\"><rect x=\"5\" y=\"11\" width=\"14\" height=\"9\" rx=\"2\"/><path d=\"M8 11V8a4 4 0 018 0v3\"/></symbol>\n<symbol id=\"mo-plus\" viewBox=\"0 0 24 24\"><path d=\"M12 5v14M5 12h14\"/></symbol>\n<symbol id=\"mo-loop\" viewBox=\"0 0 24 24\"><path d=\"M17 2l3 3-3 3\"/><path d=\"M4 11V9a4 4 0 014-4h12M7 22l-3-3 3-3\"/><path d=\"M20 13v2a4 4 0 01-4 4H4\"/></symbol>\n<symbol id=\"mo-hand\" viewBox=\"0 0 24 24\"><path d=\"M8 13V5a1.5 1.5 0 013 0v6M11 10V4a1.5 1.5 0 013 0v6M14 10V5a1.5 1.5 0 013 0v7M17 9a1.5 1.5 0 013 0v5a7 7 0 01-7 7h-1a6 6 0 01-5-3l-3-5a1.5 1.5 0 012.5-1.5L8 13\"/></symbol>\n<symbol id=\"mo-rule\" viewBox=\"0 0 24 24\"><path d=\"M4 20V4l16 16z\"/><path d=\"M8 16h4\"/></symbol>\n<symbol id=\"mo-dots\" viewBox=\"0 0 24 24\"><circle cx=\"5\" cy=\"12\" r=\"1\"/><circle cx=\"12\" cy=\"12\" r=\"1\"/><circle cx=\"19\" cy=\"12\" r=\"1\"/></symbol>\n<symbol id=\"mo-help\" viewBox=\"0 0 24 24\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M9.5 9.5a2.5 2.5 0 015 .5c0 1.5-2.5 2-2.5 3.5M12 17h.01\"/></symbol>\n<symbol id=\"mo-scis\" viewBox=\"0 0 24 24\"><circle cx=\"6\" cy=\"7\" r=\"2.5\"/><circle cx=\"6\" cy=\"17\" r=\"2.5\"/><path d=\"M8 8.5L20 17M8 15.5L20 7\"/></symbol>\n<symbol id=\"mo-up\" viewBox=\"0 0 24 24\"><path d=\"M6 15l6-6 6 6\"/></symbol>\n<symbol id=\"mo-down\" viewBox=\"0 0 24 24\"><path d=\"M6 9l6 6 6-6\"/></symbol>\n<symbol id=\"mo-copy\" viewBox=\"0 0 24 24\"><rect x=\"8\" y=\"8\" width=\"12\" height=\"12\" rx=\"2\"/><path d=\"M16 8V5a1 1 0 00-1-1H5a1 1 0 00-1 1v10a1 1 0 001 1h3\"/></symbol>\n<symbol id=\"mo-x\" viewBox=\"0 0 24 24\"><path d=\"M6 6l12 12M18 6L6 18\"/></symbol>\n<symbol id=\"mo-first\" viewBox=\"0 0 24 24\"><path d=\"M6 5v14\"/><path d=\"M18 6l-8 6 8 6z\"/></symbol>\n<symbol id=\"mo-once\" viewBox=\"0 0 24 24\"><path d=\"M4 12h12\"/><path d=\"M13 8l4 4-4 4\"/><path d=\"M20 6v12\"/></symbol>\n<symbol id=\"mo-eraser\" viewBox=\"0 0 24 24\"><path d=\"M8 20h12\"/><path d=\"M4.5 15.5l9-9a2 2 0 012.8 0l3.2 3.2a2 2 0 010 2.8L13 19H8z\"/><path d=\"M9.5 10.5l5 5\"/></symbol>\n<symbol id=\"mo-grav\" viewBox=\"0 0 24 24\"><path d=\"M12 4v13\"/><path d=\"M7 12l5 5 5-5\"/><path d=\"M6 21h12\"/></symbol>\n<symbol id=\"mo-fan\" viewBox=\"0 0 24 24\"><path d=\"M12 20L4 9a11 11 0 0116 0z\"/><path d=\"M12 20L9 8M12 20l3-12\"/></symbol>\n<symbol id=\"mo-swirl\" viewBox=\"0 0 24 24\"><path d=\"M12 12a2 2 0 112 2 4 4 0 01-4-4 6 6 0 016-6M12 12a2 2 0 10-2-2 4 4 0 004 4 6 6 0 01-6 6\"/></symbol>\n<symbol id=\"mo-magnet\" viewBox=\"0 0 24 24\"><path d=\"M6 4v8a6 6 0 0012 0V4\"/><path d=\"M6 8h4M14 8h4\"/></symbol>\n<symbol id=\"mo-bulb\" viewBox=\"0 0 24 24\"><path d=\"M9 18h6M10 21h4\"/><path d=\"M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0012 3z\"/></symbol>\n<symbol id=\"mo-broom\" viewBox=\"0 0 24 24\"><path d=\"M19 3l-7 7\"/><path d=\"M12 10l2 2-5 8c-2 0-5-3-5-5z\"/><path d=\"M7 15l2 2\"/></symbol>\n<symbol id=\"mo-palette\" viewBox=\"0 0 24 24\"><path d=\"M12 3a9 9 0 100 18c1 0 1.6-.8 1.3-1.7-.3-.9.3-1.8 1.3-1.8H17a4 4 0 004-4c0-5-4-10.5-9-10.5z\"/><circle cx=\"7.5\" cy=\"11\" r=\"1.2\"/><circle cx=\"10\" cy=\"7\" r=\"1.2\"/><circle cx=\"15\" cy=\"7.5\" r=\"1.2\"/></symbol>\n<symbol id=\"mo-morph\" viewBox=\"0 0 24 24\"><circle cx=\"6.5\" cy=\"12\" r=\"4\"/><path d=\"M15 8l2.2 4L15 16h4.5l2-4-2-4z\"/><path d=\"M11 12h2\"/></symbol>\n</defs></svg>\n<header>\n <div class=\"logo\"><i></i>말랑 효과공방 <small>모션</small></div>\n <nav class=\"steps\" id=\"steps\"></nav>\n <div class=\"hr\">\n  <button class=\"hbtn\" id=\"bEx\" title=\"예시 구경하기 · 예시 뜯어보기\"><svg class=\"i\"><use href=\"#mo-cap\"/></svg>예시</button>\n  <span class=\"hsep\"></span>\n  <button class=\"ibt\" id=\"bNew\" title=\"새로\"><svg class=\"i\"><use href=\"#mo-new\"/></svg></button>\n  <button class=\"ibt\" id=\"bOpen\" title=\"열기 (파일)\"><svg class=\"i\"><use href=\"#mo-open\"/></svg></button>\n  <span class=\"hsep\"></span>\n  <button class=\"ibt\" id=\"bUi\" title=\"화면 색 고르기\"><svg class=\"i\"><use href=\"#mo-palette\"/></svg></button>\n  <div class=\"menu\" id=\"uiPop\" hidden><h6>화면 색</h6><div id=\"uiList\"></div></div>\n  <div class=\"menu\" id=\"exPop\" hidden><button class=\"lead\" id=\"bTour\"><svg class=\"i\"><use href=\"#mo-cap\"/></svg><span>예시 구경하기<small>마우스가 처음부터 만드는 모습을 보여 줘요</small></span></button><h6>예시 뜯어보기 · 열어서 층을 하나씩 눌러 봐요</h6><div id=\"exList\"></div></div>\n  <input type=\"file\" id=\"fOpen\" accept=\".json,application/json\" hidden>\n  <input type=\"file\" id=\"fImg\" accept=\"image/*,.svg\" hidden>\n </div>\n</header>\n<main>\n <nav class=\"rail\"><div class=\"railc addc\" id=\"rail\"></div></nav>\n <section class=\"mid\" id=\"mid\">\n  <div class=\"stage dark\" id=\"stage\"><canvas id=\"cv\" width=\"512\" height=\"512\"></canvas><canvas id=\"over\" width=\"512\" height=\"512\"></canvas>\n   <div class=\"empty\" id=\"empty\"><svg class=\"i\"><use href=\"#mo-spark\"/></svg><b>빈 무대예요</b><span>왼쪽에서 층을 골라 시작해요</span><button id=\"bTour2\"><svg class=\"i\"><use href=\"#mo-cap\"/></svg>예시 구경하기</button></div>\n   <div class=\"tip\" id=\"tip\" hidden></div></div>\n  <div class=\"float railc ftools\" id=\"ftools\" hidden></div>\n  <div class=\"railc toolc\" id=\"toolc\"></div>\n  <div class=\"float\"><button class=\"ibt\" id=\"bBg\" title=\"바탕\"><i class=\"bgd\" id=\"bgDot\"></i></button></div>\n  <div class=\"menu bgm\" id=\"bgPop\" hidden><h6>바탕</h6><div class=\"bgg\" id=\"bgList\"></div></div>\n </section>\n <aside class=\"right\" id=\"right\"></aside>\n</main>\n<section class=\"bottom\" id=\"bottom\"><div class=\"ctl\" id=\"ctl\"></div><div class=\"film\" id=\"film\"></div></section>\n<div class=\"toast\" id=\"toast\"></div>";
let ROOT = null;
window.moBoot = host => {
  if (ROOT) { if (ROOT.parentElement !== host) host.appendChild(ROOT); return ROOT; }
  ROOT = document.createElement('div'); ROOT.id = 'moRoot'; ROOT.className = 'ui-a app'; ROOT.innerHTML = MARKUP; host.appendChild(ROOT);
  boot(); return ROOT;
};
function boot() {

// ════════ 0. 작은 도구 ════════
const $ = s => ROOT.querySelector(s);   // 🎬 모션 칸 안에서만 찾아요 (#moRoot)
const cap = (el, e) => { try { el.setPointerCapture(e.pointerId); } catch (_) { } };   // 🎓 예시 구경하기의 가짜 마우스도 받게
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, TAU = Math.PI * 2, RAD = Math.PI / 180;
const W = 512;                                   // 무대 = 512 × 512 (내보낼 때만 크기를 바꿔요)
let UID = (Date.now() % 100000) * 10; const uid = () => 'L' + (UID++).toString(36);
function hash(a, b) { let t = (a * 374761393 + b * 668265263) | 0; t = Math.imul(t ^ (t >>> 13), 1274126177); t ^= t >>> 16; return (t >>> 0) / 4294967296; }
function hex2rgb(h) { h = (h || '#000').replace('#', ''); if (h.length === 3) h = [...h].map(c => c + c).join(''); const n = parseInt(h.slice(0, 6), 16) || 0; return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
const rgb2hex = (r, g, b) => '#' + [r, g, b].map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
const mixHex = (a, b, t) => { const A = hex2rgb(a), B = hex2rgb(b); return rgb2hex(lerp(A[0], B[0], t), lerp(A[1], B[1], t), lerp(A[2], B[2], t)); };
const rgba = (h, a) => { const c = hex2rgb(h); return `rgba(${c[0]},${c[1]},${c[2]},${a})`; };
function rampAt(st, u) {
  if (!st || !st.length) return '#ffffff'; const s = st.slice().sort((a, b) => a.p - b.p);
  if (u <= s[0].p) return s[0].c;
  for (let i = 1; i < s.length; i++) if (u <= s[i].p) { const a = s[i - 1], b = s[i]; return mixHex(a.c, b.c, (u - a.p) / Math.max(1e-6, b.p - a.p)); }
  return s[s.length - 1].c;
}
function curveAt(a, u) { const n = a.length - 1, x = clamp(u, 0, 1) * n, i = Math.floor(x); return i >= n ? a[n] : lerp(a[i], a[i + 1], x - i); }
const EASE = {
  lin: t => t, inOut: t => t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2, out: t => 1 - (1 - t) ** 3, in: t => t * t * t,
  back: t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * (t - 1) ** 3 + c1 * (t - 1) ** 2; },
  bounce: t => { const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + .75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + .9375; return n * (t -= 2.625 / d) * t + .984375; },
  step: t => t < 1 ? 0 : 1,
};
const pool = {};
function poolCv(name, size) { const k = name + '_' + size; let c = pool[k]; if (!c) { c = pool[k] = document.createElement('canvas'); c.width = c.height = size; } return c; }
function clr(c) { const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.filter = 'none'; x.imageSmoothingEnabled = true; x.clearRect(0, 0, c.width, c.height); return x; }
function copyTo(dst, src) { const x = clr(dst); x.drawImage(src, 0, 0); }

// ════════ 1. 상태 · 프로젝트 · 층 ════════
const S = { P: null, sel: null, tab: 'make', t: 0, play: true, showPath: false, grid: false, hist: [], fut: [], dirty: true,
  pen: { tool: 'pen', w: 8, c: '#e2457b', fill: '#ffd1e1', fillOn: false, close: false, smooth: 2 },
  pix: { c: '#ff7aa6', tool: 'pen', mirror: false }, pathArm: false, rib: 0, tip: '', fi: 0, ftool: 'look', fsz: 2,
  bru: { tool: 'brush', size: 14, c: '#ff7aa6', soft: 30 }, speed: 1, recK: 'move', recArm: false, recLive: null, ltRec: null, popt: { e: 'inOut', turn: false, back: false } };
function newProject() { return { v: 1, dur: 2, fps: FPS, loop: true, bg: 'dark', layers: [] }; }
function baseLayer(type, name) {
  return { id: uid(), name, type, vis: true, t0: 0, t1: S.P.dur, x: 256, y: 256, s: 100, r: 0, o: 100, keys: {},
    look: { blend: 'source-over', outline: { on: false, w: 6, c: '#ffffff' }, shadow: { on: false, x: 4, y: 6, b: 8, c: '#6b3a4a', a: 35 }, glow: { on: false, b: 16, c: '#ffd0e4', a: 90 }, fx: [] },
    my: null, move: { ein: null, eout: null }, clip: false, lock: false, flt: {}, scat: { n: 1, w: 320, h: 220, s0: 60, s1: 120, rot: 30, seed: 1, desync: true } };
}
const PAL = ['#ffffff', '#ffd1e1', '#ff9bb9', '#ff7aa6', '#e2457b', '#6b3a4a', '#2a2230', '#ffe27a', '#ffb36b', '#d9a074', '#7fdcc0', '#8fd0ff', '#c9a8ff', '#b8f0a0'];
function fromRows(rows, map) { const d = []; rows.forEach(r => [...r].forEach(ch => d.push(map[ch] || ''))); return d; }
const SPR = {
  heart: () => fromRows(['.##..##.', '#oo##oo#', '#owoooo#', '#oooooo#', '.#oooo#.', '..#oo#..', '...##...', '........'], { '#': '#ff7aa6', o: '#ffc2d6', w: '#ffffff' }),
  star: () => fromRows(['...w....', '...w....', '..wyw...', 'wwyyyww.', '..wyw...', '...w....', '...w....', '........'], { w: '#ffffff', y: '#ffe27a' }),
  snow: () => fromRows(['...w....', '.w.w.w..', '..www...', 'wwwwwww.', '..www...', '.w.w.w..', '...w....', '........'], { w: '#ffffff' }),
  dot: () => fromRows(['........', '..www...', '.wwwww..', '.wwwww..', '.wwwww..', '..www...', '........', '........'], { w: '#ffffff' }),
};
function defFx() {
  return { shape: 'spr', src: '', frames: [{ w: 8, h: 8, d: SPR.dot() }], fcyc: 1, tint: true, emit: 'point', esz: 40, out: false, paint: [], fly: null, flyW: 24, flat: 1, trail: 0, trailK: 'dot', tap: false,
    rate: 14, burst: 0, life: 1.4, spd: 110, dir: -90, spread: 50, gx: 0, gy: 90, drag: .6, swirl: 0, wob: 0, wobf: 2, spin: 0, align: false,
    att: 0, ax: 0, ay: -120, sz: 1, rand: 40, tw: 0, world: true, seed: 7,
    cs: Array.from({ length: 16 }, (_, i) => +(1 - i / 15 * .6).toFixed(3)),
    ca: Array.from({ length: 16 }, (_, i) => i === 0 ? .4 : i > 10 ? +((15 - i) / 5).toFixed(3) : 1),
    cd: Array.from({ length: 16 }, (_, i) => +(i / 15).toFixed(3)),
    cols: [{ p: 0, c: '#ffd1e1' }, { p: .5, c: '#ff7aa6' }, { p: 1, c: '#ffffff' }] };
}
const NEW = {
  pixel(n = 16) { const L = baseLayer('pixel', '도트 그림'); L.px = { w: n, h: n, d: Array(n * n).fill('') }; return L; },
  vector() { const L = baseLayer('vector', '선 그림'); L.vec = { strokes: [], seq: true }; return L; },
  text() { const L = baseLayer('text', '글자'); L.txt = { s: '말랑', size: 72, font: 'round', c: '#ff7aa6', b: true }; return L; },
  image(src, w, h) { const L = baseLayer('image', '가져온 그림'); L.img = { src, w, h }; return L; },
  fx() { const L = baseLayer('fx', '알갱이 무리'); L.fx = defFx(); return L; },
  morph(nodes) { const L = baseLayer('morph', '모핑'); L.mp = { nodes: nodes || [], back: 'pp', hold: .25, ease: 'inOut' }; return L; },   // 모양 = 💠 모양에서만 (미리 만든 기본 모양은 뺐어요 · 도련 12-20)
  grad() { const L = baseLayer('grad', '그라데이션'); L.gr = { kind: 'linear', cols: [{ p: 0, c: '#ffd1e1' }, { p: .5, c: '#c9a8ff' }, { p: 1, c: '#8fd0ff' }], ang: 30, n: 0, w: 240, h: 240, r: 28 }; return L; },
  brush() { const L = baseLayer('brush', '붓 그림'); L.br = { src: '' }; return L; },
};
const TYPE_IC = { morph: '🔀', pixel: '🎨', vector: '✏️', brush: '🖌', text: '🔤', image: '🖼', grad: '🌈', fx: '✨' };
const TYPE_N = { morph: '모핑', pixel: '도트 그림', vector: '선 그림', brush: '붓 그림', text: '글자', image: '가져온 그림', grad: '그라데이션', fx: '알갱이 무리' };
const selL = () => (S.P && S.P.layers.find(l => l.id === S.sel)) || null;   // 🐞 처음 켤 때 (S.P 없음) 그림판 곡선 · 모양 레이어 목록을 채우다 멈췄어요 → 모션 칸이 덮여 종이 · 메뉴가 안 보였어요 (도련 12-20 기록창)

// ════════ 2. 키프레임(키프레임) · 길 · 자동 움직임 → 한 순간의 모습(pose) ════════
const KP = { x: '가로', y: '세로', s: '크기 %', r: '돌리기 °', o: '진하기 %', draw: '그려짐 %' };
const FKP = { gl: ['🌟 빛남 세기 %', 100, 0, 300], bl: ['🌫 흐림 px', 0, 0, 30], br: ['☀️ 밝기 %', 100, 0, 250], sa: ['🎨 채도 %', 100, 0, 300], hu: ['🌈 색 돌리기 °', 0, -180, 180], px: ['👾 칸 크기 px', 0, 0, 40] };   // 🎛 필터도 ◆ 키프레임 (모션레이어 '필터 & 글로우')
const FPS = typeof ANIM_FPS === 'number' ? ANIM_FPS : 15;   // 🎞 1초 = 15칸 고정 (도련 12-19 '모션 15장' · 예전 12 · 저장도 같은 장 수 · js/util.js ANIM_FPS · 빠르기 메뉴 없음)
const fr = () => 1 / FPS;
const MAXD = typeof ANIM_MAX === 'number' ? ANIM_MAX : 2, MIND = .2;   // ⏱ 모션 길이 = 2초까지 (도련 12-19 '움직이는 도안은 0초부터 2초까지만' · js/util.js ANIM_MAX)
const baseOf = (L, p) => p === 'draw' ? 100 : FKP[p] ? (L.flt && L.flt[p] != null ? L.flt[p] : FKP[p][1]) : L[p];
function keyVal(L, p, t) {
  const K = L.keys[p]; if (!K || !K.length) return baseOf(L, p);
  if (t <= K[0].t) return K[0].v; const n = K.length; if (t >= K[n - 1].t) return K[n - 1].v;
  for (let i = 1; i < n; i++) if (t <= K[i].t) { const a = K[i - 1], c = K[i]; const u = (t - a.t) / Math.max(1e-6, c.t - a.t); return lerp(a.v, c.v, c.ec ? curveAt(c.ec, u) : (EASE[c.e] || EASE.inOut)(u)); }   // 🏃 오는 길 줄 (그린 대로)
  return baseOf(L, p);
}
const keyAt = (L, p, t) => (L.keys[p] || []).find(k => Math.abs(k.t - t) < fr() / 2);
function setKey(L, p, t, v, e) { const K = L.keys[p] || (L.keys[p] = []); const k = keyAt(L, p, t); if (k) { k.v = v; if (e) k.e = e; } else { K.push({ t: +t.toFixed(4), v, e: e || 'inOut' }); K.sort((a, b) => a.t - b.t); } }
function delKey(L, p, t) { const K = L.keys[p]; if (!K) return; const i = K.findIndex(k => Math.abs(k.t - t) < fr() / 2); if (i >= 0) K.splice(i, 1); if (!K.length) delete L.keys[p]; }
function setProp(L, p, v) { if ((L.keys[p] && L.keys[p].length) || p === 'draw') setKey(L, p, S.t, v); else if (FKP[p]) (L.flt || (L.flt = {}))[p] = v; else L[p] = v; }   // 키프레임이 있으면 지금 때의 키프레임을 고쳐요 (자동 기록)
function keyTimes(L) { const s = new Set(); for (const p in L.keys) for (const k of L.keys[p]) s.add(+k.t.toFixed(4)); return [...s].sort((a, b) => a - b); }

function pathPrep(pa) { if (pa._c && pa._n === pa.pts.length && pa._x === pa.pts[0]) return; const p = pa.pts, c = [0]; for (let i = 2; i < p.length; i += 2) c.push(c[c.length - 1] + Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1])); pa._c = c; pa._len = c[c.length - 1] || 1; pa._n = p.length; pa._x = p[0]; }
function pathAt(pa, q) {
  pathPrep(pa); const d = clamp(q, 0, 1) * pa._len, c = pa._c, p = pa.pts; let i = 1; while (i < c.length - 1 && c[i] < d) i++;
  const u = clamp((d - c[i - 1]) / Math.max(1e-6, c[i] - c[i - 1]), 0, 1), x0 = p[i * 2 - 2], y0 = p[i * 2 - 1], x1 = p[i * 2], y1 = p[i * 2 + 1];
  return { x: lerp(x0, x1, u), y: lerp(y0, y1, u), a: Math.atan2(y1 - y0, x1 - x0) };
}
// 🎬 내 움직임 = 사용자가 손으로 녹화하고 줄로 다듬은 한 바퀴 (길이 = 전체 루프 · 48칸 · 끝과 처음이 이어져요)
const MYN = 48, MYL = [['dx', '↔ 좌우', -200, 200, 0, '#8fd0ff'], ['dy', '↕ 위아래', -200, 200, 0, '#7fdcc0'], ['rot', '↻ 돌기', -360, 360, 0, '#ffe27a'], ['sc', '🔍 크기', 30, 200, 100, '#ff9bb9'], ['sq', '🍮 말랑', -40, 40, 0, '#c9a8ff'], ['fp', '🃏 뒤집기', -100, 100, 100, '#ffb36b']];
const newMy = () => Object.fromEntries(MYL.map(([k, , , , z]) => [k, new Array(MYN).fill(z)]));
const myEmpty = m => !m || MYL.every(([k, , , , z]) => (m[k] || []).every(v => v === z));
function myAt2(a, u) { const f = frac(u) * a.length, i = Math.floor(f) % a.length; return a[i] + (a[(i + 1) % a.length] - a[i]) * (f - Math.floor(f)); }   // 0~1 한 바퀴 줄 (끝 → 처음 이어서)
function myAt(a, t) { const D = S.P.dur, f = (((t % D) + D) % D) / D * MYN, i = Math.floor(f) % MYN, u = f - Math.floor(f); return a[i] + (a[(i + 1) % MYN] - a[i]) * u; }
// 🎬 나타날 때 · 사라질 때 = 줄을 직접 그려요 (고르는 목록 대신 · 도련 12-14) · 16칸 · 가로 = 걸리는 시간
const IOL = [['s', '🔍 크기 %', 0, 160, 100, '#ff9bb9'], ['o', '👻 진하기 %', 0, 100, 100, '#c9a8ff'], ['x', '↔ 좌우', -200, 200, 0, '#8fd0ff'], ['y', '↕ 위아래', -200, 200, 0, '#7fdcc0'], ['r', '↻ 돌기', -360, 360, 0, '#ffe27a'], ['dr', '✍️ 그려짐 %', 0, 100, 100, '#ffb36b']];
const newIO = d => Object.assign({ d }, Object.fromEntries(IOL.map(([k, , , , z]) => [k, Array(16).fill(z)])));
function pose(L, t) {
  const D = S.P.dur, P = { t, x: keyVal(L, 'x', t), y: keyVal(L, 'y', t), s: keyVal(L, 's', t) / 100, r: keyVal(L, 'r', t), o: keyVal(L, 'o', t) / 100, dr: keyVal(L, 'draw', t) / 100, sx: L.ax || 1, sy: L.ay || 1 };   // 🕹 ax · ay = 쇠사슬 끈 크기 (가로 · 세로 따로 · 조절 틀 · 12-20)
  for (const p in FKP) P[p] = keyVal(L, p, t);
  const my = L.my; if (my) { const lv = S.recLive && S.recLive.L === L && Math.abs(t - S.t) < 1e-9 ? S.recLive.v : null, g = k => lv && k in lv ? lv[k] : myAt(my[k], t);   // 녹화 중 = 손 위치 그대로 (흔들림 없이)
    P.x += g('dx'); P.y += g('dy'); P.r += g('rot'); P.s *= g('sc') / 100; const q = g('sq') / 100; P.sx *= (1 + q) * g('fp') / 100; P.sy *= 1 - q; }   // 🎬 내 움직임
  const io = (q, u) => { const a = k => q[k] ? curveAt(q[k], u) : 0; P.s *= a('s') / 100; P.o *= a('o') / 100; P.x += a('x'); P.y += a('y'); P.r += a('r'); P.dr *= a('dr') / 100; };
  const ei = L.move.ein, eo = L.move.eout;
  if (ei) { const u = (t - L.t0) / Math.max(.01, ei.d); if (u < 1) io(ei, clamp(u, 0, 1)); }          // 나타날 때 줄 (처음 → 끝)
  if (eo) { const u = 1 - (L.t1 - t) / Math.max(.01, eo.d); if (u > 0) io(eo, clamp(u, 0, 1)); }      // 사라질 때 줄 (사라지기 시작 → 끝)
  return P;
}

// ════════ 3. 그림 내용 (층 하나의 안쪽 · 가운데 = 0,0) ════════
const FONTS = { round: ['둥근', '"Malgun Gothic","Apple SD Gothic Neo",sans-serif'], hand: ['손글씨', '"Nanum Pen Script","Gaegu","Segoe Print",cursive'], serif: ['명조', '"Batang","Nanum Myeongjo",serif'], mono: ['또박', '"D2Coding",Consolas,monospace'] };
const tfont = L => `${L.txt.b ? '800 ' : ''}${L.txt.size}px ${(FONTS[L.txt.font] || FONTS.round)[1]}`;
const MC = document.createElement('canvas').getContext('2d');
function cbox(L) {
  switch (L.type) {
    case 'pixel': { const h = 80 * L.px.h / L.px.w; return { x0: -80, y0: -h, x1: 80, y1: h }; }
    case 'image': return { x0: -L.img.w / 2, y0: -L.img.h / 2, x1: L.img.w / 2, y1: L.img.h / 2 };
    case 'text': { MC.font = tfont(L); const ls = L.txt.s.split('\n'), w = Math.max(10, ...ls.map(s => MC.measureText(s).width)), h = ls.length * L.txt.size * 1.15; return { x0: -w / 2, y0: -h / 2, x1: w / 2, y1: h / 2 }; }
    case 'vector': { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const s of L.vec.strokes) { const p = s.p, m = s.w / 2; for (let i = 0; i < p.length; i += 2) { a = Math.min(a, p[i] - m); c = Math.max(c, p[i] + m); b = Math.min(b, p[i + 1] - m); d = Math.max(d, p[i + 1] + m); } } return a > c ? { x0: -50, y0: -50, x1: 50, y1: 50 } : { x0: a, y0: b, x1: c, y1: d }; }
    case 'fx': { const e = L.fx.emit === 'point' ? 0 : L.fx.esz; return { x0: -e - 14, y0: -e - 14, x1: e + 14, y1: e + 14 }; }
    case 'grad': return { x0: -L.gr.w / 2, y0: -L.gr.h / 2, x1: L.gr.w / 2, y1: L.gr.h / 2 };
    case 'brush': return brBox(L);
    case 'morph': return mpBox(L);
  }
}
function corners(L, P) { const b = cbox(L), c = Math.cos(P.r * RAD), s = Math.sin(P.r * RAD), sx = P.s * P.sx, sy = P.s * P.sy; return [[b.x0, b.y0], [b.x1, b.y0], [b.x1, b.y1], [b.x0, b.y1]].map(([x, y]) => [P.x + x * sx * c - y * sy * s, P.y + x * sx * s + y * sy * c]); }
function bbOf(L, P) { const q = corners(L, P); const xs = q.map(v => v[0]), ys = q.map(v => v[1]); return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) }; }
const PIXC = new WeakMap(), IMGC = new Map(), VLEN = new WeakMap();
function pixCv(G) {   // 그림 칸 → 작은 그림 (칸이 바뀌면 다시)
  const sig = G.w + 'x' + G.h + G.d.join(','); let c = PIXC.get(G);
  if (c && c._sig === sig) return c; c = document.createElement('canvas'); c.width = G.w; c.height = G.h; c._sig = sig;
  const x = c.getContext('2d'); G.d.forEach((v, i) => { if (v) { x.fillStyle = v; x.fillRect(i % G.w, Math.floor(i / G.w), 1, 1); } }); PIXC.set(G, c); return c;
}
function imgOf(L) { let im = IMGC.get(L.img.src); if (!im) { im = new Image(); im.onload = () => { S.dirty = true; thumbsLater(); }; im.src = L.img.src; IMGC.set(L.img.src, im); } return im; }
function strokeLen(s) {
  let c = VLEN.get(s); if (c) return c; const p = s.p, n = p.length / 2; c = [0];
  for (let i = 1; i < n; i++) c.push(c[c.length - 1] + Math.hypot(p[i * 2] - p[i * 2 - 2], p[i * 2 + 1] - p[i * 2 - 1]));
  if (s.z && n > 2) c.push(c[c.length - 1] + Math.hypot(p[0] - p[n * 2 - 2], p[1] - p[n * 2 - 1])); VLEN.set(s, c); return c;
}
function tracePath(x, p, z) {
  const n = p.length / 2; if (n < 2) { x.moveTo(p[0], p[1]); x.lineTo(p[0] + .01, p[1]); return; }
  x.moveTo(p[0], p[1]); if (n === 2) { x.lineTo(p[2], p[3]); return; }
  for (let i = 1; i < n - 1; i++) x.quadraticCurveTo(p[i * 2], p[i * 2 + 1], (p[i * 2] + p[i * 2 + 2]) / 2, (p[i * 2 + 1] + p[i * 2 + 3]) / 2);
  x.lineTo(p[n * 2 - 2], p[n * 2 - 1]); if (z) x.closePath();
}
function drawVec(x, L, dr) {   // ✍️ 선 그리기 = 그려짐(dr) 만큼만 (차례로 · 한꺼번에)
  const ST = L.vec.strokes; if (!ST.length) return; x.lineCap = 'round'; x.lineJoin = 'round';
  const lens = ST.map(s => { const c = strokeLen(s); return c[c.length - 1] || .01; }), tot = lens.reduce((a, b) => a + b, 0) || 1; let budget = dr * tot;
  ST.forEach((s, i) => {
    let f; if (L.vec.seq) { f = clamp(budget / lens[i], 0, 1); budget -= lens[i]; } else f = dr; if (f <= 0) return;
    const p = s.p, n = p.length / 2;
    if (s.f && s.z && n > 2) { const a = clamp((f - .8) / .2, 0, 1); if (a > 0) { x.globalAlpha = a; x.beginPath(); tracePath(x, p, true); x.fillStyle = s.f; x.fill(); x.globalAlpha = 1; } }
    if (s.w > 0) {
      x.strokeStyle = s.c; x.lineWidth = s.w; x.beginPath();
      if (f >= 1) tracePath(x, p, s.z);
      else { const c = strokeLen(s), d = f * c[c.length - 1]; x.moveTo(p[0], p[1]);
        for (let j = 1; j < c.length; j++) { const jj = j % n, px = p[jj * 2], py = p[jj * 2 + 1];
          if (c[j] <= d) x.lineTo(px, py); else { const pj = j - 1, u = (d - c[j - 1]) / Math.max(1e-6, c[j] - c[j - 1]); x.lineTo(lerp(p[pj * 2], px, u), lerp(p[pj * 2 + 1], py, u)); break; } } }
      x.stroke();
    }
  });
}
function drawContent(x, L, P) {
  switch (L.type) {
    case 'pixel': { const h = 160 * L.px.h / L.px.w; x.imageSmoothingEnabled = false; x.drawImage(pixCv(L.px), -80, -h / 2, 160, h); x.imageSmoothingEnabled = true; break; }
    case 'image': { const im = imgOf(L); if (im.complete && im.naturalWidth) x.drawImage(im, -L.img.w / 2, -L.img.h / 2, L.img.w, L.img.h); break; }
    case 'text': { const T = L.txt; x.font = tfont(L); x.fillStyle = T.c; x.textAlign = 'center'; x.textBaseline = 'middle'; const ls = T.s.split('\n'), lh = T.size * 1.15; ls.forEach((s, i) => x.fillText(s, 0, (i - (ls.length - 1) / 2) * lh)); break; }
    case 'vector': drawVec(x, L, P ? P.dr : 1); break;
    case 'grad': drawGrad(x, L, P ? P.t : 0); break;
    case 'morph': drawMorph(x, L, P ? P.t : 0); break;
    case 'brush': { const c = brCv(L); x.drawImage(c, -BRS / 2, -BRS / 2); break; }
  }
}
// 🔀 모핑 층 (도련 12-20 '모핑 기능 · 모션에') : 💠 모양 차례 (sh) 둘 이상 → 거리장 섞기 (1 − u)·A + u·B → 경계 = 그 순간 모양 · 색도 섞어요
//   마디 nodes = [{ n 이름, sh 모양 차례 (복사본 · 💠 모양과 이어지지 않아요) }] · back = 'pp' 갔다 오기 / 'loop' 한 바퀴 · hold = 마디에 머무르는 몫 · ease
//   한 장면 = 미리 구워 기억 (MPC · 저장 안 해요) · 마디 사이 MPN 칸 · 엔진 = js/shapekit.js (그림판과 같이 불러와요)
const MPN = 16, MPC = new Map(), MPF = new Map();
function mpField(sh) { const key = JSON.stringify(sh); if (MPF.has(key)) return MPF.get(key); const K = window.ShapeKit; let F = K && K.compile(sh.steps); if (F) { const sx = sh.sx != null ? sh.sx : 1, sy = sh.sy != null ? sh.sy : 1, a = (sh.r || 0) * RAD, c = Math.cos(a), n = Math.sin(a), F0 = F; F = (x, y) => F0((x * c + y * n) / sx, (-x * n + y * c) / sy) * Math.min(sx, sy); } MPF.set(key, F || (() => 1e3)); if (MPF.size > 40) MPF.delete(MPF.keys().next().value); return MPF.get(key); }
const mpHex = h => { const n = parseInt((h || '#ff8fc2').slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }, mpMix = (a, b, u) => { const A = mpHex(a), B = mpHex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * u).toString(16).padStart(2, '0')).join(''); };
function mpFrame(A, B, k) {   // A → B 의 k 번째 칸 (0 ~ MPN) = Path2D + 색 · 바운드
  const key = JSON.stringify([A.sh, B.sh]) + '|' + k; if (MPC.has(key)) return MPC.get(key);
  const K = window.ShapeKit, u = k / MPN, FA = mpField(A.sh), FB = mpField(B.sh), F = u <= 0 ? FA : u >= 1 ? FB : (x, y) => FA(x, y) * (1 - u) + FB(x, y) * u, Ls = K ? K.loops(F, -230, -230, 230, 230, 2.6) : [], p = new Path2D(); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  Ls.forEach(l => { l.forEach((q, i) => { i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1]); x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }); p.closePath(); });
  const o = { p, c: mpMix(A.sh.c, B.sh.c, u), b: x0 < x1 ? { x0, y0, x1, y1 } : { x0: -40, y0: -40, x1: 40, y1: 40 } }; MPC.set(key, o); if (MPC.size > 400) MPC.delete(MPC.keys().next().value); return o;
}
function mpAt(L, t) {   // 그 순간 = 어느 마디 사이 몇 칸
  const M = L.mp, N = M.nodes, Q = M.back === 'loop' || N.length < 3 ? N : N.concat(N.slice(1, -1).reverse()), segs = Q.length, D = S.P.dur, f = frac(t / D) * segs, i = Math.floor(f) % segs, w = f - Math.floor(f), hd = clamp(M.hold || 0, 0, .9);
  let u = w < hd ? 0 : (w - hd) / (1 - hd); u = M.ease === 'lin' ? u : M.ease === 'pop' ? (u < 1 ? 1 - Math.pow(1 - u, 3) * Math.cos(u * 6) : 1) : (1 - Math.cos(Math.PI * u)) / 2;
  const k = clamp(Math.round(clamp(u, 0, 1.2) * MPN), 0, MPN); return [Q[i], Q[(i + 1) % segs], k];
}
function drawMorph(x, L, t) { if (!window.ShapeKit || !L.mp || L.mp.nodes.length < 1) return; const [A, B, k] = L.mp.nodes.length < 2 ? [L.mp.nodes[0], L.mp.nodes[0], 0] : mpAt(L, t), o = mpFrame(A, B, k), u = k / MPN, fl = n => n.sh.fl || 'fill', fa = (1 - u) * (fl(A) !== 'line') + u * (fl(B) !== 'line'), la = (1 - u) * (fl(A) !== 'fill') + u * (fl(B) !== 'fill'), lc = n => n.sh.lc || mpDark(n.sh.c);   // ✒️ 면 · 선 · 면 + 선도 녹아요 (12-20)
  const g = x.globalAlpha; if (fa > .01) { x.globalAlpha = g * fa; let fs = o.c; const gA = A.sh.gr, gB = B.sh.gr; if (gA || gB) { const G = (u < .5 ? gA : gB) || gA || gB, c2 = n => n.sh.gr ? (n.sh.gr.c2 || (n.sh.gr.pts ? n.sh.gr.pts[n.sh.gr.pts.length - 1].c : n.sh.c)) : n.sh.c, c1 = n => n.sh.gr && n.sh.gr.pts ? n.sh.gr.pts[0].c : n.sh.c, s0 = mpMix(c1(A), c1(B), u), s1 = mpMix(c2(A), c2(B), u);   // 🌈 그라데이션도 섞여요 (선형 · 원형 · 자유 점 = 첫 점 → 끝 점 · 12-20)
    if (G.k === 'rad') { const fr = Math.min(G.fr || 0, G.r * .9), d = [G.f[0] - G.c[0], G.f[1] - G.c[1]], l = Math.hypot(d[0], d[1]), mx = Math.max(0, G.r * .98 - fr), F = l > mx && l > 0 ? [G.c[0] + d[0] * mx / l, G.c[1] + d[1] * mx / l] : G.f; fs = x.createRadialGradient(F[0], F[1], fr, G.c[0], G.c[1], Math.max(G.r, fr + 1)); } else { const a = G.k === 'lin' ? G.a : G.pts[0].p, b = G.k === 'lin' ? G.b : G.pts[G.pts.length - 1].p; fs = x.createLinearGradient(a[0], a[1], b[0], b[1]); }   // 초점은 늘 원 안에 (12-21)
    fs.addColorStop(0, s0); fs.addColorStop(Math.min(.98, Math.max(.02, G.mid == null ? .5 : G.mid)), mpMix(s0, s1, .5)); fs.addColorStop(1, s1); } x.fillStyle = fs; x.fill(o.p); }
  if (la > .01) { x.globalAlpha = g * la; x.strokeStyle = mpMix(lc(A), lc(B), u); x.lineWidth = (A.sh.lw || 2) * (1 - u) + (B.sh.lw || 2) * u; x.lineJoin = 'round'; x.stroke(o.p); } x.globalAlpha = g; }
const mpDark = h => { const n = parseInt(String(h || '#888888').slice(1), 16); return '#' + [n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(v * .65).toString(16).padStart(2, '0')).join(''); };   // 💠 모양 '진하게' 와 같은 셈
function mpBox(L) { if (!window.ShapeKit || !L.mp) return { x0: -60, y0: -60, x1: 60, y1: 60 }; let b = null; L.mp.nodes.forEach(n => { const o = mpFrame(n, n, 0).b; b = b ? { x0: Math.min(b.x0, o.x0), y0: Math.min(b.y0, o.y0), x1: Math.max(b.x1, o.x1), y1: Math.max(b.y1, o.y1) } : Object.assign({}, o); }); return b || { x0: -60, y0: -60, x1: 60, y1: 60 }; }
function mpWarm(L) { const N = L.mp.nodes; let i = 0; const go = () => { if (!S.P.layers.includes(L)) return; const a = N[Math.floor(i / (MPN + 1)) % N.length], b = N[(Math.floor(i / (MPN + 1)) + 1) % N.length]; if (!a || !b || i > N.length * (MPN + 1)) return; mpFrame(a, b, i % (MPN + 1)); mpFrame(b, a, i % (MPN + 1)); i++; setTimeout(go, 0); }; setTimeout(go, 30); }   // 🔥 장면을 미리 조금씩 구워요 (처음 재생이 끊기지 않게)
// 🌈 그라데이션 층 (선형 · 원형 · 흐르기 = 루프마다 n 번)
function drawGrad(x, L, t) {
  const G = L.gr, w = G.w, h = G.h, off = frac(G.n * t / S.P.dur), N = 40, cs = G.cols, col = u => rampAt(cs, G.n ? frac(u + off) : u);
  let g; if (G.kind === 'radial') g = x.createRadialGradient(0, 0, 0, 0, 0, Math.max(w, h) / 2);
  else { const a = G.ang * RAD, R = (Math.abs(Math.cos(a)) * w + Math.abs(Math.sin(a)) * h) / 2; g = x.createLinearGradient(-Math.cos(a) * R, -Math.sin(a) * R, Math.cos(a) * R, Math.sin(a) * R); }
  for (let i = 0; i <= N; i++) g.addColorStop(i / N, col(i / N));
  x.fillStyle = g; x.beginPath(); x.roundRect ? x.roundRect(-w / 2, -h / 2, w, h, Math.min(G.r, w / 2, h / 2)) : x.rect(-w / 2, -h / 2, w, h); x.fill();
}
// 🖌 붓 그림 = 400 × 400 그림판 (붓 · 지우개 · 부드러움)
const BRS = 400, BRC = new Map();
function brCv(L) {
  let o = BRC.get(L.id); if (o && o.src === L.br.src) return o.cv;
  const cv = o && o.src === null ? o.cv : document.createElement('canvas'); cv.width = cv.height = BRS; o = { src: L.br.src, cv }; BRC.set(L.id, o);
  if (L.br.src) { const im = new Image(); im.onload = () => { if (BRC.get(L.id) === o) { const x = cv.getContext('2d'); x.clearRect(0, 0, BRS, BRS); x.drawImage(im, 0, 0); brBB(L, cv); S.dirty = true; thumbsLater(); } }; im.src = L.br.src; }
  return cv;
}
function brBB(L, cv) {   // 붓 그림이 칠해진 곳만 (고르기 상자 · 표면 효과 범위)
  const d = cv.getContext('2d').getImageData(0, 0, BRS, BRS).data; let a = BRS, b = BRS, c = -1, e = -1;
  for (let y = 0; y < BRS; y += 2) for (let x = 0; x < BRS; x += 2) if (d[(y * BRS + x) * 4 + 3] > 8) { if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > e) e = y; }
  const o = BRC.get(L.id); if (o) o.bb = c < 0 ? null : { x0: a - BRS / 2 - 2, y0: b - BRS / 2 - 2, x1: c - BRS / 2 + 3, y1: e - BRS / 2 + 3 };
}
function brBox(L) { const o = BRC.get(L.id); if (o && o.src === L.br.src && o.bb) return o.bb; if (o && o.src === L.br.src && !o.bbDone) { o.bbDone = true; setTimeout(() => brBB(L, o.cv), 60); } return { x0: -60, y0: -60, x1: 60, y1: 60 }; }
// 기본 모양 부품 (선 그림에 넣으면 점 하나하나를 고칠 수 있는 선이 돼요)
function polyDense(pts, k = 6) { const o = []; const n = pts.length; for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; for (let j = 0; j < k; j++) o.push(lerp(a[0], b[0], j / k), lerp(a[1], b[1], j / k)); } return o; }
const SHAPES = {
  circle: ['⚪', '동그라미', () => { const p = []; for (let i = 0; i < 56; i++) { const a = i / 56 * TAU; p.push(Math.cos(a) * 60, Math.sin(a) * 60); } return p; }],
  rect: ['⬜', '네모', () => polyDense([[-60, -60], [60, -60], [60, 60], [-60, 60]], 10)],
  star: ['⭐', '별', () => { const q = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 30 : 68; q.push([Math.cos(a) * r, Math.sin(a) * r]); } return polyDense(q, 5); }],
  heart: ['💗', '하트', () => { const p = []; for (let i = 0; i < 64; i++) { const t = i / 64 * TAU; p.push(16 * Math.sin(t) ** 3 * 4, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 4 - 6); } return p; }],
  drop: ['💧', '물방울', () => { const p = []; for (let i = 0; i < 56; i++) { const t = i / 56 * TAU; p.push(Math.sin(t) * 44 * (1 - Math.cos(t)) / 2 * 1.4, -Math.cos(t) * 62); } return p; }],
  cloud: ['☁️', '구름', () => { const p = []; for (let i = 0; i < 80; i++) { const t = i / 80 * TAU, r = 52 + 12 * Math.abs(Math.sin(t * 3.5)); p.push(Math.cos(t) * r * 1.25, Math.sin(t) * r * .8); } return p; }],
  line: ['➖', '곧은 선', () => [-60, 0, 60, 0]],
  wave: ['〰️', '물결 선', () => { const p = []; for (let i = 0; i <= 40; i++) p.push(-80 + i * 4, Math.sin(i / 40 * TAU * 2) * 18); return p; }],
};

// ════════ 4. ✨ 알갱이 무리 (시간만 알면 늘 같은 모습 = 되감기 · 이음매 없는 반복) ════════
const FLYC = new WeakMap();
function flyPa(F) { let p = FLYC.get(F.fly); if (!p) { p = { pts: F.fly }; FLYC.set(F.fly, p); } return p; }
function heartPt(t) { return [16 * Math.sin(t) ** 3 / 16, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16 - .2]; }
function fxParticles(L, t, cap = 1800) {
  const F = L.fx, D = S.P.dur, loop = S.P.loop, out = [], a = L.t0, b = L.t1, rnd = F.rand / 100;
  const maxLife = F.life * (1 + rnd * .5) + .01, cyc = loop ? Math.ceil(maxLife / D) + 1 : 1, n = F.rate > 0 ? Math.floor((b - a) * F.rate + 1e-6) : 0;
  const Pnow = F.world ? null : pose(L, t), cells = F.emit === 'paint' && F.paint.length ? F.paint : null, fly = F.fly && F.fly.length >= 4 ? flyPa(F) : null;
  const add = (k, bk) => {
    const age = t - bk; if (age < 0 || age > maxLife || out.length >= cap) return;
    const sd = F.seed * 7919 + k * 131, r = i => hash(sd, i);
    const life = F.life * (1 + (r(1) - .5) * rnd); if (age > life) return; const u = age / life;
    let ox = 0, oy = 0; const e = F.esz, an = r(3) * TAU;
    if (cells) { const ci = Math.floor(r(2) * cells.length / 2) * 2; ox = (cells[ci] + r(3) - .5) * 8; oy = (cells[ci + 1] + r(10) - .5) * 8; }   // 🖌 칠한 칸 중 하나에서
    else switch (F.emit) { case 'line': ox = (r(2) * 2 - 1) * e; break; case 'circle': { const rr = e * Math.sqrt(r(2)); ox = Math.cos(an) * rr; oy = Math.sin(an) * rr; break; }
      case 'ring': ox = Math.cos(an) * e; oy = Math.sin(an) * e; break; case 'box': ox = (r(2) * 2 - 1) * e; oy = (r(3) * 2 - 1) * e; break;
      case 'heart': { const q = heartPt(an); ox = q[0] * e; oy = q[1] * e; break; } }
    let dir = F.dir * RAD; if (F.out) dir = (ox === 0 && oy === 0) ? r(9) * TAU : Math.atan2(oy, ox);
    dir += (r(4) - .5) * F.spread * RAD; const spd = F.spd * (1 + (r(5) - .5) * rnd), vx = Math.cos(dir) * spd, vy = Math.sin(dir) * spd, k2 = F.drag;
    const pos = ag => {   // 이 알갱이가 ag 초 살았을 때 자리 (🏃 얼마나 갔나 = 시간 대신 곡선)
      const uu = clamp(ag / life, 0, 1), ae = curveAt(F.cd, uu) * life; let px, py;
      if (fly) { const q = pathAt(fly, curveAt(F.cd, uu)), w = (r(4) - .5) * F.flyW; px = ox + q.x - F.fly[0] - Math.sin(q.a) * w; py = oy + q.y - F.fly[1] + Math.cos(q.a) * w; }   // 〰 날아갈 길
      else { const f = k2 > .001 ? (1 - Math.exp(-k2 * ae)) / k2 : ae, g = k2 > .001 ? (ae - f) / k2 : .5 * ae * ae; px = ox + vx * f + F.gx * g; py = oy + vy * f + F.gy * g; }
      if (F.swirl) { const q = F.swirl * ae * RAD, c = Math.cos(q), s2 = Math.sin(q); [px, py] = [px * c - py * s2, px * s2 + py * c]; }
      if (F.wob) { const w = F.wob * Math.sin(TAU * F.wobf * ag + r(6) * TAU); px += -Math.sin(dir) * w; py += Math.cos(dir) * w; }
      if (F.att) { const m = 1 - Math.exp(-F.att * ae); px = lerp(px, F.ax, m); py = lerp(py, F.ay, m); }
      return [px, py * F.flat];   // 눕히기 = 위아래를 납작하게
    };
    const [px, py] = pos(age), [qx, qy] = pos(Math.min(life, age + .02));
    let rot = F.spin * age * (r(6) < .5 ? -1 : 1) + (F.spin ? r(8) * 360 : 0);
    if (F.align) rot += Math.atan2(qy - py, qx - px) / RAD;
    let al = curveAt(F.ca, u); if (F.tw) al *= 1 - F.tw / 100 * (.5 + .5 * Math.sin(TAU * (age * 3 + r(8))));
    const P = Pnow || pose(L, loop ? ((bk % D) + D) % D : bk), cs = Math.cos(P.r * RAD), sn = Math.sin(P.r * RAD), W2 = (x, y) => [P.x + (x * cs - y * sn) * P.s, P.y + (x * sn + y * cs) * P.s];
    const [X, Y] = W2(px, py), o = { x: X, y: Y, z: F.sz * curveAt(F.cs, u) * (1 + (r(7) - .5) * rnd * .8) * P.s, r: rot + P.r, a: al, u, c: rampAt(F.cols, u) };
    if (F.trail > 0) { o.tr = []; for (let j = 1; j <= 6; j++) { const ag = age - F.trail * j / 6; if (ag < 0) break; o.tr.push(W2(...pos(ag))); } }   // ✴️ 지나온 꼬리
    out.push(o);
  };
  for (let c = 0; c < cyc; c++) { const off = c * D; for (let k = 0; k < n; k++) add(k, a + k / F.rate - off); for (let j = 0; j < F.burst; j++) add(100000 + j, a - off); }
  return out;
}
const SPRC = new WeakMap();
function sprCache(F) { let c = SPRC.get(F); const sig = F.tint + JSON.stringify(F.cols) + F.frames.map(g => g.w + g.d.join(',')).join('|'); if (c && c.sig === sig) return c.list; const list = F.frames.map(G => sprTint(F, G)); SPRC.set(F, { sig, list }); return list; }
function sprTint(F, G) {   // 그린 알갱이 한 장 → 사는 동안 색 16칸 (밝은 칸은 더 밝게 · 어두운 칸은 더 짙게)
  const base = pixCv(G), list = [];
  if (!F.tint) list.push(base);
  else for (let j = 0; j < 16; j++) {
    const cv = document.createElement('canvas'); cv.width = G.w; cv.height = G.h; const x = cv.getContext('2d'), col = hex2rgb(rampAt(F.cols, j / 15));
    G.d.forEach((v, i) => { if (!v) return; const q = hex2rgb(v), lum = (q[0] * .299 + q[1] * .587 + q[2] * .114) / 255;
      const o = lum < .5 ? col.map(ch => ch * (.35 + 1.3 * lum)) : col.map(ch => lerp(ch, 255, (lum - .5) * 1.2)); x.fillStyle = rgb2hex(...o); x.fillRect(i % G.w, Math.floor(i / G.w), 1, 1); });
    list.push(cv);
  }
  return list;
}
function contentCv(L) {   // 다른 층 그림을 알갱이로 쓸 때 (한 장면에 한 번만 그려요)
  const b = cbox(L), w = Math.ceil(b.x1 - b.x0) + 4, h = Math.ceil(b.y1 - b.y0) + 4, c = poolCv('src', 256), sc = Math.min(1, 254 / Math.max(w, h)), x = clr(c);
  x.translate(128, 128); x.scale(sc, sc); x.translate(-(b.x0 + b.x1) / 2, -(b.y0 + b.y1) / 2); drawContent(x, L, null); c._w = w * sc; c._h = h * sc; return c;
}
function drawFx(x, L, t) {
  const F = L.fx, ps = fxParticles(L, t); if (!ps.length) return;
  const src = F.shape === 'layer' ? S.P.layers.find(l => l.id === F.src && l.type !== 'fx') : null, sc = F.shape !== 'layer' ? sprCache(F) : null, cc = src ? contentCv(src) : null;
  if (F.trail > 0) for (const q of ps) if (q.tr && q.tr.length) {   // ✴️ 점선 · 선 꼬리
    x.save(); x.globalAlpha = clamp(q.a, 0, 1) * .8; x.fillStyle = x.strokeStyle = q.c; x.lineWidth = Math.max(.8, 1.6 * q.z); x.lineCap = 'round';
    if (F.trailK === 'line') { x.beginPath(); x.moveTo(q.x, q.y); q.tr.forEach(p => x.lineTo(p[0], p[1])); x.stroke(); } else q.tr.forEach((p, i) => { x.globalAlpha = clamp(q.a, 0, 1) * (1 - i / 7); x.beginPath(); x.arc(p[0], p[1], Math.max(.8, 1.5 * q.z), 0, TAU); x.fill(); });
    x.restore(); }
  for (const q of ps) {
    if (q.a <= .005 || q.z <= .01) continue; x.save(); x.globalAlpha = clamp(q.a, 0, 1); x.translate(q.x, q.y); x.rotate(q.r * RAD); const z = q.z;
    if (F.shape === 'layer') { if (cc) { const s = z * .35; x.drawImage(cc, 0, 0, 256, 256, -128 * s, -128 * s, 256 * s, 256 * s); } }
    else { const nf = F.frames.length, fi = Math.min(nf - 1, Math.floor(frac(Math.min(q.u, .9999) * Math.max(1, F.fcyc)) * nf)), G = F.frames[fi], c = sc[fi][F.tint ? Math.min(15, Math.floor(q.u * 16)) : 0], w = G.w * 3 * z, h = G.h * 3 * z; x.imageSmoothingEnabled = false; x.drawImage(c, -w / 2, -h / 2, w, h); }   // 🍡 내 그림 (여러 장 = 사는 동안 차례로)
    x.restore();
  }
}

// ════════ 5. 🎨 겉모습 : 표면 효과(셰이더) · 테두리 · 그림자 · 빛남 ════════
const MODES = [['source-atop', '그대로'], ['overlay', '겹치기'], ['screen', '밝게'], ['soft-light', '은은하게'], ['multiply', '어둡게'], ['color', '색만']];
// 🌊 내 휘기 = 휘는 모양을 줄로 직접 그려요 (일렁이기 · 꼬물꼬물 대신 · 도련 12-14 '클릭 한 번으로 결과가 나오는 건 재미없어')
// 🎨 내 표면 = 재료로 직접 만든 겉모습 : ① 무늬 한 조각 (그리면 반복 · 뿌리기) ② 색 (리본 · 띠 · 한 줄) ③ 움직이기 (방향 · 흐르기 · 한 바퀴 진하기 줄) 🔦 빛 ④ 섞기 · 가장자리만
const newWarp = () => ({ k: 'warp', dir: 'x', prof: Array(MYN).fill(0), amp: 10, rep: 2, n: 1, steps: 0, jit: false });
const newSurf = () => ({ k: 'my', a: 100, mode: 'source-atop', tile: null, lay: 'grid', ts: 20, cnt: 24, seed: 3, cm: 'rib',
  cols: [{ p: 0, c: '#ff9bb9' }, { p: 1, c: '#c9a8ff' }], bw: 120, hard: false, one: false, pos: .5, ang: 30, n: 0, op: Array(16).fill(1), edge: 0, bl: 0,
  wv: Object.assign(newWarp(), { on: false, dir: 'y', amp: 6 }), lt: { on: false, x: .32, y: .28, r: .3, soft: 70, c: '#ffffff', pth: null, sx: 1, rot: 0 } });
const RIBQ = { '🌈': ['#ff7aa6', '#ffb36b', '#ffe27a', '#7fdcc0', '#8fd0ff', '#c9a8ff', '#ff7aa6'], '⬜': ['#ffffff', '#ffffff'], '🩷': ['#ffc2d6', '#c9a8ff'], '🌙': ['#c9a8ff', '#8fd0ff'], '🍑': ['#ffe27a', '#ff9bb9'] };   // 색 리본 빨리 칠하기 (물감 · 고쳐 써요)
const ribOf = a => a.map((c, i) => ({ p: +(i / Math.max(1, a.length - 1)).toFixed(3), c }));

function tintCv(src, col, a = 1, name = 'm2') { const T = poolCv(name, src.width), x = clr(T); x.drawImage(src, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = rgba(col, a); x.fillRect(0, 0, T.width, T.height); x.globalCompositeOperation = 'source-over'; return T; }
const frac = v => v - Math.floor(v);
function warpCv(c, e, t, k, bb) {   // 🌊 그린 모양 줄대로 줄마다 밀어요 (↔ 옆으로 · ↕ 위아래로) · 흐르기 = 루프마다 n 번 · 뚝뚝 = 한 바퀴를 n 번 끊어서 · 🎲 뒤섞기 = 끊길 때마다 아무렇게나 (손그림 꼬물꼬물)
  if (!e.amp || !e.prof || e.prof.every(v => !v)) return; const T = poolCv('m2', c.width); copyTo(T, c); const x = clr(c), st = Math.max(1, Math.round(2 * k)), N = c.width;
  let ph = t / S.P.dur; if (e.steps > 0) { const q = Math.floor(ph * e.steps); ph = e.jit ? hash(q, 91) : q / e.steps; }
  const y0 = (e.dir === 'y' ? bb.x0 : bb.y0) * k, len = Math.max(8, (e.dir === 'y' ? bb.x1 - bb.x0 : bb.y1 - bb.y0) * k);
  for (let v = 0; v < N; v += st) { const d = e.amp * k * myAt2(e.prof, frac((v - y0) / len * e.rep + e.n * ph)); if (e.dir === 'y') x.drawImage(T, v, 0, st, N, v, d, st, N); else x.drawImage(T, 0, v, N, st, d, v, N, st); }
}
const SURFX = {
  warp(c, e, t, k, bb) { warpCv(c, e, t, k, bb); },
  my(c, e, t, k, bb) {   // 🎨 내 표면
    const D = S.P.dur, ph = t / D, sc = e.tile && e.lay === 'scatter', glob = sc ? 1 : curveAt(e.op, frac(ph)), lit = e.lt && e.lt.on;
    if (glob <= .002 && !lit) return;
    const T = poolCv('s1', c.width), x = clr(T); x.setTransform(k, 0, 0, k, 0, 0);
    const w = bb.x1 - bb.x0, h = bb.y1 - bb.y0, cx = (bb.x0 + bb.x1) / 2, cy = (bb.y0 + bb.y1) / 2, R = Math.hypot(w, h) / 2 + 4, a = e.ang * RAD, ca = Math.cos(a), sa = Math.sin(a), tl = 0;
    const ribbon = X => {   // ② 색 리본을 방향 따라 (반복 띠 · 한 줄 · 딱딱하게 = 프리즘)
      const bw = Math.max(4, e.bw), st = e.cols.slice().sort((p, q) => p.p - q.p), col = u => e.hard ? st[Math.min(st.length - 1, Math.floor(clamp(u, 0, .9999) * st.length))].c : rampAt(st, u);
      X.save(); X.translate(cx, cy); X.rotate(a);
      if (e.one) { const ext = Math.abs(ca) * w + Math.abs(sa) * h, p = e.n ? -R - bw / 2 + (2 * R + bw) * frac(e.n * ph + tl * .5) : ((e.pos != null ? e.pos : .5) - .5 + tl * .3) * ext, g = X.createLinearGradient(p - bw / 2, 0, p + bw / 2, 0); for (let i = 0; i <= 24; i++) g.addColorStop(i / 24, col(i / 24)); X.fillStyle = g; X.fillRect(p - bw / 2, -R, bw, 2 * R); }
      else { const off = (e.n * ph + tl * .6) * bw, g = X.createLinearGradient(-R, 0, R, 0), N = Math.min(400, Math.ceil(2 * R / bw * 24)); for (let i = 0; i <= N; i++) { const px = -R + 2 * R * i / N; g.addColorStop(i / N, col(frac((px + off) / bw))); } X.fillStyle = g; X.fillRect(-R, -R, 2 * R, 2 * R); }
      X.restore(); };
    if (!e.tile) { if (e.cm !== 'off') ribbon(x); }
    else {   // ① 무늬 한 조각 → 바둑판 반복 · 여기저기 뿌리기 (흐르기 = 루프마다 n 칸 · 이음매 없이)
      const tc = pixCv(e.tile), s = Math.max(4, e.ts), th = s * e.tile.h / e.tile.w, nx = Math.round(e.n * ca), ny = Math.round(e.n * sa); x.imageSmoothingEnabled = false;
      if (sc) for (let i = 0; i < e.cnt; i++) { const al = curveAt(e.op, frac(ph + hash(e.seed, i + 77))); if (al <= .01) continue; const z = .6 + .8 * hash(e.seed + 2, i);
          x.globalAlpha = al; x.drawImage(tc, bb.x0 + frac(hash(e.seed, i) + nx * ph) * w - s * z / 2, bb.y0 + frac(hash(e.seed + 1, i) + ny * ph) * h - th * z / 2, s * z, th * z); }
      else { const ox = frac(nx * ph) * s, oy = frac(ny * ph) * th; for (let yy = bb.y0 - th * 2 + oy; yy < bb.y1 + th; yy += th) for (let xx = bb.x0 - s * 2 + ox; xx < bb.x1 + s; xx += s) x.drawImage(tc, xx, yy, s, th); }
      x.globalAlpha = 1; if (e.cm === 'rib') { x.globalCompositeOperation = 'source-in'; ribbon(x); x.globalCompositeOperation = 'source-over'; } }
    if (lit) {   // 🔦 빛 칠하기 (빛 길을 녹화했으면 그 길로)
      const L2 = e.lt, i = Math.floor(frac(ph) * MYN), fx = L2.pth ? L2.pth.x[i] : L2.x, fy = L2.pth ? L2.pth.y[i] : L2.y, lx = bb.x0 + (fx + tl * .1) * w, ly = bb.y0 + fy * h, r = Math.max(4, L2.r * Math.max(w, h)), g = x.createRadialGradient(lx, ly, 0, lx, ly, r);
      g.addColorStop(0, rgba(L2.c, 1)); g.addColorStop(clamp(1 - L2.soft / 100, 0, .98), rgba(L2.c, .9)); g.addColorStop(1, rgba(L2.c, 0)); x.save(); x.globalAlpha = 1 / Math.max(glob, .002); x.translate(lx, ly); x.rotate((L2.rot || 0) * RAD); x.scale(L2.sx || 1, 1); x.translate(-lx, -ly); x.fillStyle = g; x.beginPath(); x.arc(lx, ly, r, 0, TAU); x.fill(); x.restore(); }   // 🔦 빛 모양 = 늘이기 · 기울기
    x.setTransform(1, 0, 0, 1, 0, 0);
    if (e.bl > 0) { const B2 = poolCv('s3', c.width), b2 = clr(B2); cvFx(b2, T, { bl: e.bl * k }); copyTo(T, B2); }   // 🌫 번지기
    if (e.wv && e.wv.on) warpCv(T, e.wv, t, k, bb);   // 🌊 이 표면만 휘기
    if (e.edge > 0) { const E = poolCv('s2', c.width), ex = clr(E); ex.fillStyle = '#fff'; ex.fillRect(0, 0, E.width, E.height); ex.globalCompositeOperation = 'destination-out'; cvFx(ex, c, { bl: e.edge * k });   // 가장자리만
      x.globalCompositeOperation = 'destination-in'; x.drawImage(E, 0, 0); }
    x.globalCompositeOperation = 'destination-in'; x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-over';
    const cx2 = c.getContext('2d'); cx2.save(); cx2.setTransform(1, 0, 0, 1, 0, 0); cx2.globalCompositeOperation = e.mode || 'source-atop'; cx2.globalAlpha = clamp(e.a / 100 * glob, 0, 1); cx2.drawImage(T, 0, 0); cx2.restore();
  },
};
function finishLook(c, L, k, P) {
  const o = L.look.outline, sh = L.look.shadow, g = L.look.glow;
  if (o.on && o.w > 0) { const T = tintCv(c, o.c), B = poolCv('m3', c.width), bx = clr(B), r = o.w * k, n = Math.max(12, Math.round(r * 2.4)); for (let i = 0; i < n; i++) { const a = i / n * TAU; bx.drawImage(T, Math.cos(a) * r, Math.sin(a) * r); } bx.drawImage(c, 0, 0); copyTo(c, B); }
  const TA = g.on && g.add ? tintCv(c, g.c, 1, 'm4') : null;   // 🌟 빛 더하기 = 그림도 환하게 (네온)
  if (sh.on || g.on) { const B = poolCv('m3', c.width), bx = clr(B);
    if (sh.on) { const T = tintCv(c, sh.c, sh.a / 100); cvFx(bx, T, { bl: sh.b * k }, sh.x * k, sh.y * k); }
    if (g.on) { const ga = g.a / 100 * (P ? P.gl : 100) / 100, T = tintCv(c, g.c, Math.min(1, ga)); cvFx(bx, T, { bl: g.b * k }); if (ga > 1) { bx.globalAlpha = Math.min(1, ga - 1); cvFx(bx, T, { bl: g.b * k }); bx.globalAlpha = 1; } cvFx(bx, T, { bl: g.b * k * .45 }); }
    bx.drawImage(c, 0, 0); copyTo(c, B); }
  if (TA) { const cx = c.getContext('2d'); cx.save(); cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = clamp(g.a / 100 * (P ? P.gl : 100) / 100, 0, 1.6) * .35; cvFx(cx, TA, { bl: g.b * k * .6 }); cx.restore(); }
}

// ════════ 6. 한 장면 그리기 (무대 · 필름 띠 · 내보내기가 모두 이것 하나) ════════
const OWN = new Map();
function ownCv(id, size) { let c = OWN.get(id); if (!c || c.width !== size) { c = document.createElement('canvas'); c.width = c.height = size; OWN.set(id, c); } return c; }
/* 🧠 층 겉모습 기억 (도련 12-21 '기억하기') : 모양 · 크기가 그대로인 층 = 테두리 · 빛 (한 장) + 그림자 (한 장) 를 한 번만 굽고 옮기기 · 돌리기만 해요 → 끌 때도 가벼워요
   - 만들기 화면 (k = 1) 만 · 늘 바뀌는 것 (알갱이 · 모핑 · 붓 · 가져온 그림 · 흐르는 그라데이션 · 크기 · 그려짐 · 빛 키프레임 · 표면 효과 · 복제) 은 예전처럼 그때그때 */
const LKC = new Map(), LKT = { pixel: 'px', vector: 'vec', text: 'txt', grad: 'gr' }, flat = a => !a || a.every(v => v === a[0]);
const lkOk = L => LKT[L.type] && !(L.type === 'grad' && L.gr.n) && !L.look.fx.some(e => !e.off) && (L.look.outline.on || L.look.shadow.on || L.look.glow.on) && !(L.scat && L.scat.n > 1) && !['s', 'draw', 'gl', 'px'].some(p => (L.keys[p] || []).length) && !L.move.ein && !L.move.eout && (!L.my || (flat(L.my.sc) && flat(L.my.sq) && flat(L.my.fp)));
function lookSpr(L, P) {
  const lk = L.look, g = lk.glow, sh = lk.shadow, sx = P.s * P.sx, sy = P.s * P.sy, key = JSON.stringify([L[LKT[L.type]], lk.outline, sh, g, +sx.toFixed(3), +sy.toFixed(3), P.dr, P.gl]); let o = LKC.get(L.id); if (o && o.key === key) return o;
  const b = cbox(L), R = Math.hypot(Math.max(Math.abs(b.x0), b.x1) * sx, Math.max(Math.abs(b.y0), b.y1) * sy), pad = (lk.outline.on ? lk.outline.w : 0) + Math.max(g.on ? g.b * 3 : 0, sh.on ? sh.b * 3 : 0) + 4, n = Math.ceil((R + pad) * 2 / 64) * 64; if (n > 1024) return null;   // 64 칸씩 = 그림판을 여러 크기로 늘리지 않게
  const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), off = q => Object.assign({}, q, { on: false }); x.setTransform(sx, 0, 0, sy, n / 2, n / 2); drawContent(x, L, P); x.setTransform(1, 0, 0, 1, 0, 0);
  finishLook(c, { look: { outline: lk.outline, shadow: off(sh), glow: off(g) } }, 1, P); let s2 = null;
  if (sh.on) { s2 = document.createElement('canvas'); s2.width = s2.height = n; cvFx(s2.getContext('2d'), tintCv(c, sh.c, sh.a / 100), { bl: sh.b }); }
  finishLook(c, { look: { outline: off(lk.outline), shadow: off(sh), glow: g } }, 1, P); if (o) cvFree(o.c, o.s2); o = { key, c, s2, n }; LKC.set(L.id, o); return o;
}
const cvFree = (...a) => a.forEach(c => { if (c) c.width = c.height = 0; });   // 사파리 = 캔버스 메모리를 바로 돌려줘요
function renderLayer(c, L, t, k) {   // 층 하나 → c (돌려주는 값 = 그 순간 모습 · 안 보이면 null)
  const x = clr(c), P = pose(L, t), sc = L.scat, many = L.type !== 'fx' && sc && sc.n > 1;
  if (k === 1 && c.width === W && !(P.px >= 2) && lkOk(L)) {   // 🧠 기억한 겉모습 (모습은 아래 길과 같아요)
    if (t < L.t0 - 1e-6 || t > L.t1 + 1e-6 || P.o <= 0 || P.s <= 0) return null; const q = lookSpr(L, P), sh = L.look.shadow;
    if (q) { const co = Math.cos(P.r * RAD), si = Math.sin(P.r * RAD), put = (im, X, Y) => { x.setTransform(co, si, -si, co, X, Y); x.drawImage(im, -q.n / 2, -q.n / 2); }; if (q.s2) put(q.s2, P.x + sh.x, P.y + sh.y); put(q.c, P.x, P.y); x.setTransform(1, 0, 0, 1, 0, 0); return P; } }
  if (L.type === 'fx') { if (P.o <= 0) return null; x.setTransform(k, 0, 0, k, 0, 0); drawFx(x, L, t); }
  else { if (t < L.t0 - 1e-6 || t > L.t1 + 1e-6) return null;
    if (many) { const D = S.P.dur;   // ✨ 복제 · 산란 = 같은 그림을 여러 자리에 (제각각 움직임)
      for (let i = 0; i < sc.n; i++) { const Pi = sc.desync ? pose(L, (t + hash(sc.seed, i + 50) * D) % D) : P; if (Pi.o <= 0 || Pi.s <= 0) continue;
        const dx = (hash(sc.seed, i) - .5) * sc.w, dy = (hash(sc.seed + 1, i) - .5) * sc.h, f = lerp(sc.s0, sc.s1, hash(sc.seed + 2, i)) / 100, rr = (hash(sc.seed + 3, i) - .5) * 2 * sc.rot;
        x.setTransform(k, 0, 0, k, 0, 0); x.globalAlpha = clamp(Pi.o, 0, 1); x.translate(Pi.x + dx, Pi.y + dy); x.rotate((Pi.r + rr) * RAD); x.scale(Pi.s * Pi.sx * f, Pi.s * Pi.sy * f); drawContent(x, L, Pi); }
      x.globalAlpha = 1; P.o = 1; }
    else { if (P.o <= 0 || P.s <= 0) return null; x.setTransform(k, 0, 0, k, 0, 0); x.translate(P.x, P.y); x.rotate(P.r * RAD); x.scale(P.s * P.sx, P.s * P.sy); drawContent(x, L, P); } }
  x.setTransform(1, 0, 0, 1, 0, 0);
  const bb = L.type === 'fx' || many ? { x0: 0, y0: 0, x1: W, y1: W } : bbOf(L, P);
  for (const e of L.look.fx) if (!e.off && SURFX[e.k]) SURFX[e.k](c, e, t, k, bb);
  finishLook(c, L, k, P);
  if (P.px >= 2) { const n = Math.max(1, Math.round(c.width / (P.px * k))), T = poolCv('px' + n, n), tx = clr(T); tx.drawImage(c, 0, 0, n, n); const x2 = clr(c); x2.imageSmoothingEnabled = false; x2.drawImage(T, 0, 0, c.width, c.height); }   // 👾 칸 크기 (필터)
  return P;
}
const fltOf = (P, k) => ({ bl: P.bl * k, br: P.br, sa: P.sa, hu: P.hu });   // 🌫 흐림 · 밝기 · 채도 · 색 돌리기 → js/cvfilter.js cvFx (아이패드는 ctx.filter 가 없어요 · 12-21)
function renderScene(ctx, t, size, keep) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, size, size); const k = size / W; let base = null;
  for (const L of S.P.layers) {
    const c = keep ? ownCv(L.id, size) : poolCv('lay', size);
    if (!L.vis) { if (keep) c._on = false; if (!L.clip) base = null; continue; }
    const P = renderLayer(c, L, t, k); if (keep) c._on = !!P;
    if (L.clip) { if (!P) continue; if (!base) { if (keep) c._on = false; continue; } const cx = c.getContext('2d'); cx.globalCompositeOperation = 'destination-in'; cx.drawImage(base, 0, 0); cx.globalCompositeOperation = 'source-over'; }   // ✂️ 아래 층 모양 안에만
    else if (!P) { base = null; continue; } else if (keep) base = c; else { const B = poolCv('base', size); copyTo(B, c); base = B; }
    ctx.save(); ctx.globalCompositeOperation = L.look.blend || 'source-over'; ctx.globalAlpha = clamp(P.o, 0, 1); cvFx(ctx, c, fltOf(P, k)); ctx.restore();
  }
}

// ════════ 7. 되돌리기 · 저장 ════════
const snap = () => JSON.stringify(S.P, (k, v) => k[0] === '_' ? undefined : v);
let lastSnap = '';
function commit() { const s = snap(); if (s === lastSnap) return; S.hist.push(lastSnap); if (S.hist.length > 80) S.hist.shift(); S.fut = []; lastSnap = s; store(); thumbsLater(); updRail(); }
function store() { if (typeof TR !== 'undefined' && TR.on) return; if (window.moApp && moApp.onSave) moApp.onSave(lastSnap);   // 🎬 그림판 모션 레이어에 (1822)
  try { localStorage.setItem('malang_fxlab', lastSnap); } catch (e) { } }
function restore(s) { S.P = JSON.parse(s); lastSnap = s; if (!selL()) S.sel = S.P.layers.length ? S.P.layers[S.P.layers.length - 1].id : null; S.t = Math.min(S.t, S.P.dur); renderAll(); store(); }
function undo() { if (!S.hist.length) return; S.fut.push(lastSnap); restore(S.hist.pop()); }
function redo() { if (!S.fut.length) return; S.hist.push(lastSnap); restore(S.fut.pop()); }
function loadProject(P, msg) { S.hist.push(lastSnap); S.fut = []; S.P = P; lastSnap = snap(); S.sel = P.layers.length ? P.layers[P.layers.length - 1].id : null; S.t = 0; S.play = true; S.pathArm = false; renderAll(); store(); if (msg) toast(msg); }
const dirty = () => { S.dirty = true; };
let toastT = 0; function toast(s) { const e = $('#toast'); e.textContent = s; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 1800); }

// ════════ 8. 화면 조각 만들기 ════════
const CALM = new Set(['button', 'label', 'h2', 'h3', 'b']), PICT = /^[\p{Extended_Pictographic}\uFE0F\u200D\s]+/u;
const calm = c => { if (typeof c !== 'string') return c; const t = c.replace(PICT, ''); return /[\p{L}\p{N}]/u.test(t) ? t : c; };
function h(tag, props, ...kids) {
  const e = document.createElement(tag);
  if (props) for (const k in props) { const v = props[k]; if (k === 'class') e.className = v; else if (k === 'style') e.style.cssText = v; else if (k.startsWith('on')) e[k] = v; else if (k === 'html') e.innerHTML = v; else if (v !== false && v != null) e.setAttribute(k, v === true ? '' : v); }
  if (CALM.has(tag) && !APPB()) kids = kids.map(calm);   // 단추 · 이름표 · 제목 앞 그림 글자는 빼요 (차분하게 · 글자가 남을 때만) · 🎀 앱 안 = 그림판처럼 그림 글자 그대로 (도련 12-14 통일)
  for (const c of kids.flat()) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(c)); return e;
}
let LIVE = [];
function sl(label, get, set, min, max, step = 1, suf = '', key) {   // key = [층, 이름] 이면 ◆ 키프레임 단추
  const inp = h('input', { type: 'range', min, max, step }), v = h('span', { class: 'v' }), kb = h('button', { class: 'kb', title: '◆ 지금 때에 키프레임 넣기 · 빼기' }, key ? '◆' : '');
  const show = () => { const x = +get(); inp.value = x; v.textContent = (step < 1 ? x.toFixed(step < .1 ? 2 : 1) : Math.round(x)) + suf; if (key) { const [L, p] = key; kb.className = 'kb' + (L.keys[p] ? ' has' : '') + (keyAt(L, p, S.t) ? ' on' : ''); } };
  inp.oninput = () => { set(+inp.value); show(); dirty(); }; inp.onchange = () => { commit(); if (key) renderPanel(); };   // 키프레임 칸 = 손을 떼면 '오는 길' 고르기가 보이게
  if (key) kb.onclick = () => { const [L, p] = key; if (keyAt(L, p, S.t)) delKey(L, p, S.t); else setKey(L, p, S.t, keyVal(L, p, S.t)); commit(); renderPanel(); renderTimeline(); };
  show(); LIVE.push(show); return h('div', { class: 'row' }, h('label', { title: label }, label), inp, v, kb);
}
function seg(opts, get, set, re = true) { const d = h('div', { class: 'seg' }); opts.forEach(([v, n, tt]) => d.append(h('button', { class: get() === v ? 'on' : '', title: tt || '', onclick: () => { set(v); commit(); dirty(); if (re) renderPanel(); else [...d.children].forEach((b, j) => b.classList.toggle('on', opts[j][0] === v)); } }, n))); return d; }
function chk(label, get, set, re) { const i = h('input', { type: 'checkbox' }); i.checked = !!get(); i.onchange = () => { set(i.checked); commit(); dirty(); if (re) renderPanel(); }; return h('label', { class: 'chk' }, i, label); }
function colr(get, set) { const i = h('input', { type: 'color', value: get() }); i.oninput = () => { set(i.value); dirty(); }; i.onchange = () => { commit(); }; return i; }
function sel(opts, get, set, re) { const s = h('select', {}); opts.forEach(([v, n]) => s.append(h('option', { value: v }, n))); s.value = get(); s.onchange = () => { set(s.value); commit(); dirty(); if (re) renderPanel(); }; return s; }
const card = (title, em, ...kids) => h('div', { class: 'card' }, h('h2', {}, title, em ? h('em', {}, em) : null), ...kids);
const note = s => h('div', { class: 'note', html: s });

// ════════ 9. 왼쪽 단계 탭 · 재생 칸 ════════
const TABS = [['make', '그리기', '① 무엇을 — 그림 · 선 · 글자 · 알갱이를 직접'], ['look', '입히기', '② 겉모습 — 색 · 테두리 · 홀로 · 반짝이 · 일렁이기'], ['move', '움직이기', '③ 움직임 — 키프레임 · 길 · 내 움직임 · 나타나기']];   // 📤 내보내기 탭 = 앱 밖으로 파일이 나가면 안 돼서 영구 삭제 (도련 12-14)
const ic = n => h('span', { style: 'display:contents', html: `<svg class="i"><use href="#mo-${n}"/></svg>` });   // 선 아이콘 (head 의 그림 모음)
function updRail() {
  const T = $('#steps'); T.innerHTML = '';
  const LY = ROOT.classList.contains('app') && !!document.querySelector('#moRoot #moLyHost .pp-rbox');   // 🗂️ 레이어 카테고리 = 그림판과 같은 레이어 칸 (도련 12-15 · 1826)
  if (LY) T.append(h('button', { class: APPL.ly ? 'on' : '', 'data-ly': '1', title: '그림판 레이어 · 고른 레이어 · 칼선', onclick: () => lyTab(true) }, '🗂️ 레이어'));
  ROOT.classList.toggle('mo-lytab', LY && !!APPL.ly);
  TABS.forEach(([k, n, tt]) => T.append(h('button', { class: S.tab === k && !(LY && APPL.ly) ? 'on' : '', title: tt, onclick: () => { APPL.ly = false; S.tab = k; S.pathArm = false; S.recArm = false; S.ltRec = null; updRail(); renderPanel(); dirty(); } }, n)));
  const A = $('#rail'); A.innerHTML = '';   // 왼쪽 = 층 만들기 7개 늘 보여요 (도련 12-14 '숨어 있지 말고 밖에')
  A.append(h('div', { class: 'addh' }, '층 만들기'), ...ADDS.map(([k, n, d, bg, c]) => h('button', { class: 'addk', 'data-k': k, title: n + (d ? ' · ' + d : ''), onclick: () => addLayer(k) }, h('span', { class: 'ic', style: `background:${bg};color:${c}` }, ic(TSVG[k][0])), h('small', {}, n === '그라데이션' ? '그라데' : n))));
  const R = $('#toolc'); R.innerHTML = ''; R.hidden = true;   // 🧹 무대 오른쪽 도구 칸 없앰 (도련 12-15 · 어니언 · 틸트 · 터뜨리기 영구 삭제) · 〰 길 · 손잡이 = 아래 보기 막대로
  const pb = $('#mview [data-v="path"]'); if (pb) pb.classList.toggle('on', !!S.showPath);
  const FT = $('#ftools'); FT.innerHTML = ''; const L = selL(); FT.hidden = !L || L.type !== 'fx' || S.tab !== 'make'; if ($('#mid').classList.contains('hasft') !== !FT.hidden) { $('#mid').classList.toggle('hasft', !FT.hidden); setTimeout(fit); } if (FT.hidden) return;   // ✨ 알갱이 층 : 무대 위 도구 막대 (도련 12-11 시안3 · 초록 점 = 쓰고 있어요)
  const F = L.fx, g = L.look.glow, dot = u => u ? h('i', { class: 'ud' }) : null, fset = k => () => { S.ftool = k; updRail(); renderPanel(); dirty(); };
  const fb = (k, n, tt, u) => h('button', { class: S.ftool === k ? 'on' : '', 'data-f': k, title: tt, onclick: fset(k) }, ic(n), dot(u));
  const tg = (k, n, tt, u, on, off) => h('button', { 'data-f': k, title: tt + (u ? ' · 켜짐 (무대 손잡이로 조절 · 누르면 끄기)' : ' · 누르면 켜기'), onclick: () => { (u ? off : on)(); commit(); updRail(); renderPanel(); bump(); } }, ic(n), dot(u));
  const moved = !!(F.fly || F.gx || F.gy || F.swirl || F.att);
  FT.append(...[fb('look', 'eye', '보기 · 무대 손잡이 끌기', false), fb('brush', 'brush', '나오는 곳 칠하기', F.paint.length > 0), fb('erase', 'eraser', '칠한 곳 지우기', false), fb('fly', 'path', '날아갈 길 그리기', !!F.fly), h('span', { class: 'fsep' }),
    tg('grav', 'grav', '중력 (🔵 손잡이)', !!(F.gx || F.gy), () => { F.gx = 0; F.gy = 90; }, () => { F.gx = F.gy = 0; }),
    tg('fan', 'fan', '퍼짐 부채 (🪭 손잡이)', F.spread > 0, () => { F.spread = 60; }, () => { F.spread = 0; }),
    tg('swirl', 'swirl', '소용돌이 (🌀 손잡이)', !!F.swirl, () => { F.swirl = 180; }, () => { F.swirl = 0; }),
    tg('att', 'magnet', '끌림 (🍎 손잡이)', F.att > 0, () => { F.att = 2; F.ax = 0; F.ay = -120; }, () => { F.att = 0; }),
    tg('glow', 'bulb', '빛 번짐 (💡 손잡이)', !!g.on, () => { g.on = true; g.b = 12; }, () => { g.on = false; }),
    moved ? h('button', { 'data-f': 'reset', title: '움직임 다 지우기 (길 · 중력 · 소용돌이 · 끌림 → 그 자리로)', onclick: () => { F.fly = null; F.gx = F.gy = 0; F.swirl = 0; F.att = 0; commit(); updRail(); renderPanel(); bump(); toast('🧹 움직임을 지웠어요 (↶ 뒤로로 되살려요)'); } }, ic('broom')) : null].filter(Boolean));   // 없는 단추(null)는 빼요
}
const UIS = [['a', '로즈 아이보리', ['#f8f4f1', '#d9708f', '#3a2e33']], ['b', '라벤더 드림', ['#efe9fb', '#8f7ad6', '#f2b3cf']], ['c', '밀크티 노트', ['#f3ede4', '#c08a6a', '#4a3f36']], ['d', '밤 작업실', ['#1d1820', '#f0a3b8', '#f0c3a8']], ['e', '말랑 처음 색', ['#fde9f1', '#d9708f', '#e9e3fb']], ['f', '말랑 몽글', ['#fde9f1', '#e9e3fb', '#d9708f']]];   // f = 처음 색 바탕이 옆 · 아래 판까지 비쳐요 (도련 12-14)   // e = 처음 모션 색 (12-14 tools 0078 · 도련 '원래 색도 다시')
function setUi(k, keep) { if (!UIS.some(u => u[0] === k)) k = 'a'; ROOT.classList.remove('ui-a', 'ui-b', 'ui-c', 'ui-d', 'ui-e', 'ui-f'); ROOT.classList.add('ui-' + k); if (!keep) try { localStorage.setItem('malang_fxlab_ui', k); } catch (e) { }
  const L = $('#uiList'); L.innerHTML = ''; UIS.forEach(([v, n, c]) => L.append(h('button', { class: v === k ? 'on' : '', 'data-ui': v, onclick: () => { $('#uiPop').hidden = true; setUi(v); } }, h('span', { class: 'uip' }, ...c.map(x => h('i', { style: 'background:' + x }))), n))); thumbsLater(); }   // 🎨 화면 색 (도련 12-14 · 이 브라우저에 기억)
const BGS = [['dark', '밤'], ['check', '체크'], ['light', '크림'], ['paper', '공책'], ['grid', '모눈']];
function updBg() {   // 무대 오른쪽 위 : 바탕 고르기
  $('#bgDot').className = 'bgd bgi-' + S.P.bg; const L = $('#bgList'); L.innerHTML = '';
  BGS.forEach(([k, n]) => L.append(h('button', { class: S.P.bg === k ? 'on' : '', onclick: () => { S.P.bg = k; $('#stage').className = 'stage ' + k; $('#bgPop').hidden = true; updBg(); thumbsLater(); dirty(); } }, h('i', { class: 'bgi-' + k }), n)));
}
function setDur(v) { const P = S.P, o = P.dur; v = Math.round(clamp(+v || 2, MIND, MAXD) * 10) / 10; P.dur = v; for (const L of P.layers) { if (L.t1 >= o - 1e-6) L.t1 = v; L.t1 = Math.min(L.t1, v); L.t0 = Math.min(L.t0, L.t1 - fr()); if (L.t0 < 0) L.t0 = 0; } S.t = Math.min(S.t, v); commit(); renderTimeline(); dirty(); }
function updCtl() {
  const C = $('#ctl'); C.innerHTML = '';
  C.append(
    h('button', { class: 'round', title: '처음부터', onclick: () => { S.t = 0; S.play = true; updCtl(); onTime(); } }, ic('first')),
    h('button', { class: 'round big', id: 'bPlay', 'data-p': S.play ? 1 : 0, title: '재생 · 멈춤 (스페이스)', onclick: () => { if (!S.play && !S.P.loop && S.t >= S.P.dur - 1e-6) S.t = 0; S.play = !S.play; updCtl(); } },
      h('span', { style: 'display:contents', html: S.play ? '<svg class="i" style="fill:#fff;stroke:none"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>' : '<svg class="i" style="fill:#fff;stroke:none"><path d="M8 5v14l11-7z"/></svg>' })),
    h('button', { class: 'round' + (S.P.loop ? ' on' : ''), title: S.P.loop ? '계속 반복 (이음매 없이) · 누르면 한 번만' : '한 번만 · 누르면 계속 반복', onclick: () => { S.P.loop = !S.P.loop; commit(); updCtl(); dirty(); } }, ic(S.P.loop ? 'loop' : 'once')),
    h('span', { class: 'tnum', id: 'tnum' }, ''), h('span', { class: 'sp' }));
  // ⏱ 길이 = 막대 0.2 ~ 2초 · 0.1초씩 (도련 12-19 '슬라이드로 0.2부터 2초까지') · 끄는 동안 숫자만 · 놓으면 길이 바뀜
  const dur = h('input', { type: 'range', class: 'durr', min: MIND, max: MAXD, step: .1, value: S.P.dur, 'aria-label': '길이 (초)' }), dv = h('b', { class: 'durv' }, (+S.P.dur).toFixed(1));
  dur.oninput = () => { dv.textContent = (+dur.value).toFixed(1); }; dur.onchange = () => setDur(dur.value);
  C.append(h('label', {}, '길이', dur, dv, '초'));   // 재생 ¼ · ½ · 1× 단추 뺐어요 (도련 12-18 · 늘 1×)
  updBg(); onTime();
}

// ════════ 10. 아래 : 🎞 필름 띠 + 층 막대 ════════
const TCOL = { morph: '#d6ecf7', pixel: '#f6c3d3', vector: '#dccff6', brush: '#f4c9dc', text: '#f8d6b8', image: '#c8e3f5', grad: '#f6e3ad', fx: '#c3e9dc' };
const TSVG = { morph: ['morph', '#6fb8f2'], pixel: ['grid', '#f27aa0'], vector: ['pen', '#c9a8ff'], brush: ['brush', '#f4a7c0'], text: ['text', '#9fd8e6'], image: ['img', '#9fd0a0'], grad: ['grad', '#e0b0f0'], fx: ['spark', '#ffd27a'] };
const MO_DRAW = false;   // ✏️ 모션 안 그리기 (선 · 붓 · 🎨 도트(그림) · 🔤 글자는 12-18 다시 살렸어요) 없앴어요 (도련 12-17 '그림은 그림 · 곡선 · 모션은 움직임만') = 그림판에서 그리고 🗂️ 가져오기 (예전 작업의 그 층은 움직임 · 입히기 그대로)
const ADDS = [['pixel', '도트', '칸 그림', '#fdeef3', '#e0789a'], ['text', '글자', '', '#eaf4f6', '#5fa3b3'], ['image', '가져오기', '내 그림', '#eef5ea', '#7aa86a'], ['grad', '그라데이션', '', '#f6eefb', '#b17ab8'], ['morph', '모핑', '모양이 바뀌어요', '#e8f4fc', '#4f97c4'], ['fx', '알갱이', '반짝 · 눈', '#fff6df', '#d8a832']];
function renderTimeline() {
  const F = $('#film'); F.innerHTML = ''; const D = S.P.dur;
  const strip = h('div', { class: 'strip', id: 'strip', title: '끌어서 시간 옮기기' }, h('canvas', { id: 'stripCv' }), h('div', { class: 'head', id: 'head' }));
  F.append(h('div', { class: 'trow' }, h('div', { style: 'width:250px;flex:none;padding-left:8px', class: 'hint' }, '시간 · 끌어서 옮겨요'), strip));
  const scrub = e => { const r = strip.getBoundingClientRect(); S.t = snapT(clamp((e.clientX - r.left) / r.width, 0, 1) * D); S.play = false; updCtl(); };
  strip.onpointerdown = e => { cap(strip, e); scrub(e); strip.onpointermove = scrub; };
  strip.onpointerup = () => { strip.onpointermove = null; renderPanel(); };   // 그때 키프레임 칸 (오는 길 고르기) 이 보이게
  const rows = h('div', { class: 'rows', id: 'rows' }); F.append(rows);
  [...S.P.layers].reverse().forEach(L => rows.append(layerRow(L)));
  if (!S.P.layers.length) rows.append(h('div', { class: 'hint', style: 'padding:12px 8px' }, '아직 층이 없어요 · 왼쪽 「층 만들기」에서 골라요'));
  else rows.append(h('div', { class: 'hint', style: 'padding:6px 8px 0' }, '막대를 끌면 나오는 때 · 양 끝 = 길이 · ◆ = 키프레임 · 위에 있는 층이 앞에 보여요'));
  thumbsLater(); onTime();
}
const snapT = t => Math.round(t * FPS) / FPS;
function layerRow(L) {
  const D = S.P.dur, on = L.id === S.sel;
  const nm = h('b', { title: '두 번 누르면 이름 바꾸기' }, L.name);
  nm.ondblclick = () => { const i = h('input', { type: 'text', value: L.name }); nm.replaceWith(i); i.focus(); i.select(); const done = () => { L.name = i.value.trim() || L.name; commit(); renderTimeline(); renderPanel(); }; i.onblur = done; i.onkeydown = e => { if (e.key === 'Enter') i.blur(); e.stopPropagation(); }; };
  const idx = S.P.layers.indexOf(L), mv = d => { const j = idx + d; if (j < 0 || j >= S.P.layers.length) return; const A = S.P.layers; [A[idx], A[j]] = [A[j], A[idx]]; commit(); renderTimeline(); dirty(); };
  const who = h('div', { class: 'who', style: L.clip ? 'padding-left:16px' : '', onclick: e => { if (e.target.tagName === 'BUTTON' || e.target.tagName === 'INPUT') return; select(L.id); } },
    h('i', { class: 'lt', style: 'color:' + TSVG[L.type][1] }, ic(TSVG[L.type][0])), nm,
    h('button', { class: L.vis ? '' : 'off', title: '보이기', onclick: () => { L.vis = !L.vis; commit(); renderTimeline(); dirty(); } }, ic('eye')),
    h('button', { class: L.clip ? '' : 'off', title: '✂️ 클리핑 : 바로 아래 층 모양 안에만 보여요', onclick: () => { L.clip = !L.clip; commit(); renderTimeline(); dirty(); } }, ic('scis')),
    h('button', { class: L.lock ? '' : 'off', title: '🔒 잠금 : 무대에서 안 잡혀요', onclick: () => { L.lock = !L.lock; commit(); renderTimeline(); dirty(); } }, ic('lock')),
    h('button', { title: '앞으로', onclick: () => mv(1) }, ic('up')), h('button', { title: '뒤로', onclick: () => mv(-1) }, ic('down')),
    h('button', { title: '똑같이 하나 더', onclick: () => dupLayer(L) }, ic('copy')),
    h('button', { title: '층 지우기', onclick: () => delLayer(L) }, ic('x')));
  const lane = h('div', { class: 'lane' }), bar = h('div', { class: 'bar', style: `background:${TCOL[L.type]};${on ? 'box-shadow:0 0 0 1.5px var(--deep) inset' : ''}` }, h('div', { class: 'hd l' }), h('div', { class: 'hd r' }));
  const place = () => { bar.style.left = L.t0 / D * 100 + '%'; bar.style.width = (L.t1 - L.t0) / D * 100 + '%'; }; place(); lane.append(bar);
  keyTimes(L).forEach(kt => { const d = h('div', { class: 'dia', 'data-t': kt, title: `◆ ${kt.toFixed(2)}초 · 끌면 옮기기 · 두 번 누르면 지우기`, style: `left:${kt / D * 100}%` }); lane.append(d);
    d.onpointerdown = e => { e.stopPropagation(); cap(d, e); const ns = S.sel !== L.id; S.sel = L.id; const r = lane.getBoundingClientRect(); let cur = kt, moved = false;   // 고르기만 (다시 그리면 끌던 것이 사라져요 · 손 떼면 다시 그려요) · 주석 뒤에 숨어 있던 줄을 앞으로 (12-21)
      d.onpointermove = ev => { const nt = snapT(clamp((ev.clientX - r.left) / r.width, 0, 1) * D); if (Math.abs(nt - cur) < 1e-6) return; moved = true; for (const p in L.keys) { for (const k of L.keys[p]) if (Math.abs(k.t - cur) < 1e-4) k.t = nt; L.keys[p].sort((a, b) => a.t - b.t); } cur = nt; d.style.left = nt / D * 100 + '%'; S.t = nt; S.play = false; onTime(); dirty(); };
      d.onpointerup = () => { d.onpointermove = null; if (moved) { commit(); renderTimeline(); renderPanel(); } else { S.t = cur; S.play = false; updCtl(); if (ns) { renderTimeline(); renderPanel(); } } }; };
    d.ondblclick = e => { e.stopPropagation(); for (const p in L.keys) delKey(L, p, kt); commit(); renderTimeline(); renderPanel(); }; });
  lane.onpointerdown = e => {
    const r = lane.getBoundingClientRect(), tAt = ev => clamp((ev.clientX - r.left) / r.width, 0, 1) * D;
    if (e.target === lane) { S.t = snapT(tAt(e)); S.play = false; select(L.id, true); updCtl(); return; }
    const mode = e.target.classList.contains('l') ? 'l' : e.target.classList.contains('r') ? 'r' : 'm', t00 = L.t0, t10 = L.t1, s0 = tAt(e), k0 = JSON.stringify(L.keys);
    cap(lane, e); S.sel = L.id;   // 고르기만 (손 떼면 다시 그려요)
    lane.onpointermove = ev => { const dt = snapT(tAt(ev) - s0), m = fr();
      if (mode === 'l') L.t0 = clamp(t00 + dt, 0, L.t1 - m); else if (mode === 'r') L.t1 = clamp(t10 + dt, L.t0 + m, D);
      else { const d2 = clamp(dt, -t00, D - t10); L.t0 = t00 + d2; L.t1 = t10 + d2; L.keys = JSON.parse(k0); for (const p in L.keys) for (const k of L.keys[p]) k.t = +(k.t + d2).toFixed(4); }   // 통째로 옮기면 키프레임도 같이
      place(); dirty(); };
    lane.onpointerup = () => { lane.onpointermove = null; commit(); renderTimeline(); renderPanel(); };
  };
  return h('div', { class: 'lrow' + (on ? ' on' : ''), 'data-id': L.id }, who, lane);
}
let thT = 0; function thumbsLater() { clearTimeout(thT); thT = setTimeout(drawThumbs, 300); }
function drawThumbs() {
  const c = $('#stripCv'); if (!c) return; const r = c.getBoundingClientRect(); if (!r.width) return; const dp = devicePixelRatio || 1;
  c.width = Math.round(r.width * dp); c.height = Math.round(r.height * dp); const x = c.getContext('2d'), N = 8, cw = c.width / N, TS = 128, T = poolCv('thumb', TS), tx = T.getContext('2d');
  x.fillStyle = APPB() ? '#fff' : S.P.bg === 'dark' ? '#221b27' : '#fffaf2'; x.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < (APPB() ? 0 : N); i++) { const t = (i + .5) / N * S.P.dur; renderScene(tx, t, TS, false); const s = Math.min(cw, c.height); x.drawImage(T, i * cw + (cw - s) / 2, (c.height - s) / 2, s, s);   // 그림판 안 = 눈금자만 (작은 장면은 안 보여서)
    if (!APPB()) { x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect((i + 1) * cw - dp, 0, dp, c.height); x.fillStyle = 'rgba(255,255,255,.55)'; x.font = `${9 * dp}px sans-serif`; x.fillText(t.toFixed(1) + '초', i * cw + 3 * dp, c.height - 3 * dp); } }
  if (APPB()) {                                                                // 📏 칸 눈금 + 번호 (네모 조절자와 같은 칸 · 1831)
    const NF = Math.max(1, Math.round(S.P.dur * FPS)), fw = c.width / NF, step = [1, 3, 5, 15, 30, 75].find(k => fw * k >= 34 * dp) || 75;
    x.font = `${10 * dp}px sans-serif`; x.textAlign = 'center';
    for (let f = 0; f < NF; f++) { const xx = Math.round(f * fw); const big = f % step === 0; x.fillStyle = big ? 'rgba(201,120,160,.55)' : 'rgba(201,120,160,.22)'; x.fillRect(xx, big ? c.height * .45 : c.height * .72, dp, c.height); if (big) { x.fillStyle = '#b7869c'; x.fillText(String(f + 1), xx + fw / 2, c.height * .38); } }
    x.textAlign = 'start';
  }
}
let liveN = 0;
function onTime() {
  const D = S.P.dur, hd = $('#head'); if (hd) { const N = Math.max(1, Math.round(D * FPS)), i = Math.min(N - 1, Math.floor(S.t * FPS + 1e-6));   // 🟪 지금 칸 = 네모 조절자 (도련 12-15 '일자 선 말고 넓은 네모') · 칸 하나 너비 · 칸 번호
    hd.style.left = (i + .5) / N * 100 + '%'; hd.style.width = `max(20px, ${100 / N}%)`; hd.textContent = i + 1; }
  const tn = $('#tnum'); if (tn) tn.textContent = S.t.toFixed(2) + ' / ' + D.toFixed(2) + '초';
  ROOT.querySelectorAll('.dia').forEach(d => d.classList.toggle('now', Math.abs(+d.dataset.t - S.t) < fr() / 2));
  if (!S.play || !S.recLive || ++liveN % 4 === 0) LIVE.forEach(f => f());   // 재생 = 이제 1초 15번만 불려요 (tick) · 녹화 중은 자주라 네 번에 한 번
  S.moved = true;   // 시간만 흘렀어요 (내용은 그대로) → 🧠 기억한 장면을 써도 돼요
}

// ════════ 11. 층 만들기 · 고르기 ════════
function select(id, quiet) { if (S.sel === id) return; S.sel = id; S.pathArm = false; if (!quiet) { } renderTimeline(); renderPanel(); dirty(); }
function addLayer(k) {
  if (k === 'image') { pickImage(add2); return; }
  if (k === 'morph') { const A = window.ppShapeList ? ppShapeList() : [], L = NEW.morph(A.slice(0, 2).map(o => ({ n: o.name, sh: JSON.parse(JSON.stringify(o.sh)), id: o.id }))); add2(L); mpWarm(L); return; }   // 🔀 모양이 둘 이상이면 그 둘로 · 아니면 기본 원 → 꽃잎
  const L = NEW[k](); add2(L);
  if (k === 'fx') toast('✨ 노란 점 = 나오는 곳 · 초록 화살표 = 방향 · 파란 화살표 = 중력 (무대에서 끌어요)');
  if (k === 'vector') toast('✏️ 무대 위에 바로 그려요');
  if (k === 'brush') toast('🖌 무대 위에 바로 칠해요');
}
function importLines(r, add) {   // ✍️ 그림판 곡선 → 선 그림 층 (펜으로 그린 것과 같은 길 : 그림판에서 그은 점 그대로 + 점 고르기 + 매끈하게 · 그려짐 % 가 돼요) + 🔤 글씨 = 글자 층 (도련 12-17)
  let last = null; const cur = selL();
  if (r.strokes.length) { const L = add && cur && cur.type === 'vector' ? cur : NEW.vector(), P0 = pose(L, S.t), g = 1 + Math.max(0, ...L.vec.strokes.map(q => q.g || 0));   // add = 고른 선 층에 더하기 · g = 가져온 차례 (꾸미기는 마지막에 가져온 선부터)
    r.strokes.forEach(q => { const lp = []; for (let i = 0; i < q.p.length; i += 2) lp.push(...toLocal(L, { x: q.p[i], y: q.p[i + 1] })); let pts = resampleLine(lp, 2.5 / P0.s); pts = chaikin(pts, S.pen.smooth);
      L.vec.strokes.push({ p: pts.map(v => +v.toFixed(1)), w: +(q.w / P0.s).toFixed(2), c: q.c, f: q.z ? q.f : '', z: q.z && pts.length > 4, g }); });
    if (L !== cur || !add) S.P.layers.push(L); last = L; }
  r.texts.forEach(t => { const L = NEW.text(); Object.assign(L.txt, { s: t.s, size: t.size, c: t.c }); L.x = t.x; L.y = t.y; S.P.layers.push(L); last = L; });
  if (last) { S.sel = last.id; S.tab = 'make'; commit(); renderAll(); toast('✍️ 선 그대로 가져왔어요 · 🎬 그려짐 % 로 손글씨처럼 · 원래 레이어는 👁 숨겼어요'); }
}
function add2(L) { S.P.layers.push(L); S.sel = L.id; S.tab = 'make'; commit(); renderAll(); }
function dupLayer(L) { const c = JSON.parse(JSON.stringify(L, (k, v) => k[0] === '_' ? undefined : v)); c.id = uid(); c.name = L.name + ' 2'; c.x += 16; c.y += 16; S.P.layers.splice(S.P.layers.indexOf(L) + 1, 0, c); S.sel = c.id; commit(); renderAll(); }
function delLayer(L) { const i = S.P.layers.indexOf(L); S.P.layers.splice(i, 1); OWN.delete(L.id); if (S.sel === L.id) S.sel = S.P.layers.length ? S.P.layers[Math.max(0, i - 1)].id : null; commit(); renderAll(); toast('🗑 층을 지웠어요 (↶ 뒤로로 되살려요)'); }
let imgCb = null;
function pickImage(cb) { imgCb = cb; $('#fImg').value = ''; $('#fImg').click(); }
function readImage(file, cb) {
  const fr2 = new FileReader(); fr2.onload = () => { const im = new Image(); im.onload = () => { const s = Math.min(1, 280 / Math.max(im.naturalWidth || 200, im.naturalHeight || 200)); cb(NEW.image(fr2.result, Math.round((im.naturalWidth || 200) * s), Math.round((im.naturalHeight || 200) * s))); }; im.src = fr2.result; }; fr2.readAsDataURL(file);
}
function toPixel(L, n, keepS) {   // 🖼 → 👾 가져온 그림을 그림 칸으로 (칸 하나하나 고칠 수 있게)
  const im = imgOf(L); if (!im.complete || !im.naturalWidth) { im.addEventListener('load', () => toPixel(L, n, keepS), { once: true }); return; } const ratio = L.img.h / L.img.w, w = n, hh = Math.max(1, Math.round(n * ratio)), c = document.createElement('canvas'); c.width = w; c.height = hh;
  const x = c.getContext('2d'); x.drawImage(im, 0, 0, w, hh); const d = x.getImageData(0, 0, w, hh).data, px = [];
  for (let i = 0; i < w * hh; i++) px.push(d[i * 4 + 3] > 110 ? rgb2hex(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]) : '');
  L.type = 'pixel'; L.px = { w, h: hh, d: px }; L.s = keepS != null ? keepS : Math.round(L.s * L.img.w / 160); delete L.img; L.name = L.name.replace('가져온 그림', '도트 그림'); commit(); renderAll();
}

// ════════ 12. 오른쪽 칸 (고른 층 + 지금 단계) ════════
function renderPanel() {
  updRail(); LIVE = []; const R = $('#right'), st = R.scrollTop; R.innerHTML = ''; const L = selL();
  if (!L) { R.append(h('div', { class: 'card', style: 'border:0;padding:28px 22px' }, h('b', { style: 'font-size:14px;display:block;line-height:1.5' }, '층을 고르면', h('br'), '여기에 옵션이 나와요'),
    note('처음이면 위 <b>예시</b> → 예시 구경하기로 만드는 모습을 봐요.'))); return; }
  R.append(h('div', { class: 'card', style: 'padding:14px 18px' }, h('div', { class: 'flex', style: 'flex-wrap:nowrap' }, h('i', { class: 'lth', style: 'color:' + TSVG[L.type][1] }, ic(TSVG[L.type][0])), h('span', {}, h('b', { style: 'font-size:14px;display:block' }, L.name), h('span', { class: 'hint' }, TYPE_N[L.type])), h('span', { class: 'sp' }), h('span', { class: 'hint' }, `${L.t0.toFixed(2)} ~ ${L.t1.toFixed(2)}초`))));
  ({ make: makePanel, look: lookPanel, move: movePanel })[S.tab](R, L); R.scrollTop = st;
}
const bump = () => { dirty(); thumbsLater(); };

// ── 🎨 그림 칸 (그림 그림 · 알갱이 그림이 같이 써요) ──
function flood(G, i, j, col) { const t = G.d[j * G.w + i]; if (t === col) return; const st = [[i, j]]; while (st.length) { const [a, b] = st.pop(); if (a < 0 || b < 0 || a >= G.w || b >= G.h || G.d[b * G.w + a] !== t) continue; G.d[b * G.w + a] = col; st.push([a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]); } }
function resample(G, n) { const o = G.d.slice(), ow = G.w, oh = G.h, nh = Math.max(1, Math.round(n * oh / ow)); G.d = []; for (let j = 0; j < nh; j++) for (let i = 0; i < n; i++) G.d.push(o[Math.floor(j * oh / nh) * ow + Math.floor(i * ow / n)] || ''); G.w = n; G.h = nh; }
function pixTools(G, onAny) {
  const pal = h('div', { class: 'pal' }, ...PAL.map(c => { const i = h('i', { class: S.pix.c === c ? 'on' : '', style: `background:${c}`, title: c }); i.onclick = () => { S.pix.c = c; if (S.pix.tool === 'erase' || S.pix.tool === 'pick') S.pix.tool = 'pen'; renderPanel(); }; return i; }), colr(() => S.pix.c, v => { S.pix.c = v; }));
  return [seg([['pen', '✏️ 펜'], ['erase', '🧽 지우개'], ['fill', '🪣 채우기'], ['pick', '💧 색 뽑기']], () => S.pix.tool, v => { S.pix.tool = v; }),
    h('div', { class: 'flex' }, chk('🪞 좌우 같이', () => S.pix.mirror, v => { S.pix.mirror = v; }),
      h('button', { class: 'pill', onclick: () => { G.d = G.d.map(() => ''); onAny(); commit(); renderPanel(); } }, '🗑 비우기'),
      h('button', { class: 'pill', title: '좌우 뒤집기', onclick: () => { const d = []; for (let j = 0; j < G.h; j++) for (let i = 0; i < G.w; i++) d.push(G.d[j * G.w + G.w - 1 - i]); G.d = d; onAny(); commit(); renderPanel(); } }, '↔')), pal, galleryRow(G, onAny)];
}
// 🗂 그림 보관함 (그린 그림 그림을 모아 두고 어디서든 꺼내 써요 · 이 브라우저에)
const galGet = () => { try { return JSON.parse(localStorage.getItem('malang_fxlab_gal') || '[]'); } catch (e) { return []; } };
const galSet = a => { try { localStorage.setItem('malang_fxlab_gal', JSON.stringify(a.slice(0, 40))); } catch (e) { toast('보관함이 꽉 찼어요'); } };
function galleryRow(G, onAny) {
  const row = h('div', { class: 'pal', style: 'gap:5px' }, h('button', { class: 'pill', title: '지금 그림을 보관함에 넣어요', onclick: () => { if (!G.d.some(Boolean)) return toast('빈 그림이에요'); galSet([{ w: G.w, h: G.h, d: G.d.slice() }, ...galGet()]); toast('🗂 보관함에 넣었어요'); renderPanel(); } }, '🗂 이 그림 보관하기'));
  galGet().forEach((g, i) => { const c = h('canvas', { width: g.w, height: g.h, title: '눌러서 꺼내기 · 두 번 누르면 빼기', style: 'width:26px;height:26px;image-rendering:pixelated;background:#2a2230;border-radius:7px;cursor:pointer' }); c.getContext('2d').drawImage(pixCv(g), 0, 0);
    c.onclick = () => { G.w = g.w; G.h = g.h; G.d = g.d.slice(); onAny(); commit(); renderPanel(); }; c.ondblclick = () => { const a = galGet(); a.splice(i, 1); galSet(a); renderPanel(); }; row.append(c); });
  return row;
}
function pixEditor(G, onAny, px = 300) {
  const cell = px / G.w, c = h('canvas', { class: 'pgrid', width: G.w * 8, height: G.h * 8, style: `width:${px}px;height:${px * G.h / G.w}px;background:#2a2230 conic-gradient(#342b3a 25%,transparent 0 50%,#342b3a 0 75%,transparent 0) 0 0/${cell * 2}px ${cell * 2}px` });
  const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
  const draw = () => { x.clearRect(0, 0, c.width, c.height); x.drawImage(pixCv(G), 0, 0, c.width, c.height); if (G.w <= 32) { x.strokeStyle = 'rgba(255,255,255,.07)'; for (let i = 1; i < G.w; i++) { x.beginPath(); x.moveTo(i * 8, 0); x.lineTo(i * 8, c.height); x.stroke(); } for (let j = 1; j < G.h; j++) { x.beginPath(); x.moveTo(0, j * 8); x.lineTo(c.width, j * 8); x.stroke(); } } };
  draw(); let down = false, er = false, lp = null;
  const at = e => { const r = c.getBoundingClientRect(); return [Math.floor((e.clientX - r.left) / r.width * G.w), Math.floor((e.clientY - r.top) / r.height * G.h)]; };
  const put = (i, j) => { if (i < 0 || j < 0 || i >= G.w || j >= G.h) return; const col = (S.pix.tool === 'erase' || er) ? '' : S.pix.c; G.d[j * G.w + i] = col; if (S.pix.mirror) G.d[j * G.w + G.w - 1 - i] = col; };
  const line = (a, b) => { const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1); for (let s = 0; s <= n; s++) put(Math.round(lerp(a[0], b[0], s / n)), Math.round(lerp(a[1], b[1], s / n))); };
  c.onpointerdown = e => { cap(c, e); const p = at(e); er = e.button === 2;
    if (S.pix.tool === 'fill') { flood(G, p[0], p[1], er ? '' : S.pix.c); draw(); onAny(); commit(); return; }
    if (S.pix.tool === 'pick') { const v = G.d[p[1] * G.w + p[0]]; if (v) { S.pix.c = v; S.pix.tool = 'pen'; renderPanel(); } return; }
    down = true; lp = p; put(...p); draw(); onAny(); };
  c.onpointermove = e => { if (!down) return; const p = at(e); line(lp, p); lp = p; draw(); onAny(); };
  c.onpointerup = () => { if (down) { down = false; commit(); thumbsLater(); } };
  c.oncontextmenu = e => e.preventDefault(); return c;
}

// ── 🧸 ① 그리기 ──
function makePanel(R, L) {
  if (L.type === 'pixel') {   // 🎨 도트 = 모션에서 바로 칸을 칠해요 (도련 12-18 복원 · 이름 = 도트)
    const G = L.px; R.append(card('🎨 도트 그리기', '오른쪽 단추 = 지우개', ...pixTools(G, bump), pixEditor(G, bump),
      h('h3', {}, '칸 수'), seg([[8, '8×8'], [16, '16×16'], [32, '32×32'], [64, '64×64']], () => G.w, v => { resample(G, v); }),
      note('칸 수를 바꿔도 그린 그림은 그대로 늘리거나 줄여요.'),
      h('button', { class: 'big soft', onclick: () => pickImage(N => { const s0 = L.s; L.img = N.img; L.type = 'image'; toPixel(L, G.w, s0); }) }, '🖼 그림을 가져와 이 칸에 도트로')));
  }
  if (L.type === 'vector') { const ST = L.vec.strokes, g = Math.max(0, ...ST.map(q => q.g || 0)), tgt = () => S.lineAll ? ST : ST.filter(q => (q.g || 0) === g), f0 = tgt()[0] || {}, each = fn => tgt().forEach(fn);   // 🎨 선 꾸미기 = 색 · 굵기 · 닫기 · 칠 (그리기는 그림판 · 도련 12-17)
    R.append(card('✍️ 선 꾸미기', '그림판 곡선에서 가져온 선', seg([[false, '마지막에 가져온 선'], [true, '모든 선']], () => !!S.lineAll, v => { S.lineAll = v; }),
      h('div', { class: 'pal' }, ...PAL.map(c => { const i = h('i', { class: f0.c === c ? 'on' : '', title: c, style: `background:${c}` }); i.onclick = () => { each(q => { q.c = c; }); commit(); dirty(); renderPanel(); }; return i; }), colr(() => f0.c || '#e2457b', v => each(q => { q.c = v; }))),
      sl('굵기', () => f0.w || 0, v => each(q => { q.w = v; }), 0, 40, .5, 'px'),
      chk('끝을 이어 닫기 (모양 만들기)', () => !!f0.z, v => each(q => { q.z = v && q.p.length > 4; if (!q.z) q.f = ''; }), true),
      f0.z ? h('div', { class: 'flex' }, chk('안쪽 칠하기', () => !!f0.f, v => each(q => { q.f = v ? S.pen.fill : ''; })), colr(() => f0.f || S.pen.fill, v => { S.pen.fill = v; each(q => { if (q.f) q.f = v; }); })) : null,
      h('span', { class: 'hint' }, `선 ${ST.length}개 · 그리기 · 고치기는 그림판 곡선에서 (🗂️ 다시 가져와요)`),
      h('h3', {}, '✍️ 그려지는 순서'), seg([[true, '한 줄씩 차례로'], [false, '한꺼번에']], () => L.vec.seq, v => { L.vec.seq = v; }),
      note('🎬 움직이기의 <b>그려짐 %</b> 키프레임이나, 나타나기 <b>그려지며</b>로 손글씨처럼 그려져요.'))); }
  if (L.type === 'text') {   // 🔤 글자 = 모션에서 바로 써요 (도련 12-18 복원)
    const T = L.txt, ta = h('textarea', {}, T.s); ta.oninput = () => { T.s = ta.value || ' '; bump(); }; ta.onchange = () => commit(); ta.onkeydown = e => e.stopPropagation();
    R.append(card('🔤 글자', '', ta, seg(Object.entries(FONTS).map(([k, [n]]) => [k, n]), () => T.font, v => { T.font = v; }),
      sl('크기', () => T.size, v => { T.size = v; }, 12, 200, 1, 'px'), h('div', { class: 'flex' }, '색', colr(() => T.c, v => { T.c = v; }), chk('굵게', () => T.b, v => { T.b = v; }))));
  }
  if (L.type === 'image') {
    R.append(card('🖼 가져온 그림', '그림판 그림 · PNG · SVG', h('div', { style: 'text-align:center' }, h('img', { src: L.img.src, style: 'max-width:100%;max-height:160px;border-radius:12px;background:#f6eef2' })),
      h('button', { class: 'big soft', onclick: () => pickImage(N => { L.img = N.img; commit(); renderAll(); }) }, '🔁 다른 그림으로 바꾸기'),
      note('붙여넣기 (Ctrl+V) · 무대에 끌어다 놓기로도 가져와요.')));
  }
  if (L.type === 'morph') { const M = L.mp, list = (window.ppShapeList ? ppShapeList() : []), opts = list.map(o => ['d:' + o.id, '💠 ' + o.name]), cp = o => ({ n: o.name, sh: JSON.parse(JSON.stringify(o.sh)), id: o.id });   // 🔀 모양 = 💠 모양에서만 (12-20)
    const pick = (i, v) => { const o = list.find(q => 'd:' + q.id === v); if (o) { M.nodes[i] = cp(o); mpWarm(L); } };
    const rows = M.nodes.map((nd, i) => h('div', { class: 'row mprow' }, h('b', { class: 'mpno', style: 'background:' + (nd.sh.c || '#ff8fc2') }, String.fromCharCode(65 + i)), sel([['', nd.n], ...opts.filter(o => o[0] !== 'd:' + nd.id)], () => '', v => { if (v) pick(i, v); }, true), h('button', { class: 'mini', title: '이 모양 빼기', onclick: () => { M.nodes.splice(i, 1); commit(); renderPanel(); dirty(); } }, '✕')));
    const nx = list.find(o => !M.nodes.some(n => n.id === o.id)), goShp = () => { const b = document.querySelector('#ppBarX [data-m="shp"]'); if (b) b.click(); };
    const fresh = () => { let n = 0; M.nodes.forEach((nd, i) => { const o = list.find(q => q.id === nd.id); if (o) { M.nodes[i] = cp(o); n++; } }); mpWarm(L); commit(); renderPanel(); dirty(); toast(n ? `🔄 모양 ${n}개를 지금 모습으로 다시 가져왔어요` : '🔄 이어진 모양이 없어요 (지웠거나 옮겼어요)'); };
    R.append(card('🔀 모핑', '💠 모양이 다른 모양으로 녹아들어요', ...rows,
      !list.length ? note('💠 <b>모양</b>에서 모양을 2개 이상 만들어요 (＋ 새 모양) · 그다음 왼쪽 <b>🗂️ 그림판 그림 가져오기</b>에서 모양 레이어 · 🔀 모핑으로 가져오거나 여기서 골라요') : null,
      h('div', { class: 'flex' }, M.nodes.length < 6 && nx ? h('button', { class: 'pill', onclick: () => { M.nodes.push(cp(nx)); mpWarm(L); commit(); renderPanel(); dirty(); } }, '＋ 모양 하나 더') : null, M.nodes.some(n => n.id) ? h('button', { class: 'pill', title: '💠 모양을 고친 뒤 눌러요', onclick: fresh }, '🔄 모양 다시 가져오기') : null, h('span', { class: 'sp' }), h('button', { class: 'pill', onclick: goShp }, '💠 모양 만들러 가기')),
      seg([['pp', '↔ 갔다 오기'], ['loop', '🔁 한 바퀴']], () => M.back, v => { M.back = v; }), seg([['inOut', '부드럽게'], ['lin', '같은 빠르기'], ['pop', '통통']], () => M.ease, v => { M.ease = v; }),
      sl('모양에 머무르기', () => M.hold, v => { M.hold = v; }, 0, .8, .05),
      note('꽃잎 수가 달라도 녹듯이 바뀌어요 · 색도 섞여요 · 길이 = 위 길이 막대'))); }
  if (L.type === 'grad') { const G = L.gr;
    R.append(card('🌈 그라데이션', '다른 층 ✂️ 클리핑으로 색 입히기', seg([['linear', '↗ 곧게'], ['radial', '◉ 동그랗게']], () => G.kind, v => { G.kind = v; }), ribbon(G, '🎨 색 리본 (눌러서 방울 넣기 · 끌어 옮기기)'),
      G.kind === 'linear' ? sl('방향', () => G.ang, v => { G.ang = v; }, 0, 360, 1, '°') : null, sl('흐르기 (루프마다)', () => G.n, v => { G.n = Math.round(v); }, -6, 6, 1, '번'),
      sl('너비', () => G.w, v => { G.w = v; }, 10, 700, 1, 'px'), sl('높이', () => G.h, v => { G.h = v; }, 10, 700, 1, 'px'), sl('둥근 모서리', () => G.r, v => { G.r = v; }, 0, 350, 1, 'px'),
      note('그라데이션 위 층에서 ✂️ 를 켜면 그 층만 이 그라데이션 모양 안에 보여요. 반대로 이 층에 ✂️ 를 켜면 아래 그림에 색이 입혀져요.'))); }
  if (L.type === 'fx') fxMake(R, L);
  if (L.type !== 'fx') { const sc = L.scat;
    R.append(card('✨ 복제 · 산란', '같은 그림을 여러 자리에', sl('개수', () => sc.n, v => { sc.n = Math.round(v); }, 1, 60, 1, '개'),
      sl('퍼진 너비', () => sc.w, v => { sc.w = v; }, 0, 600, 1, 'px'), sl('퍼진 높이', () => sc.h, v => { sc.h = v; }, 0, 600, 1, 'px'), sl('크기 작게', () => sc.s0, v => { sc.s0 = v; }, 5, 200, 1, '%'), sl('크기 크게', () => sc.s1, v => { sc.s1 = v; }, 5, 200, 1, '%'), sl('기울기', () => sc.rot, v => { sc.rot = v; }, 0, 180, 1, '°'),
      h('div', { class: 'flex' }, chk('움직임 제각각', () => sc.desync, v => { sc.desync = v; }), h('span', { class: 'sp' }), h('button', { class: 'pill', onclick: () => { sc.seed = Math.floor(Math.random() * 9999); commit(); bump(); } }, '🎲 자리 다시')),
      note('개수가 2개 이상이면 여기저기 뿌려져요 (벚꽃 · 하트 · 별 가득)'))); }
}
function fxMake(R, L) {
  const F = L.fx; S.fi = Math.min(S.fi, F.frames.length - 1); const G = F.frames[S.fi];
  const dk = [S.ftool === 'brush' || S.ftool === 'erase' ? sl('붓 크기', () => S.fsz, v => { S.fsz = v; }, 0, 6, 1, '칸') : null,   // 🖐 무대에 직접 = 설명 글 뺐어요 (도련 12-18) · 쓸 것이 있을 때만 보여요
    F.paint.length || F.fly ? h('div', { class: 'flex' }, h('span', { class: 'sp' }),
      F.paint.length ? h('button', { class: 'pill', onclick: () => { F.paint = []; if (F.emit === 'paint') F.emit = 'point'; commit(); bump(); renderPanel(); } }, '🗑 칠한 곳 지우기') : null,
      F.fly ? h('button', { class: 'pill', onclick: () => { F.fly = null; commit(); bump(); renderPanel(); } }, '🗑 길 지우기') : null) : null,
    F.fly ? sl('길 폭 (흩어짐)', () => F.flyW, v => { F.flyW = v; }, 0, 160, 1, 'px') : null].filter(Boolean);
  if (dk.length) R.append(card('🖐 무대에 직접', '무대 위 도구 막대', ...dk));
  const shp = card('✨ 알갱이 모양', '직접 그려요',
    seg([['spr', '🎨 내 그림'], ['layer', '🧸 다른 층']], () => F.shape === 'layer' ? 'layer' : 'spr', v => { F.shape = v; }));
  if (F.shape !== 'layer') {
    const strip = h('div', { class: 'pal', style: 'gap:5px' }, h('span', { class: 'hint' }, '🍡 장 :'));
    F.frames.forEach((g, i) => { const c = h('canvas', { width: g.w, height: g.h, title: `${i + 1}장`, style: `width:30px;height:30px;image-rendering:pixelated;background:#2a2230;border-radius:8px;cursor:pointer;border:2px solid ${i === S.fi ? 'var(--deep)' : 'transparent'}` }); c.getContext('2d').drawImage(pixCv(g), 0, 0); c.onclick = () => { S.fi = i; renderPanel(); }; strip.append(c); });
    strip.append(h('button', { class: 'pill', title: '이 장을 복사해 한 장 더 (사는 동안 차례로 바뀌어요)', onclick: () => { F.frames.splice(S.fi + 1, 0, JSON.parse(JSON.stringify(G))); S.fi++; commit(); bump(); renderPanel(); } }, '＋ 장'),
      F.frames.length > 1 ? h('button', { class: 'pill', title: '이 장 빼기', onclick: () => { F.frames.splice(S.fi, 1); S.fi = Math.max(0, S.fi - 1); commit(); bump(); renderPanel(); } }, '－') : '');
    shp.append(strip, ...pixTools(G, bump), pixEditor(G, bump, 220),
      h('div', { class: 'flex' }, seg([[8, '8×8'], [16, '16×16']], () => G.w, v => { resample(G, v); }), h('span', { class: 'sp' })),
      F.frames.length > 1 ? sl('장 넘기기 (사는 동안)', () => F.fcyc, v => { F.fcyc = Math.round(v); }, 1, 12, 1, '번') : '',
      chk('🎨 사는 동안 색 입히기 (끄면 그린 색 그대로)', () => F.tint, v => { F.tint = v; }));
  }
  if (F.shape === 'layer') { const others = S.P.layers.filter(l => l.type !== 'fx'); shp.append(others.length ? sel([['', '— 고르기 —'], ...others.map(l => [l.id, TYPE_IC[l.type] + ' ' + l.name])], () => F.src, v => { F.src = v; }) : note('먼저 그림 층을 만들어요 (곰돌이를 그려 비눗방울처럼 날리기)'), note('고른 층의 그림이 알갱이가 돼요. 그 층은 👁 로 숨겨도 돼요.')); }
  R.append(shp);
  R.append(card('📍 나오는 곳', '무대의 노란 점을 끌어요',
    seg([['point', '· 점'], ['line', '― 선'], ['circle', '◯ 원 안'], ['ring', '◎ 고리'], ['box', '▭ 네모'], ['heart', '♡ 하트'], ['paint', '🖌 칠한 곳']], () => F.emit, v => { F.emit = v; if (v === 'paint' && !F.paint.length) { S.ftool = 'brush'; toast('🖌 무대에 나오는 곳을 칠해요'); } }),
    !['point', 'paint'].includes(F.emit) ? sl('나오는 곳 크기', () => F.esz, v => { F.esz = v; }, 2, 300, 1, 'px') : null,
    chk('바깥으로 퍼지기 (방향 대신 가운데에서 밖으로)', () => F.out, v => { F.out = v; }),
    sl('눕히기', () => F.flat, v => { F.flat = v; }, .1, 1, .05), note('눕히기 = 위아래를 납작하게 (바닥에 깔린 마법진 · 고리)')));
}
// ── 🎨 ② 입히기 ──
function curveEd(arr, label, lab = ['태어날 때', '사라질 때']) {
  const c = h('canvas', { class: 'curve', width: 320, height: 64 }), x = c.getContext('2d');
  const draw = () => { x.clearRect(0, 0, 320, 64); const n = arr.length, bw = 320 / n; arr.forEach((v, i) => { x.fillStyle = `hsl(${330 - i * 4},90%,${60 + v * 15}%)`; x.fillRect(i * bw + 1, 64 - v * 60 - 2, bw - 2, v * 60 + 2); }); x.fillStyle = 'rgba(255,255,255,.4)'; x.font = '10px sans-serif'; x.fillText(lab[0], 4, 10); x.textAlign = 'right'; x.fillText(lab[1], 316, 10); x.textAlign = 'left'; };
  draw(); let down = false;
  const put = e => { const r = c.getBoundingClientRect(), i = clamp(Math.floor((e.clientX - r.left) / r.width * arr.length), 0, arr.length - 1); arr[i] = +clamp(1 - (e.clientY - r.top) / r.height, 0, 1).toFixed(3); draw(); dirty(); };
  c.onpointerdown = e => { down = true; cap(c, e); put(e); }; c.onpointermove = e => { if (down) put(e); }; c.onpointerup = () => { down = false; commit(); };
  return h('div', {}, h('h3', {}, label + ' (위아래로 칠해요)'), c);
}
function ribbon(F, lab = '🎨 물감 리본 (사는 동안 색 · 눌러서 방울 넣기)') {
  const rb = h('div', { class: 'ribbon' }), paint = () => { const s = F.cols.slice().sort((a, b) => a.p - b.p); rb.style.background = `linear-gradient(90deg,${s.map(o => o.c + ' ' + o.p * 100 + '%').join(',')})`; };
  const build = () => { rb.innerHTML = ''; paint(); F.cols.forEach((o, i) => { const d = h('div', { class: 'drop' + (S.rib === i ? ' on' : ''), style: `left:${o.p * 100}%;background:${o.c}`, title: '끌면 옮기기 · 두 번 누르면 빼기' });
    d.onpointerdown = e => { e.stopPropagation(); S.rib = i; cap(d, e); const r = rb.getBoundingClientRect(); build2(); d.onpointermove = ev => { o.p = +clamp((ev.clientX - r.left) / r.width, 0, 1).toFixed(3); d.style.left = o.p * 100 + '%'; paint(); dirty(); }; d.onpointerup = () => { d.onpointermove = null; commit(); }; };
    d.ondblclick = e => { e.stopPropagation(); if (F.cols.length > 1) { F.cols.splice(i, 1); S.rib = 0; commit(); renderPanel(); } }; rb.append(d); }); };
  let ci = null; const build2 = () => { [...rb.children].forEach((d, j) => d.classList.toggle('on', j === S.rib)); if (ci && F.cols[S.rib]) ci.value = F.cols[S.rib].c; };   // 고른 방울이 바뀌면 색 칸도
  rb.onpointerdown = e => { if (e.target !== rb) return; const r = rb.getBoundingClientRect(), p = +clamp((e.clientX - r.left) / r.width, 0, 1).toFixed(3); F.cols.push({ p, c: rampAt(F.cols, p) }); S.rib = F.cols.length - 1; commit(); renderPanel(); };
  S.rib = clamp(S.rib, 0, F.cols.length - 1); build(); ci = colr(() => F.cols[S.rib].c, v => { F.cols[S.rib].c = v; paint(); build(); });
  return h('div', {}, h('h3', {}, lab), rb, h('div', { class: 'flex' }, '고른 방울 색', ci));
}
function lookPanel(R, L) {
  const lk = L.look;
  if (L.type === 'fx') { const F = L.fx; R.append(card('✨ 알갱이 색 · 크기', '사는 동안', ribbon(F), sl('크기', () => F.sz, v => { F.sz = v; }, .2, 6, .1, '배'), curveEd(F.cs, '📈 크기'), curveEd(F.ca, '📈 진하기'), sl('반짝임', () => F.tw, v => { F.tw = v; }, 0, 100, 1, '%'),
    h('h3', {}, '✴️ 지나온 꼬리'), sl('꼬리 길이', () => F.trail, v => { F.trail = v; }, 0, 1.5, .05, '초'), F.trail > 0 ? seg([['dot', '··· 점선'], ['line', '― 선']], () => F.trailK, v => { F.trailK = v; }) : null)); }
  R.append(card('🫧 겉모습', '',
    sl('진하기', () => keyVal(L, 'o', S.t), v => setProp(L, 'o', v), 0, 100, 1, '%', [L, 'o']),
    h('div', { class: 'flex' }, '아래 층과 섞기', sel([['source-over', '보통'], ['screen', '밝게'], ['multiply', '곱하기'], ['overlay', '겹치기'], ['lighter', '빛 더하기'], ['soft-light', '은은하게'], ['difference', '반전']], () => lk.blend, v => { lk.blend = v; })),
    h('h3', {}, '테두리 · 그림자 · 빛남'),
    h('div', { class: 'flex' }, chk('🖊 테두리', () => lk.outline.on, v => { lk.outline.on = v; }, true), colr(() => lk.outline.c, v => { lk.outline.c = v; })),
    lk.outline.on ? sl('테두리 굵기', () => lk.outline.w, v => { lk.outline.w = v; }, 1, 30, 1, 'px') : null,
    h('div', { class: 'flex' }, chk('🌑 그림자', () => lk.shadow.on, v => { lk.shadow.on = v; }, true), colr(() => lk.shadow.c, v => { lk.shadow.c = v; })),
    ...(lk.shadow.on ? [sl('↔', () => lk.shadow.x, v => { lk.shadow.x = v; }, -40, 40, 1, 'px'), sl('↕', () => lk.shadow.y, v => { lk.shadow.y = v; }, -40, 40, 1, 'px'), sl('흐림', () => lk.shadow.b, v => { lk.shadow.b = v; }, 0, 40, 1, 'px'), sl('진하기', () => lk.shadow.a, v => { lk.shadow.a = v; }, 0, 100, 1, '%')] : []),
    h('div', { class: 'flex' }, chk('🌟 빛남', () => lk.glow.on, v => { lk.glow.on = v; }, true), colr(() => lk.glow.c, v => { lk.glow.c = v; })),
    ...(lk.glow.on ? [sl('번짐', () => lk.glow.b, v => { lk.glow.b = v; }, 1, 60, 1, 'px'), sl('진하기', () => lk.glow.a, v => { lk.glow.a = v; }, 0, 100, 1, '%'), chk('✨ 빛 더하기 (그림까지 환하게 = 네온)', () => lk.glow.add, v => { lk.glow.add = v; })] : [])));
  R.append(card('🎛 필터', '◆ 키프레임으로 시간 따라 바꿔요', ...Object.entries(FKP).map(([p, [n, , a, b]]) => sl(n, () => keyVal(L, p, S.t), v => setProp(L, p, v), a, b, 1, '', [L, p])), note('🌟 빛남 세기는 위의 🌟 빛남을 켰을 때 그 세기예요.')));
  const mine = lk.fx.filter(e => e.k === 'my');
  R.append(card('🎨 내 표면 만들기', '재료로 직접 · 위에서부터 차례로',
    note('완성된 효과 대신 <b>재료</b>로 만들어요 : ① 무늬 한 조각을 그리면 반복 · 뿌리기 → ② 색 리본 → ③ 방향 · 흐르기 · 한 바퀴 진하기 → 🔦 빛 → ④ 섞기. 여러 개를 겹치면 홀로 · 반짝이 · 젤리 광택도 내가 만들어요.'),
    h('div', { class: 'flex' }, h('button', { class: 'pill', onclick: () => { lk.fx.push(newSurf()); commit(); renderPanel(); dirty(); } }, '＋ 새 표면')),
    ...mine.map(e => myItem(L, e, mine.indexOf(e) + 1)), surfBag(L)));
  const warps = lk.fx.filter(e => e.k === 'warp');
  R.append(card('🌊 내 휘기 만들기', '그림을 직접 휘게',
    note('휘는 <b>〰 모양 줄</b>을 눌러 다듬어요 (줄 왼쪽 → 오른쪽 = 그림 위 → 아래 · 가운데에서 멀수록 그 줄이 더 많이 밀려요 · 위 · 아래 = 서로 반대쪽). 물결을 그리면 일렁일렁, 뾰족뾰족 그리고 <b>뚝뚝</b>을 올리면 손그림처럼 꼬물꼬물.'),
    h('div', { class: 'flex' }, h('button', { class: 'pill', onclick: () => { lk.fx.push(newWarp()); commit(); renderPanel(); dirty(); } }, '＋ 새 휘기')),
    ...warps.map(e => warpItem(L, e, warps.indexOf(e) + 1))));
}

// ── 🎬 ③ 움직이기 ──
function movePanel(R, L) {
  const D = S.P.dur;
  R.append(card('⏱ 나오는 때', '아래 막대를 끌어도 돼요',
    sl('나와요', () => L.t0, v => { L.t0 = Math.min(snapT(v), L.t1 - fr()); renderTimeline(); }, 0, D, fr(), '초'),
    sl('들어가요', () => L.t1, v => { L.t1 = Math.max(snapT(v), L.t0 + fr()); renderTimeline(); }, 0, D, fr(), '초')));
  myCard(R, L);
  if (L.type === 'fx') { const F = L.fx, f = (lb, k, a, b, st = 1, suf = '') => sl(lb, () => F[k], v => { F[k] = v; }, a, b, st, suf);
    R.append(card('💨 알갱이 움직임', '무대 손잡이로도',
      f('나오는 양', 'rate', 0, 80, 1, '/초'), f('한 번에 펑', 'burst', 0, 200, 1, '개'), f('사는 시간', 'life', .1, 6, .05, '초'),
      f('빠르기', 'spd', 0, 500, 1), f('방향', 'dir', -180, 180, 1, '°'), f('퍼짐', 'spread', 0, 360, 1, '°'),
      f('중력 ↔', 'gx', -400, 400, 1), f('중력 ↕', 'gy', -400, 400, 1), f('느려짐', 'drag', 0, 6, .05),
      f('🌀 소용돌이', 'swirl', -540, 540, 1, '°/초'), f('살랑 세기', 'wob', 0, 80, 1, 'px'), f('살랑 빠르기', 'wobf', .1, 8, .1, '번/초'),
      f('빙글빙글', 'spin', -900, 900, 1, '°/초'), chk('가는 쪽으로 머리 돌리기', () => F.align, v => { F.align = v; }),
      f('🍎 끌림', 'att', 0, 6, .05), f('제각각', 'rand', 0, 100, 1, '%'), curveEd(F.cd, '🏃 얼마나 갔나 (길 · 거리)'),
      h('div', { class: 'flex' }, seg([[true, '🧷 남기기'], [false, '🎒 따라가기']], () => F.world, v => { F.world = v; }), h('span', { class: 'sp' }), h('button', { class: 'pill', onclick: () => { F.seed = Math.floor(Math.random() * 9999); commit(); bump(); } }, '🎲 다시 섞기')),
      note('🧷 남기기 = 나오는 곳이 움직이면 알갱이가 자리에 남아 꼬리가 돼요 · 🎒 따라가기 = 나오는 곳과 같이 움직여요<br>🍎 끌림을 올리면 사과 손잡이가 나와요 (그쪽으로 빨려 가요).'))); }
  const kr = Object.keys(KP).filter(p => p !== 'draw' || L.type === 'vector');
  const kt = keyTimes(L), here = kt.find(t => Math.abs(t - S.t) < fr() / 2), prev = [...kt].reverse().find(t => t < S.t - fr() / 2), next = kt.find(t => t > S.t + fr() / 2);
  const rng = { x: [-100, 612], y: [-100, 612], s: [0, 400], r: [-720, 720], o: [0, 100], draw: [0, 100] };
  const anyKey = kr.map(p => keyAt(L, p, S.t)).filter(Boolean);
  R.append(card('🔑 키프레임', '◆ = 지금 때 키프레임',
    h('div', { class: 'flex' }, h('button', { class: 'pill', disabled: prev == null, onclick: () => { S.t = prev; S.play = false; updCtl(); renderPanel(); } }, '◀◆'), h('span', { class: 'tnum' }, S.t.toFixed(2) + '초'), h('button', { class: 'pill', disabled: next == null, onclick: () => { S.t = next; S.play = false; updCtl(); renderPanel(); } }, '◆▶'),
      h('button', { class: 'pill', title: '지금 모습 그대로 모든 칸에 키프레임', onclick: () => { kr.forEach(p => setKey(L, p, S.t, keyVal(L, p, S.t))); commit(); renderPanel(); renderTimeline(); } }, '◆ 전부')),
    ...kr.map(p => sl(KP[p], () => keyVal(L, p, S.t), v => setProp(L, p, v), rng[p][0], rng[p][1], 1, '', [L, p])),
    anyKey.length ? easeEd(anyKey) : null,
    note('멈춘 채로 시간을 옮기고 ◆ 를 누르거나, 키프레임이 있는 칸을 바꾸면 그때 키프레임이 저절로 생겨요. 무대에서 끌어도 돼요.')));
  R.append(ioCard(L));
}


// ── 🎬 내 움직임 만들기 : ① 🖐 녹화 → ② 〰 줄로 다듬기 → 🎒 보관함 (도련 12-13 '눌러서 고르는 게 아니라 내가 만들었다는 성취감') ──
const REC = [['move', '🖐 옮기기', ['dx', 'dy']], ['rot', '↻ 돌리기', ['rot']], ['sc', '🔍 크기', ['sc']], ['sq', '🍮 말랑', ['sq']], ['fp', '🃏 뒤집기', ['fp']]];
const bagGet = () => { try { return JSON.parse(localStorage.getItem('malang_fxlab_moves') || '[]'); } catch (e) { return []; } };
const bagSet = a => { try { localStorage.setItem('malang_fxlab_moves', JSON.stringify(a.slice(0, 40))); } catch (e) { toast('보관함이 꽉 찼어요'); } };
function myMini(m, w = 140, hh = 52) { const c = h('canvas', { width: w, height: hh, style: 'width:70px;height:26px' }), x = c.getContext('2d'); MYL.forEach(([k, , lo, hi, z, col]) => { if (!m[k] || m[k].every(v => v === z)) return; x.strokeStyle = col; x.lineWidth = 3; x.beginPath(); m[k].forEach((v, i) => { const X = i / (MYN - 1) * w, Y = hh - (v - lo) / (hi - lo) * hh; i ? x.lineTo(X, Y) : x.moveTo(X, Y); }); x.stroke(); }); return c; }
function myCard(R, L) {
  const my = L.my || newMy(), LC = {};
  const draw = () => MYL.forEach(([k, , lo, hi, z, col]) => { const c = LC[k]; if (!c) return; const a = (L.my || my)[k], [vl, vh] = MYV(a, lo, hi, z), x = c.getContext('2d'), w = c.width, hh = c.height, Y = v => hh - (v - vl) / (vh - vl) * hh;   // 줄에 맞춰 크게 (작은 움직임도 보여요)
    x.clearRect(0, 0, w, hh); x.strokeStyle = 'rgba(255,255,255,.12)'; x.beginPath(); x.moveTo(0, Y(z)); x.lineTo(w, Y(z)); x.stroke();
    x.fillStyle = col + '33'; x.strokeStyle = col; x.lineWidth = 3; x.beginPath(); x.moveTo(0, Y(z)); a.forEach((v, i) => x.lineTo((i + .5) / MYN * w, Y(v))); x.lineTo(w, Y(a[0])); x.lineTo(w, Y(z)); x.closePath(); x.fill();
    x.beginPath(); a.forEach((v, i) => i ? x.lineTo((i + .5) / MYN * w, Y(v)) : x.moveTo((i + .5) / MYN * w, Y(v))); x.stroke(); x.fillStyle = '#ff5a7a'; x.fillRect(S.t / S.P.dur * w - 1.5, 0, 3, hh); });
  const lanes = h('div', {}); MYL.forEach(([k, n, lo, hi, z]) => { const c = h('canvas', { class: 'mylane', width: 560, height: 80, title: '눌러서 크게 다듬어요' }); LC[k] = c;
    c.onclick = () => myEdit(L, k, () => { draw(); });   // 〰 작은 줄 = 미리보기 · 누르면 큰 창 (도련 12-18 '사람이 세밀하게 컨트롤하기 쉽게')
    lanes.append(h('div', { class: 'myrow' }, h('b', {}, n), c, h('button', { title: '이 줄 비우기', onclick: () => { if (L.my) { L.my[k].fill(z); if (myEmpty(L.my)) L.my = null; commit(); bump(); draw(); } } }, ic('eraser')))); });
  LIVE.push(draw);
  const bag = h('div', { class: 'pal', style: 'gap:6px' }), B = bagGet(), nm = h('input', { type: 'text', placeholder: '이름 (예: 신나는 춤)', maxlength: 12, style: 'flex:1;min-width:0' }); nm.onkeydown = e => e.stopPropagation();
  if (!B.length) bag.append(h('div', { class: 'note' }, '아직 비어 있어요 🫧 녹화하거나 줄을 그려서 첫 움직임을 만들어 봐요'));
  B.forEach((it, i) => bag.append(h('div', { class: 'mine', title: '눌러서 이 층에 꺼내기 · 두 번 누르면 빼기', onclick: () => { L.my = JSON.parse(JSON.stringify(it.m)); commit(); bump(); renderPanel(); toast(`🎒 '${it.n}' 꺼냈어요`); }, ondblclick: () => { const a = bagGet(); a.splice(i, 1); bagSet(a); renderPanel(); } }, myMini(it.m), h('span', {}, it.n))));
  R.append(card('🎬 내 움직임 만들기', '한 바퀴 · 끊김 없이 반복',
    note('<b>① 만들기</b> : 🖐 녹화 = ⏺ 를 켜고 재생 중에 무대를 잡고 움직여요 (잡고 있는 동안만) · ✏️ 길 그리기 = 무대에 길을 그리면 한 바퀴 동안 그 길을 따라가요. 둘 다 아래 줄에 적혀서 고칠 수 있어요.'),
    h('div', { class: 'flex' }, h('button', { class: 'pill tog' + (S.recArm ? ' on' : ''), onclick: () => { S.recArm = !S.recArm; if (S.recArm) { S.pathArm = false; S.play = true; updCtl(); } renderPanel(); dirty(); } }, S.recArm ? '⏹ 녹화 끄기' : '⏺ 녹화 켜기'),
      h('button', { class: 'pill tog' + (S.pathArm ? ' on' : ''), onclick: () => { S.pathArm = !S.pathArm; if (S.pathArm) S.recArm = false; renderPanel(); dirty(); } }, S.pathArm ? '✏️ 그리는 중…' : '✏️ 길 그리기')),
    S.recArm ? h('div', {}, h('div', { class: 'hint' }, '녹화할 것'), seg(REC.map(([k, n]) => [k, n]), () => S.recK, v => { S.recK = v; })) : '',
    S.pathArm ? h('div', {}, chk('🧭 길 방향으로 돌기', () => S.popt.turn, v => { S.popt.turn = v; }), chk('↩ 갔다가 돌아오기', () => S.popt.back, v => { S.popt.back = v; })) : '',
    h('h3', {}, '② 〰 줄로 다듬기 (가로 = 한 바퀴 · 줄을 누르면 크게 다듬어요)'), lanes,
    h('div', { class: 'flex' }, h('button', { class: 'pill', disabled: !L.my, onclick: () => { const m = L.my; MYL.forEach(([k]) => { const a = m[k]; for (let s = 0; s < 2; s++) { const b = a.slice(); for (let i = 0; i < MYN; i++) a[i] = +((b[(i + MYN - 1) % MYN] + b[i] * 2 + b[(i + 1) % MYN]) / 4).toFixed(1); } }); commit(); bump(); draw(); toast('🧽 매끈해졌어요'); } }, '🧽 매끈하게'),
      h('button', { class: 'pill', disabled: !L.my, onclick: () => { L.my = null; commit(); bump(); renderPanel(); } }, '🗑 다 비우기')),
    h('h3', {}, '🎒 내 움직임 보관함 (내가 만든 것만)'),
    h('div', { class: 'flex' }, nm, h('button', { class: 'pill', onclick: () => { if (myEmpty(L.my)) return toast('먼저 움직임을 만들어요'); const n = nm.value.trim() || `내 움직임 ${bagGet().length + 1}`; bagSet([{ n, m: JSON.parse(JSON.stringify(L.my)) }, ...bagGet()]); toast(`🎉 '${n}' — 내가 만든 움직임이에요!`); renderPanel(); } }, '🎒 보관함에 넣기')), bag));
  draw();
}

// ── 〰 줄 크게 다듬기 (도련 12-18 '사람이 세밀하게 컨트롤하기 쉽게' → '모양 고르기 빼고 · 손으로 긋기 · 부드럽게 · 점 추가 · 점 빼기 · 점 개수 · 위아래만 / 자유롭게') : 작은 줄 누르기 → 큰 창 → ✅ 넣기 = 같은 줄 값 (MYN 칸 · 소수 한 자리) ──
const MYV = (A, lo, hi, z, mh = 0) => { const m = Math.min((hi - lo) / 2, Math.max(mh, Math.max((hi - lo) / 40, ...A.map(v => Math.abs(v - z))) * 1.35)); let a = z - m, b = z + m; if (b > hi) { a -= b - hi; b = hi; } if (a < lo) { b += lo - a; a = lo; } return [Math.max(lo, a), Math.min(hi, b)]; };   // 끝에 붙은 줄도 넓이는 그대로   // 줄에 맞춰 크게 보기 (작은 움직임도 보이게 · 작은 줄 · 큰 창 같이)
let MYE = { n: 8, xy: false };   // 점 개수 · 점 움직이기 (자유롭게) = 다음에 열어도 그대로
function myEdit(L, k, after) {   // 〰 움직임 줄 (L.my) = 커브 창
  const [, nm, lo, hi, z, col] = MYL.find(r => r[0] === k), old = L.my ? L.my[k].slice() : null;
  curveEdit({ nm, lo, hi, z, col, dec: 1, vals: (L.my ? L.my[k] : new Array(MYN).fill(z)).slice(), set: v => { if (!L.my) L.my = newMy(); L.my[k] = v; }, undo: () => { if (old) L.my[k] = old; else if (L.my) { L.my[k].fill(z); if (myEmpty(L.my)) L.my = null; } }, after });
}
function curveEdit(o) {   // 〰 커브 창 (음수 · 0 · 양수 줄 = 점 끌기 · 손으로 긋기 · 부드럽게 · 점 추가 · 빼기 · 점 개수 · 위아래만 / 자유롭게 · 도련 12-18) : o = { nm, lo, hi, z, col, dec, vals, set, undo, after, lab, sub }
  const { nm, lo, hi, z, col, after } = o, MYN = o.vals.length, lab = o.lab || ['처음', '¼', '½', '¾', '끝'];
  let vals = o.vals.slice(), pts = [], hand = false, sel = -1, drag = false, last = null, vlo = lo, vhi = hi;
  const fit = () => { [vlo, vhi] = MYV(vals, lo, hi, z, o.mh || 0); };   // mh = 늘 이만큼은 보여요
  const live = () => { o.set(vals.map(v => +(+v).toFixed(o.dec))); dirty(); if (after) after(); };
  const toPts = () => { const n = MYE.n; pts = Array.from({ length: n }, (_, i) => { const u = i / n, j = Math.round(u * MYN) % MYN; return { u, v: vals[j] }; }); sel = -1; };   // 지금 줄에서 점을 고르게 (줄은 그대로)
  const fromPts = () => { const P = pts.slice().sort((a, b) => a.u - b.u), K = P.length, at = j => { const q = P[((j % K) + K) % K]; return { u: q.u + Math.floor(j / K), v: q.v }; };   // 점을 지나는 부드러운 줄 (한 바퀴 이어져요 · 점 사이가 달라도)
    const tan = j => { const a = at(j - 1), b = at(j + 1); return (b.v - a.v) / ((b.u - a.u) || 1e-6); };
    vals = Array.from({ length: MYN }, (_, i) => { const u = i / MYN; let j = 0; while (j < K && at(j + 1).u <= u) j++; if (at(j).u > u) j--; const a = at(j), b = at(j + 1), w = (b.u - a.u) || 1e-6, t = (u - a.u) / w, t2 = t * t, t3 = t2 * t;
      return clamp((2 * t3 - 3 * t2 + 1) * a.v + (t3 - 2 * t2 + t) * w * tan(j) + (-2 * t3 + 3 * t2) * b.v + (t3 - t2) * w * tan(j + 1), lo, hi); }); live(); };
  const W = h('div', { class: 'myed-w' }), box = h('div', { class: 'myed', role: 'dialog' }), big = h('canvas', { class: 'myed-cv', width: 1200, height: 460 }), out = h('code', {});
  const PADY = 30, LX = 90, X = u => LX + u * (big.width - LX - 16), Y = v => PADY + (1 - (v - vlo) / (vhi - vlo)) * (big.height - PADY * 2);
  big._map = (u, v) => [X(u) / big.width, Y(v) / big.height];   // 🎓 예시 구경하기 = 줄 자리 → 캔버스 비율
  function paint() { const g = big.getContext('2d'), Wd = big.width, Hd = big.height; g.clearRect(0, 0, Wd, Hd); g.font = '22px Jua, sans-serif'; g.textBaseline = 'middle';
    for (let i = 0; i <= 4; i++) { const v = vlo + (vhi - vlo) * i / 4; g.strokeStyle = Math.abs(v - z) < 1e-9 ? 'rgba(255,255,255,.35)' : 'rgba(255,255,255,.1)'; g.beginPath(); g.moveTo(LX, Y(v)); g.lineTo(Wd - 16, Y(v)); g.stroke(); g.fillStyle = 'rgba(255,255,255,.65)'; g.textAlign = 'right'; g.fillText(String(+v.toFixed(o.dec > 1 ? 2 : 1)), LX - 10, Y(v)); }
    g.textAlign = 'center'; lab.forEach((t, i) => { g.strokeStyle = 'rgba(255,255,255,.08)'; g.beginPath(); g.moveTo(X(i / 4), PADY); g.lineTo(X(i / 4), Hd - PADY); g.stroke(); g.fillStyle = 'rgba(255,255,255,.45)'; g.fillText(t, X(i / 4), Hd - 11); });
    g.save(); g.beginPath(); g.rect(LX, PADY - 14, Wd, Hd - PADY * 2 + 28); g.clip();
    g.strokeStyle = col; g.lineWidth = 5; g.lineJoin = 'round'; g.beginPath(); vals.forEach((v, i) => i ? g.lineTo(X((i + .5) / MYN), Y(v)) : g.moveTo(X((i + .5) / MYN), Y(v))); g.stroke();
    if (!hand) pts.forEach((p, i) => { g.fillStyle = i === sel ? '#ff6f9c' : '#fff'; g.strokeStyle = '#ff6f9c'; g.lineWidth = 3; g.beginPath(); g.arc(X(p.u + .5 / MYN), Y(p.v), i === sel ? 13 : 10, 0, TAU); g.fill(); g.stroke(); });
    g.restore(); const t = S.P.dur ? S.t / S.P.dur : 0; g.strokeStyle = '#ff5a7a'; g.lineWidth = 2; g.beginPath(); g.moveTo(X(t), PADY); g.lineTo(X(t), Hd - PADY); g.stroke(); }
  const cnt = h('input', { type: 'number', class: 'nb', min: 3, max: 24, step: 1, value: MYE.n, 'data-p': 'n' });
  function sync() { box.querySelectorAll('[data-t="hand"]').forEach(b => b.classList.toggle('on', hand)); box.querySelectorAll('[data-xy]').forEach(b => b.classList.toggle('on', (b.dataset.xy === '1') === MYE.xy));
    if (document.activeElement !== cnt) cnt.value = MYE.n; out.textContent = vals.map(v => +(+v).toFixed(o.dec)).join(', '); paint(); }
  const evp = e => { const r = big.getBoundingClientRect(); return { u: ((e.clientX - r.left) / r.width * big.width - LX) / (big.width - LX - 16), v: clamp(vlo + (1 - ((e.clientY - r.top) / r.height * big.height - PADY) / (big.height - PADY * 2)) * (vhi - vlo), lo, hi) }; };
  const near = p => { let b = -1, bd = 1e9; pts.forEach((q, i) => { const dx = (X(q.u + .5 / MYN) - X(p.u)) / big.width * big.getBoundingClientRect().width, dy = (Y(q.v) - Y(p.v)) / big.height * big.getBoundingClientRect().height, dd = MYE.xy ? Math.hypot(dx, dy) : Math.abs(dx); if (dd < bd) { bd = dd; b = i; } }); return bd < (MYE.xy ? 26 : 9999) ? b : -1; };
  const move = p => { const q = pts[sel]; q.v = p.v; if (MYE.xy) { const S2 = pts.map((o, i) => [o.u, i]).sort((a, b) => a[0] - b[0]), at = S2.findIndex(o => o[1] === sel), K = S2.length, pu = at > 0 ? S2[at - 1][0] : S2[K - 1][0] - 1, nu = at < K - 1 ? S2[at + 1][0] : S2[0][0] + 1;
    q.u = clamp(p.u - .5 / MYN, Math.max(-.5, pu + .01), Math.min(1.5, nu - .01)); q.u = ((q.u % 1) + 1) % 1; } fromPts(); };
  function stroke(p) { const i = clamp(Math.floor(p.u * MYN), 0, MYN - 1), v = p.v; if (last) { const a = Math.min(last[0], i), b = Math.max(last[0], i); for (let j = a; j <= b; j++) vals[j] = a === b ? v : last[1] + (v - last[1]) * (j - last[0]) / (i - last[0]); } else vals[i] = v; last = [i, v]; live(); }
  big.onpointerdown = e => { cap(big, e); const p = evp(e); if (hand) { drag = true; last = null; stroke(p); } else { sel = near(p); drag = sel >= 0; if (drag) move(p); } sync(); };
  big.onpointermove = e => { if (!drag || !e.buttons) return; const p = evp(e); if (hand) stroke(p); else move(p); sync(); };
  big.onpointerup = () => { if (drag && hand) toPts(); drag = false; last = null; fit(); sync(); };
  cnt.oninput = () => { const n = clamp(Math.round(+cnt.value || 0), 3, 24); if (n !== MYE.n && +cnt.value >= 3) { MYE.n = n; toPts(); sync(); } }; cnt.onkeydown = e => e.stopPropagation();
  const tool = (t, lb, fn) => h('button', { class: 'pill', 'data-t': t, onclick: () => { fn(); sync(); } }, lb);
  const close = ok => { W.remove(); const li = LIVE.indexOf(paint); if (li >= 0) LIVE.splice(li, 1); if (ok) { live(); commit(); thumbsLater(); toast('〰 줄에 넣었어요'); } else { o.undo(); dirty(); if (after) after(); } };
  box.append(h('div', { class: 'myed-hd' }, h('b', {}, `〰 ${nm}`), h('small', {}, o.sub || `한 바퀴 동안 · ${lo} ~ ${hi}`), h('button', { class: 'myed-x', onclick: () => close(false) }, '✕')), big,
    h('div', { class: 'flex myed-tools' }, tool('hand', '✏️ 손으로 긋기', () => { hand = !hand; if (!hand) toPts(); }),
      tool('soft', '🪄 부드럽게', () => { const v = vals; vals = v.map((_, i) => (v[(i - 2 + MYN) % MYN] + 2 * v[(i - 1 + MYN) % MYN] + 3 * v[i] + 2 * v[(i + 1) % MYN] + v[(i + 2) % MYN]) / 9); live(); toPts(); }),
      tool('add', '＋ 점 추가', () => { MYE.n = Math.min(24, MYE.n + 1); toPts(); }), tool('del', '－ 점 빼기', () => { MYE.n = Math.max(3, MYE.n - 1); toPts(); })),
    h('div', { class: 'flex myed-tools' }, h('span', { class: 'hint' }, '점 개수'), cnt, h('span', { class: 'hint', style: 'margin-left:10px' }, '점 움직이기'),
      h('div', { class: 'seg' }, h('button', { 'data-xy': '0', onclick: () => { MYE.xy = false; sync(); } }, '↕ 위아래만'), h('button', { 'data-xy': '1', onclick: () => { MYE.xy = true; sync(); } }, '✥ 자유롭게'))),
    h('div', { class: 'hint' }, '점을 끌면 그 사이가 부드럽게 이어져요 · 처음과 끝은 이어져요 (한 바퀴) · ✏️ 손으로 긋기 = 줄 위를 그어요'),
    h('div', { class: 'myed-ft' }, h('div', { class: 'myed-out' }, h('span', {}, '줄 값'), out), h('button', { class: 'pill', 'data-q': 'no', onclick: () => close(false) }, '취소'), h('button', { class: 'pill on', 'data-q': 'ok', onclick: () => close(true) }, '✅ 넣기')));
  W.append(box); W.onpointerdown = e => { if (e.target === W) close(false); }; ROOT.append(W); LIVE.push(paint); fit(); toPts(); sync();
}

// ── 🎨 내 표면 한 개 (재료 칸) ──
const sbagGet = () => { try { return JSON.parse(localStorage.getItem('malang_fxlab_surf') || '[]'); } catch (e) { return []; } };
const sbagSet = a => { try { localStorage.setItem('malang_fxlab_surf', JSON.stringify(a.slice(0, 40))); } catch (e) { toast('보관함이 꽉 찼어요'); } };
function surfPrev(e, size = 52) {   // 보관함 칩 = 동그라미에 입혀 본 모습
  const c = h('canvas', { width: size, height: size, style: `width:${size / 2}px;height:${size / 2}px;border-radius:50%` }), B = document.createElement('canvas'); B.width = B.height = size; const bx = B.getContext('2d'); bx.fillStyle = '#ffc2d6'; bx.beginPath(); bx.arc(size / 2, size / 2, size / 2 - 1, 0, TAU); bx.fill();
  try { SURFX.my(B, e, S.P.dur * .3, size / 140, { x0: 0, y0: 0, x1: 140, y1: 140 }); } catch (er) { } c.getContext('2d').drawImage(B, 0, 0); return c;
}
function surfBag(L) {
  const B = sbagGet(), row = h('div', { class: 'pal', style: 'gap:6px' }, h('span', { class: 'hint' }, '🎒 내 표면 보관함 :'));
  if (!B.length) row.append(h('span', { class: 'hint' }, '비어 있어요 · 만든 표면 아래 보관함에 넣기로 모아요'));
  B.forEach((it, i) => row.append(h('div', { class: 'mine', title: '눌러서 이 층에 넣기 · 두 번 누르면 빼기', onclick: () => { L.look.fx.push(JSON.parse(JSON.stringify(it.e))); commit(); renderPanel(); dirty(); toast(`🎒 '${it.n}' 입혔어요`); }, ondblclick: () => { const a = sbagGet(); a.splice(i, 1); sbagSet(a); renderPanel(); } }, surfPrev(it.e), h('span', {}, it.n))));
  return row;
}
function myItem(L, e, no) {
  const A = L.look.fx, i = A.indexOf(e), mv = d => { const j = i + d; if (j < 0 || j >= A.length) return; [A[i], A[j]] = [A[j], A[i]]; commit(); renderPanel(); dirty(); };
  const S2 = (lb, k, a, b, st = 1, suf = '') => sl(lb, () => e[k], v => { e[k] = v; }, a, b, st, suf);
  const box = h('div', { class: 'item' + (e.off ? ' off' : '') }, h('div', { class: 'it' }, `🎨 내 표면 ${no}`, h('span', { style: 'flex:1' }),
    h('button', { title: '켜기 · 끄기', onclick: () => { e.off = !e.off; commit(); renderPanel(); dirty(); } }, e.off ? '◻️' : '✅'), h('button', { onclick: () => mv(-1) }, '▲'), h('button', { onclick: () => mv(1) }, '▼'),
    h('button', { title: '빼기', onclick: () => { A.splice(i, 1); commit(); renderPanel(); dirty(); } }, '✕')));
  // ① 무늬
  box.append(h('h3', {}, '① 무늬 (한 조각 그리면 반복돼요)'), seg([['none', '🫥 무늬 없이'], ['draw', '✏️ 무늬 그리기']], () => e.tile ? 'draw' : 'none', v => { if (v === 'draw' && !e.tile) { e.tile = { w: 8, h: 8, d: Array(64).fill('') }; e.cm = 'own'; } if (v === 'none') { e.tile = null; if (e.cm === 'own') e.cm = 'rib'; } }));
  if (e.tile) box.append(...pixTools(e.tile, bump), pixEditor(e.tile, bump, 150), seg([[8, '8칸'], [16, '16칸']], () => e.tile.w, v => { resample(e.tile, v); }),
    seg([['grid', '▦ 바둑판'], ['scatter', '✳ 뿌리기']], () => e.lay, v => { e.lay = v; }), S2('무늬 크기', 'ts', 4, 120, 1, 'px'),
    e.lay === 'scatter' ? h('div', {}, S2('개수', 'cnt', 1, 200, 1, '개'), h('button', { class: 'pill', onclick: () => { e.seed = Math.floor(Math.random() * 9999); commit(); bump(); } }, '🎲 다시 뿌리기')) : '');
  // ② 색
  box.append(h('h3', {}, '② 색'), seg(e.tile ? [['own', '그린 색 그대로'], ['rib', '🎨 리본 색으로']] : [['rib', '🎨 리본 색 칠하기'], ['off', '색 없이 (빛만)']], () => e.cm, v => { e.cm = v; }));
  if (e.cm === 'rib') box.append(ribbon(e, '🎨 색 리본 (눌러서 방울 넣기 · 끌어 옮기기 · 두 번 = 빼기)'), S2('띠 너비', 'bw', 4, 600, 1, 'px'), h('div', { class: 'flex' }, chk('딱딱하게 (프리즘)', () => e.hard, v => { e.hard = v; }), chk('한 줄만 (지나가는 띠)', () => e.one, v => { e.one = v; }, true)),
    e.one ? sl('띠 자리 (0 = 이쪽 끝 · 1 = 저쪽 끝)', () => e.pos != null ? e.pos : .5, v => { e.pos = v; }, 0, 1, .01) : '');
  // ③ 움직이기
  box.append(h('h3', {}, '③ 움직이기'), S2('방향', 'ang', -180, 180, 1, '°'), sl('흐르기 (루프마다)', () => e.n, v => { e.n = Math.round(v); }, -6, 6, 1, '번'),
    curveEd(e.op, e.lay === 'scatter' && e.tile ? '📈 진하기 (무늬마다 따로 깜빡)' : '📈 진하기 (한 바퀴 동안)', ['처음', '끝']), S2('🌫 번지기', 'bl', 0, 60, 1, 'px'));
  if (!e.wv) e.wv = Object.assign(newWarp(), { on: false, dir: 'y', amp: 6 });
  box.append(h('h3', {}, '🌊 이 표면만 휘기'), chk('휘기 켜기 (찰랑 물결 · 출렁이는 띠)', () => e.wv.on, v => { e.wv.on = v; }, true), ...(e.wv.on ? warpCtl(e.wv, '휘기 ') : []));
  // 🔦 빛
  const lt = e.lt; box.append(h('h3', {}, '🔦 빛 칠하기'), h('div', { class: 'flex' }, chk('빛 켜기', () => lt.on, v => { lt.on = v; }, true), colr(() => lt.c, v => { lt.c = v; })));
  if (lt.on) box.append(S2l('빛 크기', lt, 'r', .05, 1, .01), S2l('부드럽게', lt, 'soft', 0, 100, 1, '%'), sl('빛 가로 늘이기', () => lt.sx || 1, v => { lt.sx = v; }, .2, 4, .05, '배'), sl('빛 기울기', () => lt.rot || 0, v => { lt.rot = v; }, -90, 90, 1, '°'),
    h('div', { class: 'flex' }, h('button', { class: 'pill tog' + (S.ltRec === e ? ' on' : ''), onclick: () => { S.ltRec = S.ltRec === e ? null : e; if (S.ltRec) { S.play = true; updCtl(); } renderPanel(); dirty(); } }, S.ltRec === e ? '⏹ 빛 길 녹화 끄기' : '🖐 빛 길 녹화'),
      lt.pth ? h('button', { class: 'pill', onclick: () => { lt.pth = null; commit(); bump(); renderPanel(); } }, '🗑 빛 길 지우기') : ''),
    note('무대의 🔦 를 끌어 빛 자리를 정해요. 🖐 빛 길 녹화를 켜고 재생 중에 무대를 잡고 움직이면 빛이 그 길로 지나가요.'));
  // ④ 섞기
  box.append(h('h3', {}, '④ 섞기'), h('div', { class: 'flex' }, '섞는 법', sel(MODES, () => e.mode, v => { e.mode = v; })), S2('진하기', 'a', 0, 100, 1, '%'), S2('가장자리만', 'edge', 0, 40, 1, 'px'));
  const nm = h('input', { type: 'text', placeholder: '이름 (예: 내 홀로)', maxlength: 12, style: 'flex:1;min-width:0' }); nm.onkeydown = ev => ev.stopPropagation();
  box.append(h('div', { class: 'flex', style: 'margin-top:6px' }, nm, h('button', { class: 'pill', onclick: () => { const n = nm.value.trim() || `내 표면 ${sbagGet().length + 1}`; sbagSet([{ n, e: JSON.parse(JSON.stringify(e)) }, ...sbagGet()]); toast(`🎉 '${n}' — 내가 만든 표면이에요!`); renderPanel(); } }, '🎒 보관함에 넣기')));
  return box;
}
const S2l = (lb, o, k, a, b, st = 1, suf = '') => sl(lb, () => o[k], v => { o[k] = v; }, a, b, st, suf);

// ── 🌊 내 휘기 한 개 ──
function warpCtl(e, pre = '') {   // 🌊 휘기 재료 칸 (층 휘기 · 표면 안 휘기가 같이 써요)
  const c = h('canvas', { class: 'mylane wlane', width: 560, height: 80, style: 'height:56px', title: '눌러서 크게 다듬어요' }), x = c.getContext('2d');   // 〰 음수 · 0 · 양수 = 커브 (도련 12-18 '음수, 0, 양수로 해야 하는 건 커브로') · 누르면 커브 창
  const draw = () => { const w = c.width, hh = c.height, [vl, vh] = [-1, 1], Y = v => hh - (v - vl) / (vh - vl) * hh; x.clearRect(0, 0, w, hh); x.strokeStyle = 'rgba(255,255,255,.15)'; x.beginPath(); x.moveTo(0, Y(0)); x.lineTo(w, Y(0)); x.stroke();
    x.fillStyle = 'rgba(143,208,255,.25)'; x.strokeStyle = '#8fd0ff'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, Y(0)); e.prof.forEach((v, j) => x.lineTo((j + .5) / MYN * w, Y(v))); x.lineTo(w, Y(e.prof[0])); x.lineTo(w, Y(0)); x.closePath(); x.fill();
    x.beginPath(); e.prof.forEach((v, j) => j ? x.lineTo((j + .5) / MYN * w, Y(v)) : x.moveTo((j + .5) / MYN * w, Y(v))); x.stroke();
    x.fillStyle = 'rgba(255,255,255,.4)'; x.font = '18px sans-serif'; x.fillText(e.dir === 'y' ? '왼쪽' : '위', 6, 20); x.textAlign = 'right'; x.fillText(e.dir === 'y' ? '오른쪽' : '아래', w - 6, 20); x.textAlign = 'left'; };
  c.onclick = () => { const old = e.prof.slice(); curveEdit({ nm: '🌊 ' + pre + '모양', sub: '음수 · 0 · 양수 (-1 ~ 1) · 가운데 = 그대로', lo: -1, hi: 1, z: 0, mh: 1, col: '#8fd0ff', dec: 3, vals: e.prof.slice(), lab: e.dir === 'y' ? ['왼쪽', '', '', '', '오른쪽'] : ['위', '', '', '', '아래'],
    set: v => { e.prof.splice(0, e.prof.length, ...v); }, undo: () => { e.prof.splice(0, e.prof.length, ...old); }, after: draw }); };
  draw();
  const S2 = (lb, k, a, b, st = 1, suf = '') => sl(lb, () => e[k], v => { e[k] = v; }, a, b, st, suf);
  return [seg([['x', '↔ 옆으로 휘기'], ['y', '↕ 위아래로 휘기']], () => e.dir, v => { e.dir = v; }),
    h('h3', {}, '〰 ' + pre + '모양 줄 (누르면 크게 다듬어요 · 가운데 = 0)'), c,
    h('div', { class: 'flex' }, h('button', { class: 'pill', onclick: () => { for (let s = 0; s < 2; s++) { const b = e.prof.slice(); for (let q = 0; q < MYN; q++) e.prof[q] = +((b[(q + MYN - 1) % MYN] + b[q] * 2 + b[(q + 1) % MYN]) / 4).toFixed(3); } commit(); bump(); draw(); } }, '🧽 매끈하게'),
      h('button', { class: 'pill', onclick: () => { e.prof.fill(0); commit(); bump(); draw(); } }, '🗑 비우기')),
    S2(pre + '세기', 'amp', 0, 60, .5, 'px'), sl(pre + '반복', () => e.rep, v => { e.rep = Math.round(v); }, 1, 8, 1, '번'), sl(pre + '흐르기 (루프마다)', () => e.n, v => { e.n = Math.round(v); }, -6, 6, 1, '번'),
    sl(pre + '뚝뚝', () => e.steps, v => { e.steps = Math.round(v); }, 0, 24, 1, '번'), chk('🎲 ' + pre + '뒤섞기 (끊길 때마다 아무렇게나 = 손그림 떨림)', () => e.jit, v => { e.jit = v; }),
    note('뚝뚝 0 = 부드럽게 흘러요 · 올리면 한 바퀴를 그만큼 끊어서 움직여요')];
}
function warpItem(L, e, no) {
  const A = L.look.fx, i = A.indexOf(e), mv = d => { const j = i + d; if (j < 0 || j >= A.length) return; [A[i], A[j]] = [A[j], A[i]]; commit(); renderPanel(); dirty(); };
  return h('div', { class: 'item' + (e.off ? ' off' : '') }, h('div', { class: 'it' }, `🌊 내 휘기 ${no}`, h('span', { style: 'flex:1' }),
      h('button', { title: '켜기 · 끄기', onclick: () => { e.off = !e.off; commit(); renderPanel(); dirty(); } }, e.off ? '◻️' : '✅'), h('button', { onclick: () => mv(-1) }, '▲'), h('button', { onclick: () => mv(1) }, '▼'),
      h('button', { title: '빼기', onclick: () => { A.splice(i, 1); commit(); renderPanel(); dirty(); } }, '✕')), ...warpCtl(e));
}

// ── 줄 그리기 칸 하나 (16칸 · 값 범위 · 가운데 줄) : 나타나기 · 사라지기 · 오는 길이 같이 써요 ──
function laneEd(arr, lo, hi, z, col, lab = ['처음', '끝'], onEnd) {
  const c = h('canvas', { class: 'mylane', width: 560, height: 80 }), x = c.getContext('2d'), N = arr.length;
  const draw = () => { const w = c.width, hh = c.height, Y = v => hh - (v - lo) / (hi - lo) * hh; x.clearRect(0, 0, w, hh); x.strokeStyle = 'rgba(255,255,255,.15)'; x.beginPath(); x.moveTo(0, Y(z)); x.lineTo(w, Y(z)); x.stroke();
    x.fillStyle = col + '33'; x.strokeStyle = col; x.lineWidth = 3; x.beginPath(); x.moveTo(0, Y(z)); arr.forEach((v, i) => x.lineTo(i / (N - 1) * w, Y(v))); x.lineTo(w, Y(z)); x.closePath(); x.fill();
    x.beginPath(); arr.forEach((v, i) => i ? x.lineTo(i / (N - 1) * w, Y(v)) : x.moveTo(0, Y(v))); x.stroke(); x.fillStyle = 'rgba(255,255,255,.4)'; x.font = '18px sans-serif'; x.fillText(lab[0], 6, 20); x.textAlign = 'right'; x.fillText(lab[1], w - 6, 20); x.textAlign = 'left'; };
  let last = null; const put = e => { const r = c.getBoundingClientRect(), i = clamp(Math.round((e.clientX - r.left) / r.width * (N - 1)), 0, N - 1), v = +(hi - clamp((e.clientY - r.top) / r.height, 0, 1) * (hi - lo)).toFixed(3);
    if (last) { const a = Math.min(last[0], i), b = Math.max(last[0], i); for (let j = a; j <= b; j++) arr[j] = a === b ? v : +(last[1] + (v - last[1]) * (j - last[0]) / (i - last[0])).toFixed(3); } else arr[i] = v; last = [i, v]; draw(); dirty(); };
  c.onpointerdown = e => { cap(c, e); last = null; put(e); }; c.onpointermove = e => { if (e.buttons) put(e); }; c.onpointerup = () => { last = null; if (onEnd) onEnd(); commit(); thumbsLater(); };
  draw(); c._draw = draw; return c;
}
function easeEd(keys) {   // 🏃 이 키프레임으로 오는 길 = 가로 시간 · 세로 얼마나 왔나 (위로 넘치면 톡 튀어요 · 출렁이면 통통 · 계단이면 뚝)
  const k0 = keys[0]; if (!k0.ec) { const f = EASE[k0.e] || EASE.inOut; k0.ec = Array.from({ length: 32 }, (_, i) => +f(i / 31).toFixed(3)); }   // 32칸 = 통통도 담겨요
  keys.forEach(k => { k.ec = k0.ec; });
  return h('div', {}, h('h3', {}, '🏃 이 키프레임으로 오는 길 (아래 = 앞 키프레임 · 위 = 이 키프레임)'), laneEd(k0.ec, -.4, 1.4, 0, '#ffb36b', ['앞 키프레임에서', '이 키프레임까지']),
    note('곧게 그으면 똑같은 빠르기 · 처음을 눕히면 천천히 출발 · 끝에서 위로 넘쳤다 내려오면 톡 튀어요 · 출렁이면 통통 · 계단이면 뚝 바뀌어요'));
}
function ioCard(L) {   // 🎬 나타날 때 · 사라질 때 줄
  const box = card('🎬 나타나기 · 사라지기', '줄을 직접 그려요');
  [['ein', '나타날 때', ['나오는 순간', '다 나왔을 때']], ['eout', '사라질 때', ['사라지기 시작', '사라진 순간']]].forEach(([k, n, lab]) => {
    const q = L.move[k]; box.append(chk(`${n} 줄 만들기`, () => !!q, v => { L.move[k] = v ? newIO(.4) : null; }, true));
    if (!q) return;
    box.append(sl(`${n} 걸리는 시간`, () => q.d, v => { q.d = v; }, .05, 3, .05, '초'));
    IOL.forEach(([kk, nm, lo, hi, z, col]) => { if (kk === 'dr' && L.type !== 'vector') return; box.append(h('div', { class: 'myrow' }, h('b', {}, nm), laneEd(q[kk], lo, hi, z, col, lab), h('button', { title: '이 줄 비우기', onclick: () => { q[kk].fill(z); commit(); bump(); renderPanel(); } }, ic('eraser')))); });
  });
  box.append(note('예 : 크기 줄을 0에서 위로 넘쳤다가 100으로 = 톡 · 진하기 0 → 100 = 스르르 · 위아래 줄을 위에서 떨어뜨려 튀게 = 통통 떨어지기 · 그려짐 0 → 100 = 그려지며'));
  return box;
}

// ════════ 13. 무대 : 손잡이 · 끌기 · 그리기 ════════
const OVC = $('#over'), OV = OVC.getContext('2d'), CV = $('#cv'), CX = CV.getContext('2d');
const cssK = () => APPB() ? 1 / PaperView.K(APPV) : W / (OVC.getBoundingClientRect().width || W);   // 화면 1px = 무대 몇 칸 (앱 = 종이 보기 배율)
const stagePt = e => { if (APPB()) return appPt(e); const r = OVC.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * W }; };
function handles(L) {
  const P = pose(L, S.t), k = cssK(), out = [];
  if (L.type === 'fx') { const F = L.fx, c = Math.cos(P.r * RAD), s = Math.sin(P.r * RAD), rot = (vx, vy) => [P.x + (vx * c - vy * s) * P.s, P.y + (vx * s + vy * c) * P.s];
    out.push({ id: 'emit', p: [P.x, P.y] });
    const dl = Math.max(30, F.spd * .5), fr2 = dl * .72, d = F.dir * RAD, hs = F.spread / 2 * RAD, sw = (-40 + F.swirl / 3) * RAD, gr = 24 + (L.look.glow.on ? L.look.glow.b * 1.5 : 0);
    out.push({ id: 'dir', p: rot(Math.cos(d) * dl, Math.sin(d) * dl) });
    out.push({ id: 'grav', p: Math.hypot(F.gx, F.gy) * .5 * P.s > 22 * k ? rot(F.gx * .5, F.gy * .5) : rot(0, 26 * k / P.s), weak: Math.hypot(F.gx, F.gy) * .5 * P.s <= 22 * k });
    if (!F.fly && !F.out) out.push({ id: 'fanA', p: rot(Math.cos(d - hs) * fr2, Math.sin(d - hs) * fr2) }, { id: 'fanB', p: rot(Math.cos(d + hs) * fr2, Math.sin(d + hs) * fr2) });   // 🪭 부채
    out.push({ id: 'swirl', p: rot(Math.cos(sw) * 70, Math.sin(sw) * 70) }, { id: 'glow', p: rot(Math.cos(2.4) * gr, Math.sin(2.4) * gr), r: gr });
    if (F.emit !== 'point') out.push({ id: 'esz', p: rot(F.esz, 0) });
    if (F.att > 0) out.push({ id: 'att', p: rot(F.ax, F.ay) }); }
  else { const q = corners(L, P), tm = [(q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2], up = [Math.sin(P.r * RAD), -Math.cos(P.r * RAD)];
    if (!window.XForm) out.push({ id: 'scale', p: q[2] }, { id: 'rot', p: [tm[0] + up[0] * 26 * k, tm[1] + up[1] * 26 * k], from: tm }); }   // 🕹 조절 틀이 있으면 = 틀로 (모서리 · 변)
  if (S.tab === 'look') { const b = lbb(L, P); for (const e of L.look.fx) if (e.k === 'my' && e.lt && e.lt.on && !e.off) { const i = Math.floor(frac(S.t / S.P.dur) * MYN), fx = e.lt.pth ? e.lt.pth.x[i] : e.lt.x, fy = e.lt.pth ? e.lt.pth.y[i] : e.lt.y; out.push({ id: 'lt', p: [b.x0 + fx * (b.x1 - b.x0), b.y0 + fy * (b.y1 - b.y0)], e }); } }   // 🔦 빛 자리
  return { P, list: out };
}
const lbb = (L, P) => L.type === 'fx' || (L.scat && L.scat.n > 1) ? { x0: 0, y0: 0, x1: W, y1: W } : bbOf(L, P || pose(L, S.t));
function arrow(x, a, b, col, k, lab) { const an = Math.atan2(b[1] - a[1], b[0] - a[0]); x.strokeStyle = col; x.fillStyle = col; x.lineWidth = 3 * k; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); x.beginPath(); x.moveTo(b[0] + Math.cos(an) * 4 * k, b[1] + Math.sin(an) * 4 * k); x.lineTo(b[0] + Math.cos(an + 2.5) * 11 * k, b[1] + Math.sin(an + 2.5) * 11 * k); x.lineTo(b[0] + Math.cos(an - 2.5) * 11 * k, b[1] + Math.sin(an - 2.5) * 11 * k); x.fill(); if (lab) { x.font = `${11 * k}px sans-serif`; x.fillText(lab, b[0] + 8 * k, b[1] - 6 * k); } }
function drawOver() {
  const x = OV, k = cssK(), L = selL(); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, W);
  if (S.grid) { const lt = S.P.bg === 'dark' && !APPB(); x.save(); x.lineWidth = k; for (let i = 1; i < 16; i++) { const p = i * W / 16, mid = i === 8; x.strokeStyle = mid ? (lt ? 'rgba(255,160,190,.55)' : 'rgba(217,112,143,.55)') : (lt ? 'rgba(255,255,255,.09)' : 'rgba(80,60,90,.1)'); if (i % 4 === 0 && !mid) x.strokeStyle = lt ? 'rgba(255,255,255,.17)' : 'rgba(80,60,90,.18)'; x.beginPath(); x.moveTo(p, 0); x.lineTo(p, W); x.moveTo(0, p); x.lineTo(W, p); x.stroke(); } x.restore(); }   // ▦ 격자 (32칸마다 · 가운데 십자 = 분홍 · 바탕과 상관없이 · 저장 안 해요)
  if (L && L.vis && L.my && S.showPath && !(drag && drag.k === 'rec')) { x.save(); x.strokeStyle = 'rgba(255,90,122,.45)'; x.lineWidth = 1.6 * k; x.setLineDash([4 * k, 5 * k]); x.beginPath(); for (let i = 0; i <= MYN; i++) { const q = pose(L, i / MYN * S.P.dur); i ? x.lineTo(q.x, q.y) : x.moveTo(q.x, q.y); } x.stroke(); x.restore(); }   // 🎬 내 움직임 길
  if (L && L.vis && !S.pathArm && !S.recArm && (S.showPath || fxLook(L))) { const { P, list } = handles(L);
    if (L.type === 'fx') { const F = L.fx, H = Object.fromEntries(list.map(o => [o.id, o.p])); x.save(); x.translate(P.x, P.y); x.rotate(P.r * RAD); x.scale(P.s, P.s); x.setLineDash([5 * k, 4 * k]); x.strokeStyle = 'rgba(255,226,122,.9)'; x.lineWidth = 1.5 * k / P.s; const e = F.esz;
      x.beginPath(); if (F.emit === 'line') { x.moveTo(-e, 0); x.lineTo(e, 0); } else if (F.emit === 'circle' || F.emit === 'ring') x.arc(0, 0, e, 0, TAU); else if (F.emit === 'box') x.rect(-e, -e, 2 * e, 2 * e); x.stroke(); x.restore();
      const hl = Object.fromEntries(list.map(o => [o.id, o])), wpt = (lx, ly) => [P.x + (lx * Math.cos(P.r * RAD) - ly * Math.sin(P.r * RAD)) * P.s, P.y + (lx * Math.sin(P.r * RAD) + ly * Math.cos(P.r * RAD)) * P.s];
      if (F.paint.length) { x.fillStyle = 'rgba(255,226,122,.28)'; const cs = 8 * P.s; for (let i = 0; i < F.paint.length; i += 2) { const q = wpt(F.paint[i] * 8, F.paint[i + 1] * 8); x.fillRect(q[0] - cs / 2, q[1] - cs / 2, cs, cs); } }
      if (F.fly) { x.save(); x.strokeStyle = 'rgba(201,168,255,.95)'; x.lineWidth = 2.5 * k; x.setLineDash([7 * k, 5 * k]); x.beginPath(); for (let i = 0; i < F.fly.length; i += 2) { const q = wpt(F.fly[i] - F.fly[0], F.fly[i + 1] - F.fly[1]); i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]); } x.stroke(); x.restore(); }
      if (hl.fanA) { const dl = Math.max(30, F.spd * .5) * .72 * P.s, a0 = (F.dir - F.spread / 2 + P.r) * RAD, a1 = (F.dir + F.spread / 2 + P.r) * RAD; x.fillStyle = 'rgba(255,155,185,.16)'; x.beginPath(); x.moveTo(H.emit[0], H.emit[1]); x.arc(H.emit[0], H.emit[1], dl, a0, a1); x.closePath(); x.fill();
        x.strokeStyle = 'rgba(255,155,185,.7)'; x.lineWidth = 1.2 * k; x.stroke(); [H.fanA, H.fanB].forEach(q => { x.fillStyle = '#ff9bb9'; x.beginPath(); x.arc(q[0], q[1], 5 * k, 0, TAU); x.fill(); }); }
      x.save(); x.strokeStyle = 'rgba(201,168,255,.45)'; x.lineWidth = 1.2 * k; x.setLineDash([3 * k, 4 * k]); x.beginPath(); x.arc(H.emit[0], H.emit[1], 70 * P.s, 0, TAU); x.stroke(); x.restore();
      if (L.look.glow.on) { const gg = x.createRadialGradient(H.emit[0], H.emit[1], 0, H.emit[0], H.emit[1], hl.glow.r * P.s); gg.addColorStop(0, rgba(L.look.glow.c, .35)); gg.addColorStop(1, rgba(L.look.glow.c, 0)); x.fillStyle = gg; x.beginPath(); x.arc(H.emit[0], H.emit[1], hl.glow.r * P.s, 0, TAU); x.fill(); }
      x.font = `${14 * k}px sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('🌀', H.swirl[0], H.swirl[1]); x.fillText('💡', H.glow[0], H.glow[1]); x.textAlign = 'left'; x.textBaseline = 'alphabetic';
      arrow(x, H.emit, H.dir, '#7fdcc0', k, '방향'); if (hl.grav.weak) { x.fillStyle = 'rgba(143,208,255,.8)'; x.beginPath(); x.arc(H.grav[0], H.grav[1], 5 * k, 0, TAU); x.fill(); x.font = `${10 * k}px sans-serif`; x.fillText('중력', H.grav[0] + 7 * k, H.grav[1] + 4 * k); } else arrow(x, H.emit, H.grav, '#8fd0ff', k, '중력');
      if (H.att) { x.font = `${18 * k}px sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('🍎', H.att[0], H.att[1]); x.textAlign = 'left'; x.textBaseline = 'alphabetic'; }
      if (H.esz) { x.fillStyle = '#ffe27a'; x.beginPath(); x.arc(H.esz[0], H.esz[1], 5 * k, 0, TAU); x.fill(); }
      x.fillStyle = '#ffe27a'; x.strokeStyle = '#fff'; x.lineWidth = 2 * k; x.beginPath(); x.arc(H.emit[0], H.emit[1], 8 * k, 0, TAU); x.fill(); x.stroke(); }
    else if (window.XForm && !S.recArm && !S.pathArm) { if (!L.lock) XForm.draw(x, moFrame(L), k); }   // 🕹 조절 틀 (도련 12-20)
    else { const q = corners(L, P); x.save(); x.strokeStyle = 'rgba(255,155,185,.95)'; x.lineWidth = 1.5 * k; x.setLineDash([5 * k, 4 * k]); x.beginPath(); q.forEach((v, i) => i ? x.lineTo(v[0], v[1]) : x.moveTo(v[0], v[1])); x.closePath(); x.stroke(); x.setLineDash([]);
      const sc = list[0].p, ro = list[1]; x.beginPath(); x.moveTo(ro.from[0], ro.from[1]); x.lineTo(ro.p[0], ro.p[1]); x.stroke();
      x.fillStyle = '#fff'; x.strokeStyle = '#e2457b'; x.lineWidth = 2 * k; x.beginPath(); x.rect(sc[0] - 6 * k, sc[1] - 6 * k, 12 * k, 12 * k); x.fill(); x.stroke(); x.beginPath(); x.arc(ro.p[0], ro.p[1], 7 * k, 0, TAU); x.fill(); x.stroke(); x.restore(); } }
  if (L && L.vis && S.showPath && !S.recArm) for (const o of handles(L).list) if (o.id === 'lt') { x.save(); x.font = `${20 * k}px sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = 'rgba(255,255,255,.85)'; x.beginPath(); x.arc(o.p[0], o.p[1], 13 * k, 0, TAU); x.fill(); x.fillText('🔦', o.p[0], o.p[1]); x.restore(); }
  if (drag && drag.k === 'lrec' && drag.tr.length > 2) { x.save(); x.lineCap = x.lineJoin = 'round'; x.strokeStyle = 'rgba(255,226,122,.9)'; x.lineWidth = 3 * k; x.beginPath(); tracePath(x, drag.tr, false); x.stroke(); x.restore(); }
  if (drag && drag.k === 'rec' && drag.tr.length > 2) { x.save(); x.lineCap = x.lineJoin = 'round'; x.strokeStyle = 'rgba(255,90,122,.75)'; x.lineWidth = 3 * k; x.beginPath(); tracePath(x, drag.tr, false); x.stroke(); x.restore(); }   // 🖐 손이 지나간 자국
  if (drag && drag.k === 'fly') { x.save(); x.lineCap = 'round'; x.strokeStyle = '#c9a8ff'; x.lineWidth = 3 * k; x.setLineDash([7 * k, 5 * k]); x.beginPath(); tracePath(x, drag.sp, false); x.stroke(); x.restore(); }
  if (drag && (drag.k === 'pen' || drag.k === 'path')) { x.save(); x.lineCap = x.lineJoin = 'round'; x.strokeStyle = drag.k === 'pen' ? S.pen.c : '#7fdcc0'; x.lineWidth = drag.k === 'pen' ? Math.max(1, S.pen.w) : 3 * k; if (drag.k === 'path') x.setLineDash([6 * k, 5 * k]); x.beginPath(); tracePath(x, drag.sp, false); x.stroke(); x.restore(); }
}
function tipNow() { const L = selL(); if (drag && drag.k === 'lrec') return '🔦 빛 길 녹화 중 · 손을 떼면 끝'; if (S.ltRec && S.tab === 'look') return '🔦 무대를 잡고 움직이면 빛 길이 녹화돼요'; if (drag && drag.k === 'rec') return '🔴 녹화 중 · 손을 떼면 끝'; if (S.recArm && S.tab === 'move' && L) return '⏺ 무대를 잡고 움직이면 녹화돼요'; if (L && L.type === 'fx' && S.tab === 'make' && S.ftool !== 'look') return { brush: '🖌 나오는 곳을 칠해요', erase: '🧽 칠한 곳을 지워요', fly: '〰 알갱이가 날아갈 길을 그려요' }[S.ftool]; if (MO_DRAW && L && L.type === 'brush' && S.tab === 'make' && S.bru.tool !== 'move') return S.bru.tool === 'brush' ? '🖌 무대 위에 칠해요' : '🧽 지울 곳을 문질러요'; return S.pathArm ? '✏️ 무대에 길을 그려요 (손을 떼면 줄에 적혀요)' : (MO_DRAW && L && L.type === 'vector' && S.tab === 'make' && S.pen.tool === 'pen') ? '✏️ 무대 위에 그려요 · 옮기려면 ✋' : (MO_DRAW && L && L.type === 'vector' && S.tab === 'make' && S.pen.tool === 'erase') ? '🧽 지울 선을 눌러요' : ''; }
function toLocal(L, p) { const P = pose(L, S.t), c = Math.cos(-P.r * RAD), s = Math.sin(-P.r * RAD), dx = p.x - P.x, dy = p.y - P.y; return [(dx * c - dy * s) / (P.s * P.sx || 1), (dx * s + dy * c) / (P.s * P.sy || 1)]; }
function resampleLine(p, step) { if (p.length < 4) return p.slice(); const o = [p[0], p[1]]; let lx = p[0], ly = p[1]; for (let i = 2; i < p.length; i += 2) { const d = Math.hypot(p[i] - lx, p[i + 1] - ly); if (d >= step) { o.push(p[i], p[i + 1]); lx = p[i]; ly = p[i + 1]; } } if (o[o.length - 2] !== p[p.length - 2]) o.push(p[p.length - 2], p[p.length - 1]); return o; }
function chaikin(p, n) { for (let r = 0; r < n; r++) { if (p.length < 6) break; const o = [p[0], p[1]]; for (let i = 0; i < p.length - 2; i += 2) o.push(.75 * p[i] + .25 * p[i + 2], .75 * p[i + 1] + .25 * p[i + 3], .25 * p[i] + .75 * p[i + 2], .25 * p[i + 1] + .75 * p[i + 3]); o.push(p[p.length - 2], p[p.length - 1]); p = o; } return p; }
/* 🕹 조절 틀 (js/xform.js · 도련 12-20 '6개 툴 다 똑같이') : 🔴 모서리 = 돌기 · 🔵 변 = 크기 (가운데 기준 양쪽) · 🔗 켜짐 = s (같은 비율 · 키프레임) / 꺼짐 = ax · ay (가로 · 세로 따로) */
function moFrame(L) { const P = pose(L, S.t), b = cbox(L), sx = P.s * P.sx, sy = P.s * P.sy, lx = (b.x0 + b.x1) / 2 * sx, ly = (b.y0 + b.y1) / 2 * sy, c = Math.cos(P.r * RAD), n = Math.sin(P.r * RAD);
  return { cx: P.x + lx * c - ly * n, cy: P.y + lx * n + ly * c, w: Math.abs((b.x1 - b.x0) * sx), h: Math.abs((b.y1 - b.y0) * sy), r: P.r }; }
const XF = () => window.XForm && S.showPath && !S.recArm && !S.pathArm;   // ✋ 선택을 고른 때만 (처음엔 안 보여요 · 도련 12-20)
const fxLook = L => !!L && L.type === 'fx' && S.tab === 'make' && S.ftool === 'look';   // ✨ 알갱이 👁 보기 메뉴 = 무대 손잡이
function moveBy(L, dx, dy) { setProp(L, 'x', +(keyVal(L, 'x', S.t) + dx).toFixed(1)); setProp(L, 'y', +(keyVal(L, 'y', S.t) + dy).toFixed(1)); }
function pickLayer(p) {
  const k = cssK();
  for (let i = S.P.layers.length - 1; i >= 0; i--) { const L = S.P.layers[i]; if (!L.vis || L.lock) continue;
    if (L.type === 'fx') { const P = pose(L, S.t); if (Math.hypot(p.x - P.x, p.y - P.y) < 16 * k) return L; continue; }
    if (MEM.old) { renderScene(CX, playT(), W, true); MEM.old = false; }   // 🧠 기억한 장면을 보던 중 = 층마다 그림을 지금 것으로
    const c = OWN.get(L.id); if (!c || !c._on) continue; const px = Math.round(p.x), py = Math.round(p.y); if (px < 0 || py < 0 || px >= W || py >= W) continue;
    const d = c.getContext('2d').getImageData(Math.max(0, px - 4), Math.max(0, py - 4), 9, 9).data; for (let j = 3; j < d.length; j += 4) if (d[j] > 12) return L; }
  return null;
}
function inPoly(q, p) { let c = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) if ((q[i][1] > p.y) !== (q[j][1] > p.y) && p.x < (q[j][0] - q[i][0]) * (p.y - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) c = !c; return c; }
let drag = null;
OVC.onpointerdown = e => {
  const p = stagePt(e), L = selL(), k = cssK(); cap(OVC, e);
  if (L && S.ltRec && S.tab === 'look' && L.look.fx.includes(S.ltRec)) { const e = S.ltRec; if (!e.lt.pth) e.lt.pth = { x: Array(MYN).fill(e.lt.x), y: Array(MYN).fill(e.lt.y) }; S.play = true; updCtl(); drag = { k: 'lrec', L, e, px: p.x, py: p.y, tr: [p.x, p.y], lastI: null }; return; }   // 🔦 빛 길 녹화
  if (L && S.recArm && S.tab === 'move') {   // 🔴 내 움직임 녹화 : 잡고 있는 동안 지금 칸에 손 위치를 적어요
    if (!L.my) L.my = newMy(); const P = pose(L, S.t), m = L.my; S.play = true; updCtl();
    drag = { k: 'rec', L, px: p.x, py: p.y, sx: p.x, sy: p.y, cx: P.x, cy: P.y, a0: Math.atan2(p.y - P.y, p.x - P.x), o: Object.fromEntries(MYL.map(([k]) => [k, myAt(m[k], S.t)])), done: new Set(), tr: [p.x, p.y], keys: REC.find(r => r[0] === S.recK)[2] };
    $('#stage').classList.add('rec'); return; }
  if (L && L.type === 'fx' && S.tab === 'make' && S.ftool !== 'look' && L.vis) { S.play = false; updCtl(); if (S.ftool === 'fly') { drag = { k: 'fly', L, sp: [p.x, p.y], lp: [...toLocal(L, p)] }; return; } drag = { k: 'cell', L }; paintCells(L, p); return; }
  if (MO_DRAW && L && L.type === 'brush' && S.tab === 'make' && S.bru.tool !== 'move' && !L.lock) { drag = { k: 'brush', L, last: toLocal(L, p) }; brushTo(L, drag.last, drag.last); return; }
  if (S.pathArm && L) { S.play = false; updCtl(); drag = { k: 'path', sp: [p.x, p.y] }; return; }
  if (XF() && L && L.vis && L.type !== 'fx' && !L.lock) { const F = moFrame(L), H = XForm.hit(F, [p.x, p.y], cssK());   // 🕹 조절 틀
    if (H && H.k === 'chain') { XForm.toggle(); toast(XForm.lock ? '🔗 쇠사슬 켜짐 = 가로 · 세로 같은 비율로' : '🔗 쇠사슬 꺼짐 = 잡은 방향만 (가운데 기준 양쪽 똑같이)'); dirty(); return; }
    if (H && H.k !== 'move') { drag = { k: 'xf', L, D: XForm.start(F, [p.x, p.y], H), s0: keyVal(L, 's', S.t), r0: keyVal(L, 'r', S.t), ax0: L.ax || 1, ay0: L.ay || 1 }; S.play = false; updCtl(); return; } }
  if (L && L.vis && (S.showPath || fxLook(L))) { const { P, list } = handles(L); const hd = list.find(o => Math.hypot(o.p[0] - p.x, o.p[1] - p.y) < 11 * k);
    if (hd) { drag = { k: 'h', h: hd.id, e: hd.e, L, P, last: p, s0: keyVal(L, 's', S.t), r0: keyVal(L, 'r', S.t), d0: Math.hypot(p.x - P.x, p.y - P.y) || 1, a0: Math.atan2(p.y - P.y, p.x - P.x) }; return; } }
  if (MO_DRAW && L && L.type === 'vector' && S.tab === 'make' && S.pen.tool === 'pen') { drag = { k: 'pen', L, sp: [p.x, p.y], lp: [...toLocal(L, p)] }; return; }
  if (MO_DRAW && L && L.type === 'vector' && S.tab === 'make' && S.pen.tool === 'erase') { const q = toLocal(L, p), P = pose(L, S.t), ST = L.vec.strokes;
    for (let i = ST.length - 1; i >= 0; i--) { const s = ST[i], r = s.w / 2 + 6 / P.s; for (let j = 0; j < s.p.length; j += 2) if (Math.hypot(s.p[j] - q[0], s.p[j + 1] - q[1]) < r) { ST.splice(i, 1); commit(); bump(); renderPanel(); return; } } return; }
  const hit = pickLayer(p); let T = hit;
  if (!T && L && L.type !== 'fx' && inPoly(corners(L, pose(L, S.t)), p)) T = L;
  if (T && T.id !== S.sel) select(T.id);
  if (T && !T.lock) drag = { k: 'move', L: T, last: p };
};
OVC.onpointermove = e => {
  const p = stagePt(e);
  if (drag && drag.k === 'lrec') { drag.px = p.x; drag.py = p.y; drag.tr.push(p.x, p.y); return; }
  if (drag && drag.k === 'rec') { drag.px = p.x; drag.py = p.y; drag.tr.push(p.x, p.y); if (drag.tr.length > 600) drag.tr.splice(0, 2); return; }
  if (drag && drag.k === 'cell') { paintCells(drag.L, p); return; }
  if (drag && drag.k === 'fly') { drag.sp.push(p.x, p.y); drag.lp.push(...toLocal(drag.L, p)); dirty(); return; }
  if (drag && drag.k === 'brush') { const q = toLocal(drag.L, p); brushTo(drag.L, drag.last, q); drag.last = q; return; }
  if (!drag) { const L = selL(), k = cssK(); let cur = S.pathArm || (MO_DRAW && L && L.type === 'vector' && S.tab === 'make' && S.pen.tool !== 'move') ? 'crosshair' : 'default';
    const XH = XF() && L && L.vis && L.type !== 'fx' && !L.lock ? XForm.hit(moFrame(L), [p.x, p.y], k) : null;   // 🕹 조절 틀 위 = ⟳ · ↔ · ↕
    if (XH && XH.k !== 'move') cur = XForm.cursor(moFrame(L), XH); else if (L && S.showPath && !S.pathArm && handles(L).list.some(o => Math.hypot(o.p[0] - p.x, o.p[1] - p.y) < 11 * k)) cur = 'grab'; else if (cur === 'default' && pickLayer(p)) cur = 'move'; OVC.style.cursor = cur; return; }
  if (drag.k === 'pen') { drag.sp.push(p.x, p.y); drag.lp.push(...toLocal(drag.L, p)); dirty(); return; }
  if (drag.k === 'path') { drag.sp.push(p.x, p.y); dirty(); return; }
  if (drag.k === 'move') { moveBy(drag.L, p.x - drag.last.x, p.y - drag.last.y); drag.last = p; LIVE.forEach(f => f()); dirty(); return; }
  if (drag.k === 'xf') { const d = drag, L = d.L, F0 = d.D.F0, F = XForm.move(d.D, [p.x, p.y], { shift: e.shiftKey, min: 2 });
    if (d.D.H.k === 'rot') setProp(L, 'r', Math.round(d.r0 + F.r - F0.r));
    else { const kx = F0.w ? F.w / F0.w : 1, ky = F0.h ? F.h / F0.h : 1; if (XForm.lock !== e.shiftKey) { setProp(L, 's', Math.round(clamp(d.s0 * (d.D.H.ax === 'x' ? kx : ky), 1, 800))); L.ax = d.ax0; L.ay = d.ay0; } else { L.ax = +clamp(d.ax0 * kx, .05, 20).toFixed(3); L.ay = +clamp(d.ay0 * ky, .05, 20).toFixed(3); }
      const G = moFrame(L); moveBy(L, F0.cx - G.cx, F0.cy - G.cy); }   // 가운데는 그대로 (양쪽 똑같이)
    LIVE.forEach(f => f()); dirty(); return; }
  if (drag.k === 'h') { const L = drag.L, P = drag.P, c = Math.cos(-P.r * RAD), s = Math.sin(-P.r * RAD), dx = p.x - P.x, dy = p.y - P.y, v = [(dx * c - dy * s) / P.s, (dx * s + dy * c) / P.s], F = L.fx;
    switch (drag.h) {
      case 'emit': moveBy(L, p.x - drag.last.x, p.y - drag.last.y); drag.last = p; drag.P = pose(L, S.t); break;
      case 'dir': F.dir = Math.round(Math.atan2(v[1], v[0]) / RAD); F.spd = Math.round(clamp(Math.hypot(...v) / .5, 0, 500)); break;
      case 'grav': F.gx = Math.round(v[0] * 2); F.gy = Math.round(v[1] * 2); break;
      case 'lt': { const b = lbb(L), lt = drag.e.lt; lt.x = +clamp((p.x - b.x0) / (b.x1 - b.x0), -.3, 1.3).toFixed(3); lt.y = +clamp((p.y - b.y0) / (b.y1 - b.y0), -.3, 1.3).toFixed(3); break; }
      case 'fanA': case 'fanB': { let df = Math.atan2(v[1], v[0]) / RAD - F.dir; df = ((df + 540) % 360) - 180; F.spread = Math.round(clamp(Math.abs(df) * 2, 0, 360)); break; }
      case 'swirl': { let a = Math.atan2(v[1], v[0]) / RAD + 40; a = ((a + 540) % 360) - 180; F.swirl = Math.round(clamp(a * 3, -540, 540)); break; }
      case 'glow': { const d = Math.hypot(...v), g = L.look.glow; g.on = d > 30; g.b = Math.round(clamp((d - 24) / 1.5, 1, 60)); break; }
      case 'esz': F.esz = Math.round(clamp(Math.hypot(...v), 2, 300)); break;
      case 'att': F.ax = Math.round(v[0]); F.ay = Math.round(v[1]); break;
      case 'scale': setProp(L, 's', Math.round(clamp(drag.s0 * Math.hypot(dx, dy) / drag.d0, 1, 800))); break;
      case 'rot': setProp(L, 'r', Math.round(drag.r0 + (Math.atan2(dy, dx) - drag.a0) / RAD)); break;
    } LIVE.forEach(f => f()); dirty(); }
};
function pathToMy(L, pts, o, tf) {   // ✏️ 그린 길 → 〰 줄 (좌우 · 위아래 · 돌기) = 고칠 수 있게
  const pa = { pts }, m = L.my || newMy(); let prev = null, acc = 0; const bx = keyVal(L, 'x', 0), by = keyVal(L, 'y', 0);
  const D = S.P.dur, span = Math.max(1e-3, L.t1 - L.t0);   // 나오는 때 동안 길 끝까지 · 그 밖에는 처음 · 끝 자리에
  for (let i = 0; i < MYN; i++) { const u = clamp((i / MYN * D - L.t0) / span, 0, 1); let q = tf ? tf(u) : (o.back ? (u < .5 ? u * 2 : 2 - u * 2) : u); if (!tf) q = (EASE[o.e] || EASE.inOut)(q); const pt = pathAt(pa, q);
    m.dx[i] = +clamp(pt.x - bx, -200, 200).toFixed(1); m.dy[i] = +clamp(pt.y - by, -200, 200).toFixed(1);
    if (o.turn) { let a = pt.a / RAD + (o.back && u >= .5 ? 180 : 0); if (prev != null) { while (a - prev > 180) a -= 360; while (a - prev < -180) a += 360; } prev = a; m.rot[i] = +clamp(a, -360, 360).toFixed(1); } }
  L.my = m;
}
function recNow(R) {   // 지금 칸 (t) 에 손이 간 만큼 · 그림은 손을 그대로 따라와요 (지나친 칸도 채워요)
  const L = R.L, m = L.my, i = Math.floor(S.t / S.P.dur * MYN) % MYN, o = R.o, v = {};
  switch (S.recK) {
    case 'move': v.dx = clamp(o.dx + (R.px - R.sx), -200, 200); v.dy = clamp(o.dy + (R.py - R.sy), -200, 200); break;
    case 'rot': { let d = (Math.atan2(R.py - R.cy, R.px - R.cx) - R.a0) / RAD; d = ((d + 540) % 360) - 180; v.rot = clamp(o.rot + d, -360, 360); break; }
    case 'sc': v.sc = clamp(o.sc - (R.py - R.sy) * .6, 30, 200); break;
    case 'sq': v.sq = clamp(o.sq + (R.px - R.sx) * .25, -40, 40); break;
    case 'fp': v.fp = clamp(o.fp - Math.abs(R.px - R.sx) * 1.4, -100, 100); break;
  }
  S.recLive = { L, v }; const gap = R.lastI == null ? 0 : (i - R.lastI + MYN) % MYN;   // 같은 칸이면 그 칸만 · 건너뛴 칸은 채워요 (한 바퀴 넘게는 안 채워요)
  for (let s = gap > MYN / 2 ? 0 : gap; s >= 0; s--) { const j = (i - s + MYN) % MYN; for (const k in v) m[k][j] = +v[k].toFixed(1); R.done.add(j); }
  R.lastI = i;
}
function ltNow(R) {   // 🔦 지금 칸에 빛 자리 (층 상자 안 비율)
  const b = lbb(R.L), i = Math.floor(S.t / S.P.dur * MYN) % MYN, pth = R.e.lt.pth, fx = +clamp((R.px - b.x0) / (b.x1 - b.x0), -.3, 1.3).toFixed(3), fy = +clamp((R.py - b.y0) / (b.y1 - b.y0), -.3, 1.3).toFixed(3);
  const gap = R.lastI == null ? 0 : (i - R.lastI + MYN) % MYN; for (let s = gap > MYN / 2 ? 0 : gap; s >= 0; s--) { const j = (i - s + MYN) % MYN; pth.x[j] = fx; pth.y[j] = fy; } R.lastI = i;
}
function recSeam(R) {   // 녹화한 칸과 안 한 칸 사이를 부드럽게 (이음매 없애기)
  if (R.done.size >= MYN || !R.done.size) return; const m = R.L.my;
  R.keys.forEach(k => { const a = m[k]; for (let s = 0; s < 3; s++) for (let i = 0; i < MYN; i++) if (!R.done.has(i) || !R.done.has((i + 1) % MYN) || !R.done.has((i + MYN - 1) % MYN)) a[i] = +((a[(i + MYN - 1) % MYN] + a[i] * 2 + a[(i + 1) % MYN]) / 4).toFixed(1); });
}
function paintCells(L, p) {   // 🖌 나오는 곳 칠하기 · 🧽 지우기 (8px 칸)
  const F = L.fx, q = toLocal(L, p), cx = Math.round(q[0] / 8), cy = Math.round(q[1] / 8), r = S.fsz, set = new Set(); for (let i = 0; i < F.paint.length; i += 2) set.add(F.paint[i] + ',' + F.paint[i + 1]);
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (dx * dx + dy * dy <= r * r + .5) { const key = (cx + dx) + ',' + (cy + dy); if (S.ftool === 'erase') set.delete(key); else set.add(key); }
  F.paint = [...set].flatMap(v => v.split(',').map(Number)); if (S.ftool === 'brush') F.emit = 'paint'; else if (!F.paint.length && F.emit === 'paint') F.emit = 'point'; dirty();
}
function brushTo(L, a, b) {   // 🖌 붓 그림에 한 획
  const cv = brCv(L), x = cv.getContext('2d'), B = S.bru, P = pose(L, S.t), w = Math.max(.5, B.size / P.s); x.save(); x.lineCap = x.lineJoin = 'round'; x.lineWidth = w; x.strokeStyle = B.c;
  if (B.tool === 'erase') x.globalCompositeOperation = 'destination-out'; else if (B.soft) { x.shadowColor = B.c; x.shadowBlur = w * B.soft / 100; }
  x.beginPath(); x.moveTo(a[0] + BRS / 2, a[1] + BRS / 2); x.lineTo(b[0] + BRS / 2 + .01, b[1] + BRS / 2); x.stroke(); x.restore(); dirty();
}
OVC.onpointerup = () => {
  if (!drag) return; const d = drag; drag = null;
  if (d.k === 'lrec') { commit(); bump(); toast('🔦 빛 길을 녹화했어요'); dirty(); return; }
  if (d.k === 'rec') { S.recLive = null; recSeam(d); $('#stage').classList.remove('rec'); commit(); bump(); LIVE.forEach(f => f()); toast('✨ 녹화했어요 · 줄을 그어 다듬거나 🎒 보관함에 넣어요'); dirty(); return; }
  if (d.k === 'cell') { commit(); bump(); renderPanel(); dirty(); return; }
  if (d.k === 'fly') { let pts = chaikin(resampleLine(d.lp, 5), 2); if (pts.length >= 6) { d.L.fx.fly = pts.map(v => +v.toFixed(1)); toast('〰 알갱이가 이 길로 날아가요'); } commit(); bump(); renderPanel(); S.play = true; updCtl(); dirty(); return; }
  if (d.k === 'brush') { const L = d.L, cv = brCv(L); L.br.src = cv.toDataURL(); const o = BRC.get(L.id); o.src = L.br.src; o.bbDone = true; brBB(L, cv); commit(); bump(); dirty(); return; }
  if (d.k === 'pen') { const P = pose(d.L, S.t); let pts = resampleLine(d.lp, 2.5 / P.s); pts = chaikin(pts, S.pen.smooth); const pn = S.pen;
    d.L.vec.strokes.push({ p: pts.map(v => +v.toFixed(1)), w: +(pn.w / P.s).toFixed(2), c: pn.c, f: pn.close && pn.fillOn ? pn.fill : '', z: pn.close && pts.length > 4 }); commit(); bump(); renderPanel(); }
  else if (d.k === 'path') { const L = selL(); let pts = resampleLine(d.sp, 6); pts = chaikin(pts, 2);
    if (pts.length >= 6) { pathToMy(L, pts, S.popt); toast('✏️ 길을 줄에 적었어요 · 줄을 그어 고쳐요'); } S.pathArm = false; S.play = true; commit(); updCtl(); renderPanel(); }
  else { commit(); renderPanel(); }
  dirty();
};


// ════════ 15. 예시 (같은 부품으로 만든 것 · 열어서 뜯어봐요) ════════
const myOf = f => { const m = newMy(); for (const k in f) for (let i = 0; i < MYN; i++) m[k][i] = +f[k](i / MYN).toFixed(1); return m; };   // 예시용 (손으로 그린 줄과 같은 모양)
const ioOf = (d, f) => { const q = newIO(d); for (const k in f) for (let i = 0; i < 16; i++) q[k][i] = +f[k](i / 15).toFixed(2); return q; };   // 예시의 나타나기도 줄로
const mys = o => Object.assign(newSurf(), o);   // 예시의 표면도 같은 재료로 (뜯어보면 어떻게 만들었는지 보여요)
const SH_ = o => mys(Object.assign({ cols: ribOf(RIBQ['⬜']), one: true, bw: 36, n: 1, ang: 30, a: 85 }, o));                                                  // 반짝 지나가는 띠
const GL_ = o => mys(Object.assign({ tile: { w: 8, h: 8, d: SPR.star() }, lay: 'scatter', cnt: 24, ts: 12, cm: 'own', op: Array.from({ length: 16 }, (_, i) => +Math.max(0, Math.sin(i / 16 * TAU)).toFixed(3)) }, o));   // 뿌린 별 · 하나씩 깜빡
const HO_ = o => mys(Object.assign({ cols: ribOf(RIBQ['🌈']), bw: 50, n: 1, ang: 35, mode: 'overlay', a: 70 }, o));                                            // 무지개 띠 흐르기
const c16 = f => Array.from({ length: 16 }, (_, i) => +f(i / 15).toFixed(3));
const fadeIO = u => u < .12 ? u / .12 : u > .7 ? (1 - u) / .3 : 1;
const BEAR = ['................', '.kkk........kkk.', 'kbbbk......kbbbk', 'kbpbbkkkkkkbbpbk', '.kbbbbbbbbbbbbk.', '.kbbbbbbbbbbbbk.', 'kbbbbbbbbbbbbbbk', 'kbbbkbbbbbbkbbbk', 'kbbbkbbbbbbkbbbk', 'kbbbbbllllbbbbbk', 'kbppbllkkllbppbk', 'kbbbbbllllbbbbbk', '.kbbbbbbbbbbbbk.', '..kbbbbbbbbbbk..', '...kkkkkkkkkk...', '................'];
function mkEx(fn) { const keep = S.P; S.P = newProject(); try { fn(S.P); return S.P; } finally { S.P = keep; } }
const EXAMPLES = {   // 이름 + 그 예시 (예시 = EX_DATA · 구경하기가 만든 결과 그대로)
  heart: ['💗 하트 톡', P => Object.assign(P, JSON.parse(JSON.stringify(EX_DATA.heart)))],
  bear: ['🫧 비눗방울 곰돌이', P => Object.assign(P, JSON.parse(JSON.stringify(EX_DATA.bear)))],
  hand: ['✍️ 손글씨 하트 + 반짝 꼬리', P => Object.assign(P, JSON.parse(JSON.stringify(EX_DATA.hand)))],
  holo: ['🌈 홀로 글자 스티커', P => Object.assign(P, JSON.parse(JSON.stringify(EX_DATA.holo)))],
  snow: ['❄️ 눈 오는 밤', P => Object.assign(P, JSON.parse(JSON.stringify(EX_DATA.snow)))],
  magic: ['🔮 마법진', P => Object.assign(P, JSON.parse(JSON.stringify(EX_DATA.magic)))],
  petal: ['🌸 칠한 곳에서 바람길 따라', P => Object.assign(P, JSON.parse(JSON.stringify(EX_DATA.petal)))],
  jelly: ['🍮 젤리 물방울 (클리핑 · 복제)', P => Object.assign(P, JSON.parse(JSON.stringify(EX_DATA.jelly)))],
  mbow: ['🦋 나비 ↔ 꽃잎 (모양 → 모핑)', P => Object.assign(P, JSON.parse(JSON.stringify(EX_DATA.mbow)))],
  mstar: ['🔶 동그라미 → 마름모 → 별', P => Object.assign(P, JSON.parse(JSON.stringify(EX_DATA.mstar)))],
  mdot: ['🟡 땡땡이 ↔ 세모 넷', P => Object.assign(P, JSON.parse(JSON.stringify(EX_DATA.mdot)))],
  mpin: ['🌀 바람개비 → 꽃 → 동그라미', P => Object.assign(P, JSON.parse(JSON.stringify(EX_DATA.mpin)))],
};

// ════════ 16. 소리 · 재생 · 화면 맞추기 · 시작 ════════
let lastT = performance.now();
function tick(now) {
  if (ROOT.hidden) { lastT = now; if (MEM.cv.length || LKC.size) memFree(); requestAnimationFrame(tick); return; }   // 🎬 모션 칸이 숨어 있을 땐 쉬어요 (그림판이 느려지지 않게)
  const dt = Math.min(.1, (now - lastT) / 1000); lastT = now;
  if (S.play && S.P.layers.length && (!drag || drag.k === 'rec' || drag.k === 'lrec')) { const pt = S.t, D = S.P.dur; let t = S.t + dt;
    if (t >= D) { if (S.P.loop) t %= D; else { t = D; S.play = false; updCtl(); } }
    S.t = t; if (drag && drag.k === 'rec') recNow(drag); if (drag && drag.k === 'lrec') ltNow(drag); const f = Math.floor(S.t * FPS + 1e-6); if (drag || f !== tick.f) { tick.f = f; onTime(); } }   // 🎞 1초 15장 = 장면이 바뀔 때만 그려요 (예전 = 같은 장면을 1초에 60번)
  if (S.dirty || S.moved) { const same = !S.dirty; S.dirty = S.moved = false; try { draw(same); } catch (e) { if (!tick.err) { tick.err = 1; toast('⚠ 그리다 오류 : ' + e.message); console.warn(e); } } }   // 오류가 나도 재생은 멈추지 않아요
  requestAnimationFrame(tick);
}
/* 🧠 한 바퀴 기억 (도련 12-21 '기억하기' · 아이패드 5~23 → 60) : 재생 중 한 번 그린 장면을 두었다가 다음 바퀴엔 그대로 보여 줘요 (2초 = 30장 · 약 30MB · 모션 칸을 닫으면 버려요)
   - 고친 것이 있으면 버리고 새로 : ① dirty() 로 불렸을 때 (same = false) ② 작업 내용 글 (memSig) 이 달라졌을 때 · 녹화 중 = 쓰지 않아요
   - 새 기능이 그림을 바꾸는데 S.P 에 안 적히면 꼭 dirty() 를 불러요 (붓 칠하기처럼) */
const MEM = { cv: [], has: [], sig: '', old: false };
const playT = () => S.play ? Math.floor(S.t * FPS + 1e-6) / FPS : S.t;   // ▶ 재생 = 저장과 같게 1초 FPS 장으로 끊어서
const memSig = () => (window.moApp && moApp.postKey ? moApp.postKey() : '') + JSON.stringify(S.P, (k, v) => k[0] === '_' ? undefined : typeof v === 'string' && v.length > 400 ? v.length + v.slice(-40) : v);   // 긴 그림 글은 길이 + 끝만
function memFree() { cvFree(...MEM.cv); MEM.cv = []; MEM.has = []; MEM.sig = ''; LKC.forEach(o => cvFree(o.c, o.s2)); LKC.clear(); S.dirty = true; }
function scene(same) {
  const rec = S.recLive || (drag && /rec$/.test(drag.k)), sig = S.play && !rec ? memSig() : ''; if (!same || !sig || sig !== MEM.sig) { MEM.has = []; MEM.sig = sig; if (LKC.size > S.P.layers.length + 4) { LKC.forEach(o => cvFree(o.c, o.s2)); LKC.clear(); } }
  const f = Math.floor(S.t * FPS + 1e-6); MEM.old = !!(sig && MEM.has[f]);
  if (MEM.old) { CX.setTransform(1, 0, 0, 1, 0, 0); CX.globalAlpha = 1; CX.globalCompositeOperation = 'source-over'; CX.clearRect(0, 0, W, W); CX.drawImage(MEM.cv[f], 0, 0); return; }
  renderScene(CX, playT(), W, true); if (window.moApp && moApp.post) moApp.post(CX, CV, playT() / S.P.dur); if (!sig || !same) return;   // 🪞 post = 그림판 필터 (js/padpaint.js)
  let c = MEM.cv[f]; if (!c) { c = MEM.cv[f] = document.createElement('canvas'); c.width = c.height = W; } const x = c.getContext('2d'); x.clearRect(0, 0, W, W); x.drawImage(CV, 0, 0); MEM.has[f] = true;
}
function draw(same) { scene(same); drawOver(); $('#empty').hidden = S.P.layers.length > 0; const tp = tipNow(), te = $('#tip'); te.hidden = !tp; te.textContent = tp; }
function fit() {   // 아래 시간 막대 = 층 수만큼 (최대 320) · 무대 = 남은 자리에 꽉
  if (ROOT.classList.contains('app')) return appFit();
  const rows = S.P.layers.length; $('#bottom').style.height = Math.min(330, 52 + 64 + Math.max(1, rows) * 36 + 40) + 'px';
  const M = $('#mid'), sz = Math.floor(clamp(Math.min(M.clientWidth - 150, M.clientHeight - 40 - (M.classList.contains('hasft') && !ROOT.classList.contains('app') ? 52 : 0) - (ROOT.classList.contains('app') ? 70 : 0)), 220, 640)); const st = $('#stage'); st.style.width = st.style.height = sz + 'px'; thumbsLater();
}
function openEx(k) { loadProject(mkEx(EXAMPLES[k][1]), EXAMPLES[k][0] + ' · 층을 하나씩 눌러 뜯어봐요 (↶ 로 돌아가요)'); }   // 📂 예시 뜯어보기
function renderAll() { $('#stage').className = 'stage ' + S.P.bg; updRail(); updCtl(); renderTimeline(); renderPanel(); fit(); dirty(); }
function fits(P) {   // 지금 모양 저장본만 열어요 (모양이 다르면 읽지 않아요 · 옮기는 코드 없음)
  try { if (!Array.isArray(P.layers) || !P.dur || !P.fps) return false;
    for (const L of P.layers) { if (!TYPE_IC[L.type] || !L.look || !L.move || !L.scat || !L.keys) return false; if (L.type === 'fx' && !(L.fx && Array.isArray(L.fx.frames) && Array.isArray(L.fx.paint) && Array.isArray(L.fx.cd))) return false; }
    const keep = S.P; S.P = P; try { renderScene(poolCv('fit', 64).getContext('2d'), 0, 64, false); } finally { S.P = keep; } return true; } catch (e) { return false; }
}
// ════════ 14-1. 🎀 앱 안 = 그림판 틀 그대로 (도련 12-14) ════════
// 그림판(js/padpaint.js moSync)이 moApp.sync({W,H,lw,rw}) 로 종이 규격 · 칸 너비를 알려 줘요 → 같은 자리 · 같은 종이 비율
// 무대 속 좌표는 그대로 512 정사각 (예시 · 길 · 투어 좌표 안 바뀜) · 보이는 종이 = 그 가운데를 규격 비율로 잘라 보여요
// 종이 보기 = js/paperview.js (그림판 그림 · 곡선 · CSS · SVG 와 한 벌 · 도련 12-14 '내부 기능도 통일')
//   APPV = PaperView 보기 { W, H (종이 css 크기 = 긴 쪽 512) · base · z · px · py · rot } · #stage 가 종이 · 그 안 캔버스 = 512 정사각 (가운데 맞춤 · 넘치는 곳은 잘려요)
//   100% = 실제 크기 (그림판 view 와 같은 셈 · sw = 실제 크기 너비 px · 0 = 모르면 맞춤 기준) · 처음 · 규격이 바뀌면 = 맞춤 → 실제 크기 (화면에 들어가면)
//   판 크기가 바뀌면 (칸 끌기 · 시간 막대 접기) = 종이 크기 그대로 · 가운데 기준 (PaperView.watch)
const APPL = { items: [], pick: null, add: null, ly: false };
function lyTab(on) { if (on == null) return !!APPL.ly; APPL.ly = !!on; updRail(); if (!on) renderPanel(); }   // 🎬 모션 레이어 목록 (그림판이 알려 줘요 · moApp.list)
const APPV = { W: 512, H: 512, base: 1, z: 1, px: 0, py: 0, rot: 0, sw: 0, hand: false, fold: false, ready: false };
function APPB() { return ROOT.classList.contains('app'); }   // 앱 안이에요?
const appOff = () => ({ x: (APPV.W - W) / 2, y: (APPV.H - W) / 2 });   // 종이 안 캔버스 자리
function appPt(e) { const M = $('#mid'), r = M.getBoundingClientRect(), o = appOff(), p = PaperView.inv(APPV, e.clientX - r.left - M.clientLeft, e.clientY - r.top - M.clientTop); return { x: p.x - o.x, y: p.y - o.y }; }   // 화면 → 무대 (돌려도 맞아요)
function appScr(x, y) { const M = $('#mid'), r = M.getBoundingClientRect(), o = appOff(), q = PaperView.fwd(APPV, x + o.x, y + o.y); return [r.left + M.clientLeft + q.x, r.top + M.clientTop + q.y]; }   // 무대 → 화면
function appLayout() {
  const mid = $('#mid'), rail = ROOT.querySelector('.rail'), rt = $('#right');
  ROOT.append($('#exPop'));                                          // 예시 메뉴 = 머리줄이 숨어도 보이게
  const sel = h('select', { class: 'mlysel', 'aria-label': '그림판 레이어 그림으로' }), fill = () => { const A = window.ppMoPics ? ppMoPics() : []; sel.innerHTML = `<option value="">🗂️ 그림판 레이어 가져오기…</option>` + A.map(l => (l.how || [['pic', '그림으로']]).concat(l.how && l.how[0][0] === 'line' && selL() && selL().type === 'vector' ? [['add', '✍️ 고른 선 층에 더하기']] : []).map(([w, n]) => `<option value="${l.id}|${w}">${l.name.replace(/[<&"]/g, '')} (${l.kind}) · ${n}</option>`).join('')).join(''); sel.title = A.length ? '그림판에서 그린 것을 가져와 움직여요' : '먼저 그림 · 곡선으로 그려요'; };   // (막아 두면 눌러도 목록이 새로 안 채워져요)
  sel.onfocus = sel.onpointerdown = fill; sel._fill = fill; fill();
  const smo = h('input', { type: 'range', class: 'mlysmo', min: 0, max: 4, step: 1, value: S.pen.smooth, 'aria-label': '선 매끈하게', oninput: e => { S.pen.smooth = +e.target.value; e.target.nextElementSibling.textContent = e.target.value; } });
  sel.onchange = async () => { const [id, how] = sel.value.split('|'); sel.value = ''; if (!id || !window.ppMoShot) return; const r = await ppMoShot(id, how === 'add' ? 'line' : how); if (!r) { toast('🗂️ 그 레이어에 그린 것이 없어요'); return; }
    if (r.kind === 'line') { importLines(r, how === 'add'); return; }
    if (r.kind === 'morph') { const L = NEW.morph(r.nodes); L.name = '🔀 ' + r.name; add2(L); mpWarm(L); toast(r.nodes.length > 1 ? `🔀 모양 ${r.nodes.length}개를 모핑으로 가져왔어요 · 원래 레이어는 👁 숨겼어요` : '🔀 모양이 하나뿐이에요 · 💠 모양에서 ＋ 새 모양으로 하나 더 만들어요'); return; }   // 💠 모양 레이어 → 🔀 모핑 (12-20)
    const L = NEW.image(r.src, r.w, r.h); L.x = r.x; L.y = r.y; L.name = r.name; add2(L); toast('🗂️ 그 레이어의 지금 모습을 가져왔어요 · 원래 레이어는 👁 숨겼어요 (두 번 보이지 않게)'); };
  const card = h('div', { class: 'railc mcard' }, h('h4', {}, '🗂️ 그림판 그림 가져오기'), h('div', { class: 'row' }, sel), h('label', { class: 'row mlysm' }, '✍️ 선 매끈하게', smo, h('b', {}, String(S.pen.smooth))));   // 🎨 그림 · ✒️ 곡선으로 그린 그림을 모션으로 (CSS · SVG 의 '그림판 레이어 그림으로' 와 같아요 · 도련 12-16 · 예전 📂 모션 파일 열기는 지웠어요)
  rail.prepend(card); rail.append($('#ftools'));
  const cc = h('div', { class: 'ccol' }); mid.before(cc); cc.append(mid, $('#bottom'));
  const mv = h('div', { class: 'mview', id: 'mview' }); mv.innerHTML = PaperView.viewBar('mvZ', '도트 그림 : 왼쪽 · 오른쪽에 같이 그려져요');   // 보기 막대 = 그림판과 같은 단추 한 벌 (PaperView.viewBar)
  mv.insertAdjacentHTML('beforeend', '<button type="button" data-v="path" title="✋ 선택 = 조절 틀 (모서리 돌리기 · 변 늘이기) · 길 · 손잡이">✋ 선택</button>');   // 🎬 모션만 있는 단추 하나 (무대 오른쪽 도구 칸에서 옮겨 왔어요 · 12-15)
  mv.onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; if (b.dataset.v === 'path') { S.showPath = !S.showPath; updRail(); dirty(); return; } appView(b.dataset.v); }; mid.append(mv);
  const fb = h('button', { class: 'tlfold', title: '시간 막대 접기 · 펴기', onclick: () => { APPV.fold = !APPV.fold; appFit(); } }, '▾ 접기'); $('#bottom').append(fb);
  const rc = h('div', { class: 'rcol' }), tw = h('div', { class: 'rtabw' }); rt.before(rc); tw.append($('#steps'), rt);
  rc.append(tw); rt.after(h('div', { class: 'mlyhost', id: 'moLyHost' }));   // 🗂️ 오른쪽 위 = 그림판 레이어 카드가 여기로 와요 (그림 · 곡선 · CSS · SVG 와 같은 자리 · 같은 카드 하나 · 도련 12-15 · 1825) · 그 아래 = 모션 그리기 · 입히기 · 움직이기   // 💾 임시보관 · ✅ 도안완료 = 그림판 단추 그대로 (모션 판 위에 떠요 · 그 자리 = --endh 만큼 비워요 · 12-14 하나로 2단계)
  PaperView.attach(mid, { V: () => APPV, apply: appView0, hand: () => APPV.hand, skip: '.mview, .toolc, .menu, .float',
    cancel: () => { if (drag) { drag = null; $('#stage').classList.remove('rec'); dirty(); } } });   // 🖱 휠 · 가운데 단추 · ✋ · 👆👆 (그림판과 한 벌)
  PaperView.watch(mid, { V: () => APPV, apply: appView0, first: appInit });
  addEventListener('resize', () => fit());
}
const appExt = () => { const f = APPV.fr || [0, 0, 1, 1]; return [APPV.W * f[2], APPV.H * f[3], f]; };   // 보이는 종이 한 장 크기 (상자 px)
function appPlace(k) {                                                         // 종이 한 장을 판 가운데에 (배율 k · 없으면 맞춤) = 그림판 fit · realSize 와 같은 자리
  const M = $('#mid'), w = M.clientWidth, h = M.clientHeight, hh = h, [VW, VH, f] = appExt(); APPV.base = Math.min((w - 30) / VW, (hh - 30) / VH); if (!k) k = APPV.base;
  APPV.bw = w; APPV.bh = h; APPV.rot = 0; APPV.z = k / APPV.base; APPV.px = (w - VW * k) / 2 + f[0] * APPV.W * k; APPV.py = (hh - VH * k) / 2 + f[1] * APPV.H * k;
}
const appPc = () => { const f = APPV.fr || [0, 0, 1, 1]; return [f[2] * APPV.W, (-f[0] + f[2] / 2) * APPV.W, (-f[1] + f[3] / 2) * APPV.H]; };   // 종이 한 장 = [너비, 가운데 x, y] (무대 칸)
function appTake() {                                                           // 🤝 그림판과 같은 보기 하나 (PaperView.SH) 대로 놓기 · ✋ ▦ ⇋ 도
  const M = $('#mid'), w = M.clientWidth, h = M.clientHeight; if (!w || !h || !APPV.fr) return false; const H = PaperView.SH;
  APPV.hand = H.hand; S.grid = H.grid; S.pix.mirror = H.sym;
  const [VW, VH] = appExt(); APPV.base = Math.min((w - 30) / VW, (h - 30) / VH); const [pw, cx, cy] = appPc();
  if (!PaperView.take(APPV, pw, cx, cy, w, h)) return false; APPV.ready = true; appView0(); updRail(); dirty(); return true;
}
function appInit() {                                                           // 처음 · 규격이 바뀌면 = 그림판과 같은 보기 (없으면 맞춤 → 실제 크기 · 그림판 fit + realSize(true) 와 같게)
  if (appTake()) return;
  const M = $('#mid'), w = M.clientWidth, h = M.clientHeight; if (!w || !h) return; APPV.ready = true;
  const [VW, VH] = appExt(), k = APPV.sw > 0 ? APPV.sw / APPV.W : 0; appPlace(k && VW * k <= w - 20 && VH * k <= h - 20 ? k : 0); appView0();
}
function appView(v) {                                                          // 보기 막대 (그림판 onView 와 같은 일)
  const M = $('#mid'), w = M.clientWidth, h = M.clientHeight;
  if (v === 'in' || v === 'out') PaperView.zoomAt(APPV, v === 'in' ? 1.25 : 1 / 1.25, null, null, w, h);
  if (v === 'fit') appPlace(0);
  if (v === 'real') { const k = APPV.sw > 0 ? APPV.sw / APPV.W : 0, [VW, VH] = appExt(); if (!k) toast('📏 이 종이는 실제 크기를 몰라요'); else { if (VW * k > w - 20 || VH * k > h - 20) toast('📏 실제 크기는 화면보다 커요 · 손바닥으로 옮겨 보세요'); appPlace(k); } }
  if (v === 'hand') APPV.hand = !APPV.hand;
  if (v === 'grid') { S.grid = !S.grid; updRail(); dirty(); }
  if (v === 'sym') { S.pix.mirror = !S.pix.mirror; toast(S.pix.mirror ? '⇋ 대칭 : 왼쪽 · 오른쪽에 같이 그려져요 (도트 그림)' : '대칭 끔'); renderPanel(); }
  { const H = PaperView.SH; H.hand = !!APPV.hand; H.grid = !!S.grid; H.sym = !!S.pix.mirror; }   // 🤝 그림판과 같은 켜짐
  appView0();
}
function appView0() {                                                          // 종이 자리 · 확대 · 돌림을 화면에 (그림판 view 와 같은 셈)
  const st = $('#stage'), o = appOff(); if (!st) return;
  Object.assign(st.style, { width: APPV.W + 'px', height: APPV.H + 'px', transform: PaperView.css(APPV) });
  let mp = $('#moPaper'); if (!mp) { mp = h('div', { class: 'mopaper', id: 'moPaper' }); st.before(mp); }   // 🧻 종이 한 장 (그림판과 같은 종이 · 상자 밖까지) · 모션 = 점선 상자 안
  const f = APPV.fr; mp.hidden = !f; ROOT.classList.toggle('mo-sheet', !!f); if (f) Object.assign(mp.style, { width: APPV.W * f[2] + 'px', height: APPV.H * f[3] + 'px', transform: PaperView.css(APPV) + ` translate(${-f[0] * APPV.W}px, ${-f[1] * APPV.H}px)` });
  for (const c of st.querySelectorAll('canvas')) Object.assign(c.style, { width: W + 'px', height: W + 'px', left: o.x + 'px', top: o.y + 'px' });
  const k = PaperView.K(APPV), kr = APPV.sw > 0 ? APPV.sw / APPV.W : 0, z = $('#mvZ'); if (z) { z.textContent = Math.round((kr ? k / kr : APPV.z) * 100) + '%'; z.title = kr ? '100% = 실제 크기' : '100% = 맞춤'; }
  ROOT.querySelectorAll('#mview [data-v]').forEach(b => b.classList.toggle('on', (b.dataset.v === 'hand' && APPV.hand) || (b.dataset.v === 'grid' && !!S.grid) || (b.dataset.v === 'sym' && !!S.pix.mirror)));
  $('#mid').classList.toggle('panon', APPV.hand); thumbsLater();
  { const pb = $('#mview [data-v="path"]'); if (pb) pb.classList.toggle('on', !!S.showPath); }   // 〰 길 · 손잡이 켜짐
  if (APPV.fr && APPV.ready && !ROOT.hidden && !APPV.wait) { const M = $('#mid'), [pw, cx, cy] = appPc(); PaperView.share(APPV, pw, cx, cy, M.clientWidth, M.clientHeight); }   // 🤝 그림판과 같은 보기 하나
}
function appFit() {                                                            // 시간 막대 높이 · 보기 다시 그리기 (종이 크기는 그대로)
  const B = $('#bottom'), rows = S.P.layers.length;
  B.classList.toggle('fold', APPV.fold); const fb = B.querySelector('.tlfold'); if (fb) fb.textContent = APPV.fold ? '▴ 시간 막대' : '▾ 접기';
  B.style.height = APPV.fold ? '60px' : Math.min(300, 52 + 64 + Math.max(1, rows) * 36 + 30) + 'px';
  if (!APPV.ready) appInit(); else appView0();
}
/* 🪶 모션 → 가벼운 SVG (도련 12-21 '모든 데이터는 사용자 구글드라이브에 저장 · 용량을 작게') : 🔀 모핑 · ✏️ 선 그림 · 🌈 멈춘 그라데이션 = 길 (path) + 움직임 글 · 나머지 = 🖼 그림 한 장 + 움직임 글 (spBake)
   - 한 층이라도 안 되는 것이 있으면 null (= 모두 장면 띠로) : 표면 효과 · 클리핑 · 섞는 법 · 필터 키프레임 · 꼬리 있는 알갱이 · 효과가 있는 그려짐 · 모핑의 효과 · 모양 그라데이션
   - 움직임 = 1초 15장 끊어서 (CSS @keyframes step-end · 모핑 길 = SMIL discrete) · 장면 띠와 같은 장면
   - o.r = 하얀 테두리 두께 (모션 세상 px) · o.c 색 → edge (맨 아래에 까는 테두리) · o.still = 그 장면 하나만 (맞는지 견줄 때) → { css, defs, art, edge, n } */
/* 🖼 그림 한 장 + 움직임 글 (도련 12-21) : 옮기기 · 돌리기 · 크기 · 진하기만 바뀌는 것 = 겉모습을 한 장만 굽고 자리는 장면마다 글로 (모션과 같은 계산 · 브라우저가 중간을 만들지 않아요)
   - 층 하나 = 조각 하나 · ✨ 알갱이 · 복제 = 조각 여럿 (장면마다 보이는 것을 차례로 자리에 앉혀요 = 요소 수가 적어요)
   - 테두리 · 그림자 · 빛은 크기가 바뀌어도 두께가 그대로 → 크기를 몇 단계로 나눠서 단계마다 한 장 (SPL 배씩)
   - 안 되는 것 : 모핑 (따로) · 표면 효과 · 클리핑 · 섞는 법 · 그려짐 · 필터 키프레임 · 도트로 바꾸기 (칸 크기) · 꼬리 있는 알갱이 */
const SPL = 1.22, spOk = L => { const k = L.look, F = L.flt || {}, dr = q => q && q.dr && q.dr.some(v => v !== 100); return ['pixel', 'image', 'brush', 'text', 'vector', 'grad', 'fx'].includes(L.type) && !(L.type === 'grad' && L.gr.n) && !(L.type === 'fx' && L.fx.trail > 0) && !L.clip && (!k.blend || k.blend === 'source-over') && !k.fx.some(e => !e.off) && !['draw', ...Object.keys(FKP)].some(q => (L.keys[q] || []).length) && !(F.px >= 2) && !dr(L.move.ein) && !dr(L.move.eout); };
function spInst(L, t, P) {   // 한 장면에 보이는 조각들 [{ c 그림 이름, x, y, r, sx, sy, o }]
  if (L.type === 'fx') { const F = L.fx, nf = F.frames.length; return fxParticles(L, t).filter(q => q.a > .005 && q.z > .01).map(q => { const lay = F.shape === 'layer', fi = lay ? 0 : Math.min(nf - 1, Math.floor(frac(Math.min(q.u, .9999) * Math.max(1, F.fcyc)) * nf)); return { c: lay ? 'l' : fi + '_' + (F.tint ? Math.min(15, Math.floor(q.u * 16)) : 0), x: q.x, y: q.y, r: q.r, sx: q.z, sy: q.z, o: q.a * P.o }; }); }
  const sc = L.scat, one = (Q, dx, dy, f, rr) => ({ c: 'L', x: Q.x + dx, y: Q.y + dy, r: Q.r + rr, sx: Q.s * Q.sx * f, sy: Q.s * Q.sy * f, o: Q.o }); if (!(sc && sc.n > 1)) return P.o > 0 && P.s > 0 ? [one(P, 0, 0, 1, 0)] : [];
  return Array.from({ length: sc.n }, (_, i) => { const Q = sc.desync ? pose(L, (t + hash(sc.seed, i + 50) * S.P.dur) % S.P.dur) : P; return one(Q, (hash(sc.seed, i) - .5) * sc.w, (hash(sc.seed + 1, i) - .5) * sc.h, lerp(sc.s0, sc.s1, hash(sc.seed + 2, i)) / 100, (hash(sc.seed + 3, i) - .5) * 2 * sc.rot); }).filter(q => q.o > 0 && Math.abs(q.sx) > 0);
}
function spSrc(L, c) {   // 조각 그림 → { w, h (가운데에서 먼 쪽), draw }
  if (L.type !== 'fx') { const b = cbox(L); return { w: Math.max(Math.abs(b.x0), b.x1), h: Math.max(Math.abs(b.y0), b.y1), draw: x => drawContent(x, L, { dr: 1, t: 0 }) }; }
  if (c === 'l') { const q = S.P.layers.find(l => l.id === L.fx.src && l.type !== 'fx'); return q && { w: 45, h: 45, draw: x => { x.drawImage(contentCv(q), 0, 0, 256, 256, -44.8, -44.8, 89.6, 89.6); } }; }
  const [fi, ti] = c.split('_').map(Number), G = L.fx.frames[fi], w = G.w * 1.5, h = G.h * 1.5; return { w, h, draw: x => { x.imageSmoothingEnabled = false; x.drawImage(sprCache(L.fx)[fi][ti], -w, -h, w * 2, h * 2); } };
}
function spBake(L, c, bx, by, o, plain) {   // 겉모습 한 장 : m 그림 · s 그림자 · e · se 하얀 테두리
  const q = spSrc(L, c), lk = L.look, F = L.flt || {}, r = plain ? 0 : o.r || 0; if (!q) return null;
  const hw = q.w * bx, hh = q.h * by, pad = (lk.outline.on ? lk.outline.w : 0) + Math.max(lk.glow.on ? lk.glow.b * 3 : 0, lk.shadow.on ? lk.shadow.b * 3 + Math.max(Math.abs(lk.shadow.x), Math.abs(lk.shadow.y)) : 0) + (F.bl || 0) * 3 + r + 3, k = Math.min(o.q || 3, (o.max || 400) / (2 * Math.max(hw, hh, 1))), n = Math.ceil((Math.max(hw, hh) + pad) * 2 * k); if (n > 2048) return null;
  const off = v => Object.assign({}, v, { on: false }), cv = () => { const d = document.createElement('canvas'); d.width = d.height = n; return d; }, P1 = { gl: baseOf(L, 'gl'), bl: baseOf(L, 'bl'), br: baseOf(L, 'br'), sa: baseOf(L, 'sa'), hu: baseOf(L, 'hu') };
  const mk = look => { const d = cv(), x = d.getContext('2d'); x.setTransform(bx * k, 0, 0, by * k, n / 2, n / 2); q.draw(x); x.setTransform(1, 0, 0, 1, 0, 0); finishLook(d, { look: Object.assign({}, lk, look) }, k, P1); return d; }, flt = d => { const g = cv(); cvFx(g.getContext('2d'), d, fltOf(P1, k)); return g; };
  const put = d => { const a = d.getContext('2d').getImageData(0, 0, n, n).data; let X0 = n, Y0 = n, X1 = -1, Y1 = -1; for (let i = 3, j = 0; i < a.length; i += 4, j++) if (a[i] > 2) { const X = j % n, Y = (j / n) | 0; if (X < X0) X0 = X; if (X > X1) X1 = X; if (Y < Y0) Y0 = Y; if (Y > Y1) Y1 = Y; } if (X1 < 0) return null; X0 = Math.max(0, X0 - 1); Y0 = Math.max(0, Y0 - 1); X1 = Math.min(n - 1, X1 + 1); Y1 = Math.min(n - 1, Y1 + 1); const w = X1 - X0 + 1, h = Y1 - Y0 + 1, e = document.createElement('canvas'); e.width = w; e.height = h; e.getContext('2d').drawImage(d, -X0, -Y0); return { x: (X0 - n / 2) / k, y: (Y0 - n / 2) / k, w: w / k, h: h / k, u: o.pic(e) }; };
  const sha = () => { const g = mk({ shadow: off(lk.shadow), glow: off(lk.glow) }), d = cv(); cvFx(d.getContext('2d'), tintCv(g, lk.shadow.c, lk.shadow.a / 100), { bl: lk.shadow.b * k }); return flt(d); };
  const out = { bx, by }, m = flt(mk({ shadow: off(lk.shadow) }));
  if (o.only === 'one') { const a = cv(), x = a.getContext('2d'); if (lk.shadow.on) x.drawImage(sha(), lk.shadow.x * k, lk.shadow.y * k); x.drawImage(m, 0, 0); const z = cv(), y = z.getContext('2d'); y.drawImage(o.edge(a, n, r, k), 0, 0); y.drawImage(a, 0, 0); out.m = put(z); return out; }   // 보이는 그대로 한 장
  if (o.only !== 'e') out.m = put(m); if (r) { out.e = put(o.edge(m, n, r, k)); const a = m.getContext('2d').getImageData(0, 0, n, n).data; let v = 1; for (let i = 3; i < a.length; i += 4) if (a[i] > v) v = a[i]; out.lo = 8.5 / v; }   // lo = 이보다 옅으면 테두리가 없어요 (edgeOf 와 같은 잣대)
  if (lk.shadow.on) { const s3 = sha(); out.s = put(s3); if (r) out.se = put(o.edge(s3, n, r, k)); }
  return out;
}
/* 조각들 → 자리 (slot) : 같은 그림 · 같은 크기 단계끼리 장면마다 0 · 1 · 2 … 번 자리에 앉혀요 → [{ c, bx, by, at: 장면마다 조각 또는 null }] */
function spSlots(I, step) {
  const G = new Map(), lv = v => step ? Math.round(Math.log(Math.max(.01, Math.abs(v))) / Math.log(SPL)) : 0;
  I.forEach((list, f) => { const cnt = new Map(); list.forEach(q => { const key = q.c + '|' + lv(q.sx) + '|' + lv(q.sy); let g = G.get(key); if (!g) G.set(key, g = { key, c: q.c, bx: .01, by: .01, at: [] }); g.bx = Math.max(g.bx, Math.abs(q.sx)); g.by = Math.max(g.by, Math.abs(q.sy)); const j = cnt.get(key) || 0; cnt.set(key, j + 1); (g.at[j] || (g.at[j] = Array(I.length).fill(null)))[f] = q; }); });
  return [...G.values()];
}
function vecOut(p, o) {
  let P = null; try { P = typeof p === 'string' ? JSON.parse(p) : p; } catch (e) { } if (!P || !P.layers) return null; const vis = P.layers.filter(L => L.vis); if (!vis.length) return null;
  const no = L => { if (L.scat && L.scat.n > 1) return true; const k = L.look, F = L.flt || {}; return !['vector', 'morph', 'grad'].includes(L.type) || L.clip || (k.blend && k.blend !== 'source-over') || k.shadow.on || k.glow.on || k.fx.some(e => !e.off) || (L.scat && L.scat.n > 1) || Object.keys(FKP).some(q => (L.keys[q] || []).length || (F[q] != null && F[q] !== FKP[q][1])) || (L.type === 'grad' && L.gr.n) || (L.type === 'morph' && (!window.ShapeKit || !L.mp || !L.mp.nodes.length || L.mp.nodes.some(n => n.sh.gr))) || (L.type === 'vector' && !L.vec.strokes.length); };
  const SP = new Set(vis.filter(no));   // 🖼 길로 못 쓰는 층
  if (SP.size && !(o.pic && [...SP].every(spOk))) return null;
  const keep = S.P; S.P = P; try {
    const D = P.dur, N = Math.max(1, Math.round(D * FPS)), T = i => i / FPS, st = o.still, mid = Math.floor(N * .55), at = st == null ? mid : st, css = [], defs = [], pre = o.id || 'v'; let uid = 0, edge = '', art = '';
    const id = () => pre + (uid++).toString(36), n1 = v => +(+v).toFixed(1), n2 = v => +(+v).toFixed(2), n3 = v => +(+v).toFixed(3), all = f => Array.from({ length: N }, (_, i) => f(i)), one = v => v.every(q => q === v[0]);
    const KF = new Map(), kf = (prop, v) => { if (st != null || one(v)) return { st: `${prop}:${v[at]}` }; let s = '', l = null; v.forEach((q, i) => { if (q !== l) s += `${n2(100 * i / N)}%{${prop}:${q}}`; l = q; }); const body = `${s}to{${prop}:${l}}`; let k = KF.get(body); if (!k) { k = id(); KF.set(body, k); css.push(`@keyframes ${k}{${body}}`); } return { an: `${k} ${n3(D)}s step-end infinite`, st: `${prop}:${v[at]}` }; };   // 기본 모습 = 가운데 장면 (첫 장면이 비어도 떼는 창 · 미리보기에 보여요)
    const sty = (...a) => { a = a.filter(Boolean); const s = a.map(k => k.st), n = a.filter(k => k.an).map(k => k.an); if (n.length) s.push('animation:' + n.join(',')); return s.length ? ` style="${s.join(';')}"` : ''; };
    const smil = (attr, v) => { if (st != null || one(v)) return ''; const V = [], K = []; let l = null; v.forEach((q, i) => { if (q !== l) { V.push(q); K.push(+(i / N).toFixed(4)); } l = q; }); return `<animate attributeName="${attr}" dur="${n3(D)}s" repeatCount="indefinite" calcMode="discrete" keyTimes="${K.join(';')}" values="${V.join(';')}"/>`; };
    const pen = () => { let s = '', X = 0, Y = 0; const q = v => Math.round(v * 10), w = v => (v / 10) + ''; return { m(x, y) { X = q(x); Y = q(y); s += `M${w(X)} ${w(Y)}`; }, l(x, y) { const a = q(x), b = q(y); if (a !== X || b !== Y) s += `l${w(a - X)} ${w(b - Y)}`; X = a; Y = b; }, c(x1, y1, x, y) { const a = q(x), b = q(y); s += `q${w(q(x1) - X)} ${w(q(y1) - Y)} ${w(a - X)} ${w(b - Y)}`; X = a; Y = b; }, z(x, y) { s += 'z'; X = q(x); Y = q(y); }, get d() { return s.replace(/ -/g, '-').replace(/(^|[^\d])0\./g, '$1.'); } }; };   // 앞 점에서 얼마나 (글이 짧아요)
    const strokeD = s => { const g = pen(), p = s.p, m = p.length / 2; g.m(p[0], p[1]); if (m < 2) { g.l(p[0] + .1, p[1]); return g.d; } if (m === 2) g.l(p[2], p[3]); else { for (let i = 1; i < m - 1; i++) g.c(p[i * 2], p[i * 2 + 1], (p[i * 2] + p[i * 2 + 2]) / 2, (p[i * 2 + 1] + p[i * 2 + 3]) / 2); g.l(p[m * 2 - 2], p[m * 2 - 1]); if (s.z) g.z(p[0], p[1]); } return g.d; };
    const MD = new Map(), morphD = (A, B, k) => { const key = JSON.stringify([A.sh, B.sh]) + k; if (MD.has(key)) return MD.get(key); const K = window.ShapeKit, u = k / MPN, FA = mpField(A.sh), FB = mpField(B.sh), F = u <= 0 ? FA : u >= 1 ? FB : (x, y) => FA(x, y) * (1 - u) + FB(x, y) * u, g = pen(); K.loops(F, -230, -230, 230, 230, 2.6).forEach(l => { l.forEach((q, i) => i ? g.l(q[0], q[1]) : g.m(q[0], q[1])); if (l.length) g.z(l[0][0], l[0][1]); }); MD.set(key, g.d); return g.d; };   // = mpFrame 과 같은 길
    const RJ = ' stroke-linecap="round" stroke-linejoin="round"';
    for (const L of vis) {
      const PS = all(i => pose(L, T(i))), on = all(i => T(i) >= L.t0 - 1e-6 && T(i) <= L.t1 + 1e-6 && PS[i].o > 0 && PS[i].s > 0), ow = L.look.outline.on ? L.look.outline.w : 0, oc = L.look.outline.c, r = o.r || 0;
      if (!SP.has(L) && (ow || r) && PS.some((p, i) => on[i] && (p.s < .05 || Math.abs(p.sx / (p.sy || 1e-6)) > 1.15 || Math.abs(p.sx / (p.sy || 1e-6)) < .87))) { if (o.pic && spOk(L)) SP.add(L); else return null; }   // 찌그러지면 길로 그린 테두리도 찌그러져요 → 그림 한 장 (단계마다) · 모핑 = 장면 띠로
      if (SP.has(L)) {   // 🖼 그림 한 장 + 움직임 글
        const I = PS.map((p, i) => T(i) < L.t0 - 1e-6 || T(i) > L.t1 + 1e-6 ? [] : spInst(L, T(i), p)); if (!I.some(q => q.length)) continue; const F = L.flt || {}, lk = L.look, deco = lk.outline.on || lk.shadow.on || lk.glow.on || F.bl > 0, C = o.cache || (o.cache = new Map());
        const mg = !!(r && o.merge && vis.length === 1 && L.type !== 'fx' && I.every(q => q.length < 2) && (!lk.shadow.on || I.every(q => q.every(v => Math.abs(v.r) < .05))));   // 🏷️ 그림 하나 = 하얀 테두리까지 입힌 모습 그대로 한 장 (도련 12-21 '흰테두리도 결국은 그림') · 커지면 테두리도 같이 커져요 · 여럿이 따로 움직이면 = 테두리를 맨 아래에 따로 (위 그림의 테두리가 아래 그림을 가려서)
        const A = spSlots(I, deco), E = mg ? [] : r ? deco ? A : spSlots(I, true) : [], n = q => q.reduce((v, g) => v + g.at.length, 0); if ((deco && A.length > 8) || n(A) + n(E) > 160 || I.reduce((v, q) => v + q.length, 0) > 2400) return null;   // 너무 많으면 느려요 → 장면 띠로
        const bk = (g, e) => { if (mg) e = 3; const key = L.id + (e ? 'e' : 'a') + g.key; if (!C.has(key)) C.set(key, spBake(L, g.c, g.bx, g.by, e > 1 ? Object.assign({}, o, { only: e === 2 ? 'e' : 'one' }) : o, !e)); return C.get(key); };
        const im = b => `<image x="${n1(b.x)}" y="${n1(b.y)}" width="${n1(b.w)}" height="${n1(b.h)}" href="${b.u}"/>`, SH = lk.shadow;
        const tf2 = (g, at, dx, dy) => { let l = at.find(Boolean); return kf('transform', at.map(q => { l = q || l; const a = n3(l.sx / g.bx), c = n3(l.sy / g.by), w = n1(l.r % 360); return `translate(${n1(l.x + dx)}px,${n1(l.y + dy)}px)${w ? `rotate(${w}deg)` : ''}${a === 1 && c === 1 ? '' : a === c ? `scale(${a})` : `scale(${a},${c})`}`.replace(/([(,-])0\./g, '$1.'); })); }, vis2 = (at, f) => { const v = at.map(q => q && f(q) ? 'visible' : 'hidden'); return v.every(q => q === 'visible') ? null : kf('visibility', v); };
        for (const g of E) { const b = bk(g, deco ? 1 : 2); if (!b) return null; for (const at of g.at) edge += (b.se ? `<g${sty(tf2(g, at, SH.x, SH.y), vis2(at, q => q.o > .03))}>${im(b.se)}</g>` : '') + (b.e ? `<g${sty(tf2(g, at, 0, 0), vis2(at, q => q.o > b.lo))}>${im(b.e)}</g>` : ''); }
        for (const g of A) { const b = bk(g, r && deco ? 1 : 0); if (!b) return null; if (!b.m) continue; for (const at of g.at) { const op = at.map(q => q ? n2(clamp(q.o, 0, 1)) : 0), oo = one(op) && op[0] === 1 ? null : kf('opacity', op); art += b.s ? `<g${sty(oo)}><g${sty(tf2(g, at, SH.x, SH.y))}>${im(b.s)}</g><g${sty(tf2(g, at, 0, 0))}>${im(b.m)}</g></g>` : `<g${sty(tf2(g, at, 0, 0), oo)}>${im(b.m)}</g>`; } }
        continue;
      }
      const wide = q => all(i => n1(2 * q / Math.max(.05, PS[i].s * Math.sqrt(Math.abs(PS[i].sx * PS[i].sy)))));   // 크기가 바뀌어도 테두리 두께는 그대로
      const body = (q, col) => { const W2 = q ? wide(q) : null, sw = w => W2 ? kf('stroke-width', W2.map(v => n1(v + w))) : { st: `stroke-width:${n1(w)}` };   // q = 두껍게 (테두리) · 색 하나로
        if (L.type === 'grad') { const G = L.gr, w = G.w, h = G.h; let f = col; if (!q) { const k = id(), sp = Array.from({ length: 13 }, (_, i) => `<stop offset="${n3(i / 12)}" stop-color="${rampAt(G.cols, i / 12)}"/>`).join(''), a = G.ang * RAD, R = (Math.abs(Math.cos(a)) * w + Math.abs(Math.sin(a)) * h) / 2; defs.push(G.kind === 'radial' ? `<radialGradient id="${k}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="${Math.max(w, h) / 2}">${sp}</radialGradient>` : `<linearGradient id="${k}" gradientUnits="userSpaceOnUse" x1="${n1(-Math.cos(a) * R)}" y1="${n1(-Math.sin(a) * R)}" x2="${n1(Math.cos(a) * R)}" y2="${n1(Math.sin(a) * R)}">${sp}</linearGradient>`); f = `url(#${k})`; } return `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${Math.min(G.r, w / 2, h / 2)}" fill="${f}"${q ? ` stroke="${col}"${RJ}` + sty(sw(0)) : ''}/>`; }
        if (L.type === 'morph') { const M = all(i => { const [A, B, k] = L.mp.nodes.length < 2 ? [L.mp.nodes[0], L.mp.nodes[0], 0] : mpAt(L, T(i)), u = k / MPN, fl = n => n.sh.fl || 'fill', lc = n => n.sh.lc || mpDark(n.sh.c); return { d: morphD(A, B, k), c: mpMix(A.sh.c, B.sh.c, u), fa: n2((1 - u) * (fl(A) !== 'line') + u * (fl(B) !== 'line')), la: n2((1 - u) * (fl(A) !== 'fill') + u * (fl(B) !== 'fill')), lc: mpMix(lc(A), lc(B), u), lw: n2((A.sh.lw || 2) * (1 - u) + (B.sh.lw || 2) * u) }; }), F = M.some(m => m.fa > .01), Ln = M.some(m => m.la > .01), d = M.map(m => m.d), an = smil('d', d);
          if (q) return `<path d="${d[at]}" fill="${F ? col : 'none'}" stroke="${col}"${RJ}${sty(kf('stroke-width', M.map((m, i) => n1(W2[i] + (m.la > .01 ? m.lw : 0)))))}>${an}</path>`;
          return (F ? `<path d="${d[at]}" fill="${M[at].c}"${sty(one(M.map(m => m.fa)) && M[0].fa === 1 ? null : kf('fill-opacity', M.map(m => m.fa)))}>${an}${smil('fill', M.map(m => m.c))}</path>` : '') + (Ln ? `<path d="${d[at]}" fill="none" stroke="${M[at].lc}"${RJ}${sty(kf('stroke-width', M.map(m => m.lw)), kf('stroke-opacity', M.map(m => m.la)))}>${an}${smil('stroke', M.map(m => m.lc))}</path>` : ''); }
        const ST = L.vec.strokes, len = ST.map(s => { const c = strokeLen(s); return c[c.length - 1] || .01; }), tot = len.reduce((a, b) => a + b, 0) || 1; let run = 0;
        return ST.map((s, i) => { const from = run; run += len[i]; const f = PS.map(p => clamp(L.vec.seq ? (p.dr * tot - from) / len[i] : p.dr, 0, 1)), d = strokeD(s), full = f.every(v => v >= 1), hid = f.some(v => v <= 0) ? kf('visibility', f.map(v => v > 0 ? 'visible' : 'hidden')) : null, fo = f.map(v => n2(clamp((v - .8) / .2, 0, 1))); let R = '';
          if (s.f && s.z && s.p.length > 4) R += `<path d="${d}" fill="${q ? col : s.f}"${q ? ` stroke="${col}"${RJ}` : ''}${sty(q ? sw(0) : null, full ? null : q ? kf('visibility', fo.map(v => v > .03 ? 'visible' : 'hidden')) : kf('fill-opacity', fo))}/>`;
          if (s.w > 0 || q) R += `<path d="${d}" fill="none" stroke="${q ? col : s.c}"${RJ}${full ? '' : ' pathLength="1" stroke-dasharray="1 1"'}${sty(sw(s.w), full ? null : kf('stroke-dashoffset', f.map(v => n3(1 - v))), hid)}/>`; return R; }).join(''); };
      const tf = kf('transform', PS.map(p => `translate(${n1(p.x)}px,${n1(p.y)}px) rotate(${n1(p.r)}deg) scale(${n3(p.s * p.sx)},${n3(p.s * p.sy)})`)), sh = f => { const v = PS.map((p, i) => on[i] && f(p) ? 'visible' : 'hidden'); return v.every(q => q === 'visible') ? null : kf('visibility', v); };
      if (r) edge += `<g${sty(tf, sh(p => p.o > .03))}>${body(r + ow, o.c || '#fff')}</g>`;
      const op = PS.map(p => n2(clamp(p.o, 0, 1))); art += `<g${sty(one(op) && op[0] === 1 ? null : kf('opacity', op), sh(() => true))}><g${sty(tf)}>${ow ? body(ow, oc) : ''}${body(0)}</g></g>`;
    }
    return { css: css.join(''), defs: defs.join(''), art, edge, n: N, dur: D };
  } finally { S.P = keep; }
}
window.moApp = {                                                               // 그림판 위 막대 → 모션
  morph(nodes) { const L = NEW.morph(nodes); add2(L); mpWarm(L); },   // 🔀 💠 모양 → 모핑 층 (js/padpaint.js 모핑으로 보내기)
  // 🧵 종이 = 그림판 종이 레이어 그림 그대로 (paper · pop) · 칸 너비 = 그림판 칸 (lw · rw)
  // ws = 상자가 모션 세상 몇 칸 (그림판 모션 레이어 · 크기는 종이 기준 그대로 · 1829)
  sync(o) { const r = ROOT.style; if ('paper' in o && o.paper !== APPV.paper) { APPV.paper = o.paper; r.setProperty('--paper', o.paper ? `url("${o.paper}")` : 'none'); r.setProperty('--paper-op', o.pop == null ? 1 : o.pop); }
    if (o.endh != null) r.setProperty('--endh', o.endh + 'px');
    if (o.lw) r.setProperty('--lw', o.lw + 'px'); if (o.rw) r.setProperty('--rw', o.rw + 'px');
    let re = false; if (o.W > 0 && o.H > 0) { const m = Math.max(o.W, o.H), nw = o.ws ? Math.round(o.ws) : Math.round(W * o.W / m), nh = o.ws ? Math.round(o.ws * o.H / o.W) : Math.round(W * o.H / m); re = nw !== APPV.W || nh !== APPV.H; APPV.W = nw; APPV.H = nh; }
    if ((o.sw || 0) !== APPV.sw) { APPV.sw = o.sw || 0; re = true; }
    if (o.fr && String(o.fr) !== String(APPV.fr)) { APPV.fr = o.fr.slice(); re = true; }   // 종이 한 장 = 상자 (모션 레이어) 기준 자리 · 크기 [x, y, w, h] (1827)
    if (re) APPV.ready = false;
    if (!APPV.shown) { APPV.shown = true; renderAll(); return; }   // 미리 불러 둔 채 숨어 있다 처음 보일 때 = 시간 막대 · 칸을 다시 그려요 (1820)
    fit(); },
  undo() { undo(); }, redo() { redo(); },
  // 🎬 그림판 모션 레이어 (1822) : load = 그 레이어 모션 열기 · get = 지금 모션 · render = 한 장면 그림 (저장 · 종이 위 모습) · still = 종이에 보일 장면 시각 · list = 왼쪽 모션 스티커 목록
  load(p) { if (typeof TR !== 'undefined' && TR.on) { renderAll(); return; }   // 🎓 구경하는 중 = 연습 작업 그대로 (그림판 다녀와도 · 12-17)
    let P = null; try { P = p ? (typeof p === 'string' ? JSON.parse(p) : p) : null; } catch (e) { } if (!P || !fits(P)) P = newProject();
    S.P = P; lastSnap = snap(); S.hist = []; S.fut = []; S.sel = P.layers.length ? P.layers[P.layers.length - 1].id : null; S.t = 0; S.play = true; S.pathArm = false; S.recArm = false; renderAll(); },
  get() { return snap(); },
  render(p, t, size, ws, cx, cy) { const c = document.createElement('canvas'); c.width = c.height = size; let P = null; try { P = typeof p === 'string' ? (p ? JSON.parse(p) : null) : p; } catch (e) { } if (!P || !P.layers || !P.layers.length) return c;   // ws = 가운데 몇 칸만 (상자) · 없으면 세상 통째
    const off = cx != null, full = ws && ws < W ? Math.min(4096, Math.round(size * W / ws)) : size, c0 = full === size && !off ? c : document.createElement('canvas'); if (c0 !== c) c0.width = c0.height = full;   // cx · cy = 그 자리를 가운데로 (🔍 도안완료 = 닿는 곳만 잘라 굽기 · 12-16)
    const keep = S.P; S.P = P; try { renderScene(c0.getContext('2d'), t == null ? P.dur * .5 : t, full, false); } finally { S.P = keep; }
    if (c0 !== c) { const q = full * (ws || W) / W, f = full / W; c.getContext('2d').drawImage(c0, (off ? cx * f : full / 2) - q / 2, (off ? cy * f : full / 2) - q / 2, q, q, 0, 0, size, size); } return c; },
  dirty() { dirty(); },   // 🪞 필터가 바뀌었어요 = 다시 그리기
  svg(p, o) { return vecOut(p, o || {}); },   // 🪶 단순한 모션 = 길 + 움직임 글 (js/padpaint.js 도안완료) · 안 되면 null
  info(p) { let P = null; try { P = typeof p === 'string' ? (p ? JSON.parse(p) : null) : p; } catch (e) { } return P && P.layers ? { dur: P.dur, fps: P.fps, n: P.layers.length, loop: P.loop !== false } : { dur: 0, fps: 24, n: 0, loop: true }; },
  lyTab,   // 🗂️ 레이어 카테고리 열기 (그림판 ppTabOf)
  take() { APPV.wait = true; requestAnimationFrame(() => requestAnimationFrame(() => { APPV.wait = false; if (!appTake()) appInit(); })); },   // 그 사이엔 모션 보기를 적지 않아요   // 🤝 보일 때 = 그림판에서 보던 그대로
  list(items, pick, add) { APPL.items = items || []; APPL.pick = pick; APPL.add = add; const L = $('#moList'); if (!L) return; L.innerHTML = '';
    APPL.items.forEach(it => L.append(h('button', { class: 'mol' + (it.on ? ' on' : ''), 'data-id': it.id, onclick: () => APPL.pick && APPL.pick(it.id) }, it.name))); },
  ex() { $('#exPop').hidden = true; trOpen(); },   // 🎓 예시 보기 = 그림판처럼 미리보기 카드 → 누르면 마우스가 움직이며 만들어요 (도련 12-14)
};
function init() {
  if (ROOT.classList.contains('app')) appLayout();   // 🎀 앱 안 = 그림판 틀 (아래 14-1)
  let P = null; try { const s = localStorage.getItem('malang_fxlab'); if (s) { const j = JSON.parse(s); if (j && Array.isArray(j.layers)) P = j; } } catch (e) { }
  if (P && !fits(P)) P = null;
  S.P = P || newProject(); lastSnap = snap(); S.sel = S.P.layers.length ? S.P.layers[S.P.layers.length - 1].id : null;
  const EL = $('#exList'); Object.entries(EXAMPLES).forEach(([k, [n]]) => EL.append(h('button', { 'data-ex': k, onclick: () => { $('#exPop').hidden = true; openEx(k); } }, n)));
  $('#bEx').onclick = e => { e.stopPropagation(); $('#exPop').hidden = !$('#exPop').hidden; };
  $('#bBg').onclick = e => { e.stopPropagation(); $('#bgPop').hidden = !$('#bgPop').hidden; };
  $('#bUi').onclick = e => { e.stopPropagation(); $('#uiPop').hidden = !$('#uiPop').hidden; }; let ui0 = 'a'; try { ui0 = localStorage.getItem('malang_fxlab_ui') || 'a'; } catch (e) { } setUi(ui0, true);
  document.addEventListener('pointerdown', e => { for (const [p, b] of [['#exPop', '#bEx'], ['#bgPop', '#bBg'], ['#uiPop', '#bUi']]) { const P = $(p); if (!P.hidden && !P.contains(e.target) && !e.target.closest(b)) P.hidden = true; } });   // 밖을 누르면 닫혀요
  $('#bNew').onclick = () => loadProject(newProject(), '🆕 새로 시작해요 (↶ 로 돌아가요)');
  $('#bTour').onclick = () => { $('#exPop').hidden = true; trOpen(); }; $('#bTour2').onclick = () => trOpen();
  $('#bOpen').onclick = () => $('#fOpen').click();
  $('#fOpen').onchange = e => { const f = e.target.files[0]; if (!f) return; f.text().then(t => { try { const j = JSON.parse(t); if (!fits(j)) throw 0; loadProject(j, '📂 열었어요'); } catch (er) { toast('이 파일은 열 수 없어요 (예전 모양이거나 다른 파일)'); } }); e.target.value = ''; };
  $('#fImg').onchange = e => { const f = e.target.files[0]; if (f && imgCb) readImage(f, imgCb); };
  document.addEventListener('paste', e => { if (ROOT.hidden) return; const it = [...(e.clipboardData?.items || [])].find(i => i.type.startsWith('image/')); if (it) { readImage(it.getAsFile(), add2); toast('🖼 붙여넣었어요'); } });
  const st = $('#stage'); st.ondragover = e => e.preventDefault(); st.ondrop = e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f && f.type.startsWith('image/')) readImage(f, add2); };
  document.addEventListener('keydown', e => { if (ROOT.hidden) return; const tg = e.target.tagName; if (tg === 'INPUT' || tg === 'TEXTAREA' || tg === 'SELECT') return;
    if (e.key === ' ') { e.preventDefault(); $('#bPlay').click(); } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); }
    else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { S.play = false; S.t = clamp(snapT(S.t + (e.key === 'ArrowRight' ? fr() : -fr())), 0, S.P.dur); updCtl(); } else if (e.key === 'Delete') { const L = selL(); if (L) delLayer(L); } });
  addEventListener('resize', fit); renderAll(); requestAnimationFrame(tick);
}

// ════════ 17. 🎓 예시 구경하기 (도련 12-13 '툴을 익힐 수 있게 · 그림판 예시보기처럼 마우스가 알아서 움직이며 처음부터')
//   그림판 예시보기 (work/js/padtour.js) 와 같은 방식 · 같은 조절 : ⏸ 멈춤 · ⏭ 한 걸음 · ↺ 처음부터 · 🐢 🐇 빠르기 · ✋ 따라 하기 · ✕ 끝내기
//   연습 종이 : 지금 작업은 보관 → 빈 종이에서 만들고 → 끝나면 늘 원래 작업으로 (결과는 가져가지 않아요 · 그림판과 같아요)
//   걸음 = { c: 누를 곳 } · { v: 막대, val } · { pick: 고르기, opt } · { col: 색, val } · { txt: 글자 칸, val } · { st: [[무대 x, y] …] 끌기 } · { cv: 그림 칸, pts: [[비율 x, y] …] } · { strip: 초 } · { say: 말풍선 }
//   ⚠ 오른쪽 칸 · 버튼 글자를 바꾸면 여기도 (tests 가 예시마다 끝까지 돌려 봐요)
const TR = { on: false, run: 0, i: 0, ex: null, pause: false, step: false, speed: 1, follow: false, fast: false, keep: null, err: '', done: false };
const twait = ms => new Promise(r => setTimeout(r, TR.fast ? 0 : ms / TR.speed));
const vis = e => !!e && e.offsetParent !== null;
const root = sc => typeof sc === 'function' ? sc() : (!sc || sc === 'body' ? ROOT : ROOT.querySelector(sc));
const norm = s => String(s).replace(/^[\p{Extended_Pictographic}\uFE0F\u200D\s]+/u, '').replace(/\s+/g, ' ').trim();   // 그림 글자 빼고 비교 (단추 글자가 차분해져도 찾아요)
const fnd = (sel, txt, sc) => () => { const R = root(sc); return R ? [...R.querySelectorAll(sel)].find(e => vis(e) && (!txt || norm(e.textContent).includes(norm(txt)))) || null : null; };
const ADD = k => fnd(`#rail button[data-k="${k}"]`, null, 'body'), TAB = n => fnd('#steps button', n), BT = (n, sc) => fnd('button', n, sc || '#right'), CTL = n => fnd('button', n, '#ctl');
const RT = k => fnd(`#ftools button[data-f="${k}"]`, null, 'body');   // 무대 위 알갱이 도구 막대
const BG = n => Object.assign(fnd('#bgList button', n), { open: () => $('#bBg'), bg: true });   // 앱 안 = 바탕 고르기 없음 → 건너뛰어요 (trStep)   // 바탕 고르기 (메뉴를 열고 → 고르기)
const ROWOF = (n, sc) => () => { const R = root(sc || '#right'); return R ? [...R.querySelectorAll('.row')].find(r => { const l = r.querySelector('label'); return vis(r) && !!l && norm(l.textContent).includes(norm(n)); }) || null : null; };
const ROW = (n, sc) => () => { const r = ROWOF(n, sc)(); return r && r.querySelector('input[type=range]'); };
const KB = (n, sc) => () => { const r = ROWOF(n, sc)(); return r && r.querySelector('.kb'); };
const CHK = (n, sc) => () => { const l = fnd('label.chk', n, sc)(); return l && l.querySelector('input'); };
const SEL = (n, sc) => () => { const f = fnd('.flex', n, sc)(); return f && f.querySelector('select'); };
const COL = (n, sc) => () => { const f = fnd('.flex', n, sc)(); return f && f.querySelector('input[type=color]'); };
const PALC = (c, sc) => fnd(`.pal i[title="${c}"]`, null, sc || '#right');
const ITEM = n => () => [...ROOT.querySelectorAll('#right .item')].filter(e => vis(e) && norm(e.textContent).includes(norm(n))).pop() || null;
const LBT = (n, t) => () => { const w = fnd('.lrow .who', n, '#film')(); return w && [...w.querySelectorAll('button')].find(b => (b.title || '').startsWith(t)); };
const PG = fnd('canvas.pgrid', null, '#right'), PGI = sc => fnd('canvas.pgrid', null, sc);
const IT = no => ITEM(`내 표면 ${no}`);
const IN = (sc, sel, i = 0) => () => { const r = root(sc); return r ? r.querySelectorAll(sel)[i] || null : null; };
const RIBSET = (sc, cols, say = '') => { const st = [{ cv: IN(sc, '.ribbon .drop', 0), pts: [[.5, .5]], say: say || '색 리본 방울을 골라서' }, { col: COL('고른 방울 색', sc), val: cols[0], say: '' }, { cv: IN(sc, '.ribbon .drop', 1), pts: [[.5, .5]], say: '' }, { col: COL('고른 방울 색', sc), val: cols[cols.length - 1], say: '' }];
  for (let i = 1; i < cols.length - 1; i++) st.push({ cv: IN(sc, '.ribbon'), pts: [[i / (cols.length - 1), .5]], say: i === 1 ? '리본을 눌러 방울을 더해요' : '' }, { col: COL('고른 방울 색', sc), val: cols[i], say: '' });
  return st; };   // 🎨 색 리본을 손으로 (빨리 칠하기 대신)
const LANE = (sc, nm) => () => { const r = root(sc); if (!r) return null; const row = [...r.querySelectorAll('.myrow')].find(e => vis(e) && norm(e.querySelector('b').textContent).includes(norm(nm))); return row && row.querySelector('canvas'); };
const CURVE = (sc, n = 0) => IN(sc, 'canvas.curve', n), EASEL = () => { const h3 = [...ROOT.querySelectorAll('#right h3')].find(e => e.textContent.includes('오는 길')); return h3 && h3.nextElementSibling; };
const crv = (f, n = 16) => wave(n, u => [u, clamp(f(u), .02, .98)]);   // 줄 위를 긋는 손 (화면 y 비율)
const lanePts = (f, lo, hi) => wave(16, u => [u, clamp(1 - (f(u) - lo) / (hi - lo), .01, .99)]);
const HUMP = sc => ({ cv: CURVE(sc), pts: () => crv(u => 1 - Math.max(0, Math.sin(u * TAU)) * .95), say: '진하기 줄을 볼록하게 그어요 = 하나씩 반짝' });
const STAR_ST = (cx, cy, R) => { const o = []; for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? R * .45 : R; o.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return o; };
const NEWS = say => ({ c: BT('＋ 새 표면'), say });
const SHINE_ST = no => [NEWS('🎨 내 표면 = 반짝 지나가는 띠'), ...RIBSET(IT(no), ['#ffffff', '#ffffff'], '리본 = 흰색'), { c: CHK('한 줄만', IT(no)), say: '한 줄만 = 지나가는 띠' }, { v: ROW('띠 너비', IT(no)), val: 36, say: '' }, { v: ROW('흐르기', IT(no)), val: 1, say: '한 바퀴에 한 번 지나가요' }];
const GLIT_ST = (no, n) => [NEWS('🎨 내 표면 = 반짝이 가루를 직접'), { c: BT('✏️ 무늬 그리기', IT(no)), say: '무늬 한 조각을 그려요' }, { c: PALC('#ffe27a', IT(no)), say: '' },
  { cv: PGI(IT(no)), pts: () => cellPts([[3, 0], [3, 6]], 8), say: '' }, { cv: PGI(IT(no)), pts: () => cellPts([[0, 3], [6, 3]], 8), say: '✦ 반짝 모양' },
  { c: BT('✳ 뿌리기', IT(no)), say: '여기저기 뿌리기' }, { v: ROW('개수', IT(no)), val: n, say: '' }, { v: ROW('무늬 크기', IT(no)), val: 12, say: '' }, HUMP(IT(no))];
const HOLO_ST = (no, bw, mode) => [NEWS('🎨 내 표면 = 홀로를 직접'), ...RIBSET(IT(no), ['#ff7aa6', '#ffe27a', '#7fdcc0', '#8fd0ff', '#c9a8ff', '#ff7aa6'], '리본에 무지개 색을 하나씩'), { v: ROW('띠 너비', IT(no)), val: bw, say: '' }, { v: ROW('흐르기', IT(no)), val: 1, say: '무지개가 흘러요' }, { pick: SEL('섞는 법', IT(no)), opt: mode, say: '섞는 법' }];
const wave = (n, f) => Array.from({ length: n }, (_, i) => f(i / (n - 1)));
const recPts = (dur, f) => wave(Math.ceil(dur * 1000 / 30) + 8, f);   // 녹화 = 한 바퀴 동안 손을 움직여요
const cellPts = (pts, n) => pts.map(([i, j]) => [(i + .5) / n, (j + .5) / n]);
const ring16 = (cx, cy, r, n = 24) => wave(n + 1, u => [cx + Math.cos(u * TAU) * r, cy + Math.sin(u * TAU) * r]);
const HEART_ST = s => { const p = SHAPES.heart[2](), o = []; for (let i = 0; i < p.length; i += 2) o.push([256 + p[i] * s, 256 + p[i + 1] * s]); o.push(o[0]); return o; };
const DUR = v => ({ v: fnd('input.durr', null, '#ctl'), val: v, say: `⏱ 길이 = ${v}초` });

// 🧩 걸음 도우미 : 그림 그림을 칸 그대로 · 녹화 뒤 줄을 정확히 그어 다듬기 · 줄(곡선) 정확히 · 색 칸
const PIXD = (sc, d, n, say = '') => { const st = [{ c: BT('✏️ 펜', sc), say }], cols = [...new Set(d.filter(Boolean))];
  cols.forEach(c => { st.push({ col: IN(sc, '.pal input[type=color]'), val: c, say: '' });
    for (let j = 0; j < n; j++) for (let i = 0; i < n;) { if (d[j * n + i] === c) { let e = i; while (e + 1 < n && d[j * n + e + 1] === c) e++; st.push({ cv: PGI(sc), pts: cellPts(e > i ? [[i, j], [e, j]] : [[i, j]], n), dt: 25, say: '' }); i = e + 1; } else i++; } });
  return st; };
/* 🎨 그림판에서 그리고 🗂️ 가져오기 (도련 12-17 '그림은 그림 · 곡선 · 모션은 말 그대로 모션만' · 예시 결과는 예전과 같아요 · tests/t_motourcmp.py) */
const PPQ = q => () => document.querySelector(q);
const PMODE = (m, say) => ({ c: PPQ(`#ppBarX [data-m="${m}"]`), say: say || '' }), PLAYER = (t, say) => ({ c: PPQ(`#tbWsR [data-l="${t}"]`), say: say || '' }), PTOOL = (t, say) => ({ c: PPQ(`#ppTools [data-t="${t}"]`), say: say || '' });
const PCOLOR = (c, say) => ({ col: PPQ('#ppColIn'), val: c, say: say || '' });
const PDRAW = (pts, say, dt) => ({ cv: PPQ('#ppCv'), pts: () => (typeof pts === 'function' ? pts() : pts).map(([x, y]) => ppMoMap().px(x, y)), dt: dt || 14, say: say || '' });   // 모션 자리 → 그림판 종이 (가져오면 같은 자리)
const IMP = (how, kind, say) => ({ pick: PPQ('.mlysel'), opt: () => { const l = (window.ppMoPics ? ppMoPics() : []).find(x => x.kind === kind); return l ? l.id + '|' + how : ''; }, say: say || '' });
const MOBACK = { c: PPQ('#ppBarX [data-m="mo"]'), say: '🎬 다시 모션으로' };
const PLINE = (pts, say, dt, c) => [PMODE('vec', '✒️ 그림판 곡선에서 그려요'), PLAYER('vec', '＋ 곡선 레이어'), PCOLOR(c || '#e2457b', '선 색'), PTOOL('curve', '〰️ 곡선'), PDRAW(pts, say, dt), MOBACK];   // 〰️ 그은 점 그대로 → ✍️ 선 그대로 가져오기
const PTEXT = (t, say) => [PMODE('vec', '✒️ 그림판 곡선에서 글씨를 써요'), PLAYER('vec', '＋ 곡선 레이어'), PTOOL('vtext', say || '🔤 글씨'), { cv: PPQ('#ppCv'), pts: () => { const q = ppMoMap().px(200, 230); return [q, q]; }, say: '' }, { txt: PPQ('.pp-tin'), val: t, say: '' }, { key: PPQ('.pp-tin'), k: 'Enter', say: '' }, MOBACK, IMP('line', '곡선', '🗂️ 글씨를 글자로 가져와요')];
const SMO = v => ({ v: PPQ('.mlysmo'), val: v, say: `✍️ 가져올 때 매끈하게 ${v}` });
const MYR = n => MYL.find(r => r[1] === n);
const WARPD = (lane, f, say = '') => { const q = p => () => ROOT && ROOT.querySelector(p);   // 🌊 휘기 모양 줄 누르기 → 커브 창 ✏️ 손으로 긋기 → ✅ 넣기 (도련 12-18)
  return [{ c: lane, say }, { c: q('.myed [data-t="hand"]'), say: '✏️ 손으로 긋기' }, { cv: q('.myed-cv'), pts: () => { const c = q('.myed-cv')(); return Array.from({ length: MYN }, (_, i) => c._map((i + .5) / MYN, f(i))); }, dt: 12, say: '' }, { c: q('.myed [data-q="ok"]'), say: '✅ 넣기' }]; };
const TIDY = (n, f, say = '') => { const q = p => () => ROOT && ROOT.querySelector(p);   // 〰 줄 누르기 → 큰 창 ✏️ 손으로 긋기 → 줄 위를 그어요 → ✅ 넣기 (도련 12-18)
  return [{ c: LANE('#right', n), say: say || '' }, { c: q('.myed [data-t="hand"]'), say: '✏️ 손으로 긋기' }, { cv: q('.myed-cv'), pts: () => { const c = q('.myed-cv')(); return Array.from({ length: MYN }, (_, i) => c._map((i + .5) / MYN, f(i / MYN))); }, dt: 12, say: '' }, { c: q('.myed [data-q="ok"]'), say: '✅ 넣기' }]; };
const CEX = (sc, idx, f, say = '') => ({ cv: CURVE(sc, idx), pts: () => Array.from({ length: 16 }, (_, i) => [(i + .5) / 16, clamp(1 - f(i / 15), .0005, .9995)]), dt: 20, say });
const PAL1 = (c, sc = '#right') => ({ col: IN(sc, '.pal input[type=color]'), val: c, say: '' });
const RECS = (kind, f, dur, say) => [{ c: BT('⏺ 녹화 켜기'), say: say || '🎬 내 움직임을 녹화해요' }, { c: BT(kind), say: '' }, { st: () => recPts(dur, f), say: '무대를 잡고 움직여요' }, { c: BT('⏹ 녹화 끄기'), say: '' }];
const MPS = i => IN('#right', '.mprow select', i);   // 🔀 모핑 모양 고르기 (A · B · C …)
const SHSEL = { ax: 1, k: 1, how: 1 };
const SHPS = R => { const out = [PMODE('shp', '💠 모양에서 모양을 만들어요'), { c: PPQ('#tbWsR [data-l="shp"]'), say: '＋ 모양 레이어' }]; let col = null, first = true;   // 💠 그림판 모양 차례 그대로 쌓기 (ShapeKit.REC 와 같은 모양 · 12-20)
  R.forEach(([t, v, say]) => { if (t === 'new') { if (!first) out.push({ c: PPQ('#ppOpt [data-shnew]'), say: say || '＋ 새 모양' }); else if (say) out.push({ say }); first = false; col = v; return; }
    out.push({ c: PPQ(`#ppTools [data-shp="${t}"]`), say: say || '' }); if (col) { out.push({ c: PPQ(`#ppProp [data-shcol="${col}"]`), say: '' }); col = null; }
    if (v.mode) out.push({ c: PPQ(`#ppProp .pp-shcard.on [data-shm="${v.mode}"]`), say: '' });
    Object.keys(v).forEach(k => { if (k === 'mode') return; out.push(SHSEL[k] ? { c: PPQ(`#ppProp .pp-shcard.on [data-shs="${k}"][data-v="${v[k]}"]`), say: '' } : { v: PPQ(`#ppProp .pp-shcard.on input[data-shk="${k}"]`), val: v[k], say: '' }); }); });
  return out; };
const MORPHIN = say => [MOBACK, IMP('morph', '모양', '🗂️ 모양 레이어 · 🔀 모핑으로 가져와요'), { say: '🔀 ' + say }];   // 💠 모양 레이어 → 🔀 모핑 층 (모양 하나 = 모양 하나)
const PLAY = { c: () => $('#bPlay').dataset.p === '0' ? $('#bPlay') : null, opt: 1, say: '' };
const fade = u => u < .12 ? u / .12 : u > .7 ? (1 - u) / .3 : 1;
const HEARTD = () => fromRows(['.##..##.', '#oo##oo#', '#owoooo#', '#oooooo#', '.#oooo#.', '..#oo#..', '...##...', '........'], { '#': '#ff7aa6', o: '#ffc2d6', w: '#ffffff' });
const RINGD = () => fromRows(['..www...', '.w...w..', 'w.....w.', 'w.....w.', 'w.....w.', '.w...w..', '..www...', '........'], { w: '#ffffff' });

const TOURS = [
  { k: 'heart', d: '펜으로 그린 하트 + 그림자 + 내 표면 (지나가는 띠 · 직접 그린 반짝이) · 나타날 때 크기 줄 = 톡 · 🍮 말랑 녹화 · 고리에서 펑 터지는 하트 알갱이', s: [
    DUR(1.6), { c: BG('크림'), say: '밝은 바탕' },
    ...PLINE(() => HEART_ST(1), '하트를 한 번에 그어요'), IMP('line', '곡선', '🗂️ ✍️ 선 그대로 가져와요'),
    { c: PALC('#ffffff'), say: '선 색 = 흰색' }, { v: ROW('굵기'), val: 7, say: '굵기 7' },
    { c: CHK('끝을 이어 닫기'), say: '닫힌 모양으로' }, { c: CHK('안쪽 칠하기'), say: '안쪽도 칠해요' }, { col: COL('안쪽 칠하기'), val: '#ff7aa6', say: '안쪽 = 분홍' },
    { c: TAB('움직이기'), say: '🎬 움직이기' }, { v: ROW('크기 %'), val: 130, say: '크기 130%' }, { v: ROW('세로'), val: 262, say: '' },
    { c: TAB('입히기'), say: '🎨 입히기' }, { c: CHK('🌑 그림자'), say: '그림자' },
    ...SHINE_ST(1), ...GLIT_ST(2, 14),
    { c: TAB('움직이기'), say: '' }, { c: CHK('나타날 때 줄 만들기'), say: '🎬 나타날 때 줄' }, { cv: LANE('#right', '🔍 크기 %'), pts: () => lanePts(u => 100 * EASE.back(u), 0, 160), say: '크기 줄 = 0에서 넘쳤다가 100 = 톡!' },
    ...RECS('🍮 말랑', u => [300 + 40 * Math.sin(u * TAU * 2), 330], 1.6, '🎬 🍮 말랑을 녹화해요'), ...TIDY('🍮 말랑', u => 5 * Math.sin(TAU * 2 * u), '줄을 그어 다듬어요 (말랑말랑 두 번)'),
    { c: ADD('fx'), say: '✨ 알갱이 무리 층' }, { c: BT('🗑 비우기'), say: '알갱이를 직접 그려요' }, ...PIXD('#right', HEARTD(), 8, '💗 작은 하트'),
    { c: BT('◎ 고리'), say: '📍 나오는 곳 = 고리' }, { v: ROW('나오는 곳 크기'), val: 62, say: '' }, { c: CHK('바깥으로 퍼지기'), say: '가운데에서 밖으로' },
    { c: TAB('움직이기'), say: '💨 알갱이 움직임' }, { v: ROW('나와요'), val: .12, say: '0.12초에 나와요' },
    { v: ROW('나오는 양'), val: 0, say: '계속 나오지 않고' }, { v: ROW('한 번에 펑'), val: 16, say: '한 번에 16개 펑!' },
    { v: ROW('사는 시간'), val: .9, say: '' }, { v: ROW('빠르기'), val: 190, say: '' }, { v: ROW('퍼짐'), val: 16, say: '' },
    { v: ROW('중력 ↕'), val: 160, say: '아래로 떨어지게' }, { v: ROW('느려짐'), val: 2.2, say: '' }, { v: ROW('빙글빙글'), val: 160, say: '빙글빙글 돌며' },
    { c: TAB('입히기'), say: '' }, { v: ROW('크기'), val: 1.3, say: '' }, CEX('#right', 0, u => u < .2 ? (.4 + 3 * u) / 1 : 1 - (u - .2) * .9, '📈 크기 줄 = 커졌다가 작아지게'),
    PLAY, { say: '💗 하트 톡 완성!' }] },
  { k: 'bear', d: '16칸 그림으로 곰돌이를 한 칸씩 · 테두리 · 그림자 · 둥실 · 살랑 녹화 · 아래에서 떠오르는 비눗방울 (그린 방울 · 색 리본 · 홀로)', s: [
    DUR(2), { c: BG('크림'), say: '밝은 바탕' },
    { c: ADD('pixel'), say: '🎨 도트 그림 층 (16칸)' }, ...PIXD('#right', fromRows(BEAR, { k: '#6b3a4a', b: '#e0a878', p: '#ff9bb9', l: '#fbe3c6' }), 16, '곰돌이를 한 칸씩 칠해요'),
    { c: TAB('입히기'), say: '' }, { c: CHK('🖊 테두리'), say: '흰 테두리 = 스티커처럼' }, { c: CHK('🌑 그림자'), say: '살짝 그림자' },
    { c: TAB('움직이기'), say: '' }, { v: ROW('크기 %'), val: 105, say: '' }, { v: ROW('가로'), val: 256, say: '' }, { v: ROW('세로'), val: 236, say: '' },
    ...RECS('🖐 옮기기', u => [256, 300 - 16 * Math.sin(u * TAU * 2)], 2, '🎬 둥실 움직임을 녹화해요'), ...TIDY('↔ 좌우', () => 0, '줄을 그어 다듬어요'), ...TIDY('↕ 위아래', u => -8 * Math.sin(TAU * 2 * u), ''),
    ...RECS('↻ 돌리기', u => { const a = (-90 + 4 * Math.sin((u + .25) * TAU)) * RAD; return [256 + 110 * Math.cos(a), 236 + 110 * Math.sin(a)]; }, 2, '🎬 살랑 = 돌리기 녹화'), ...TIDY('↻ 돌기', u => 4 * Math.sin(TAU * (u + .25)), ''),
    { c: ADD('fx'), say: '✨ 비눗방울 알갱이' }, { c: BT('🗑 비우기'), say: '' }, ...PIXD('#right', RINGD(), 8, '○ 방울을 그려요'),
    { c: BT('― 선'), say: '나오는 곳 = 선' }, { v: ROW('나오는 곳 크기'), val: 60, say: '' },
    { st: [[256, 256], [256, 300], [256, 345]], say: '🟡 나오는 곳을 아래로 끌어요' },
    { c: TAB('움직이기'), say: '' }, { v: ROW('나오는 양'), val: 5, say: '' }, { v: ROW('사는 시간'), val: 2.6, say: '' }, { v: ROW('빠르기'), val: 70, say: '' }, { v: ROW('퍼짐'), val: 40, say: '' },
    { v: ROW('중력 ↕'), val: -15, say: '중력을 위로 = 둥둥 떠올라요' }, { v: ROW('느려짐'), val: .3, say: '' }, { v: ROW('살랑 세기'), val: 14, say: '살랑살랑' }, { v: ROW('살랑 빠르기'), val: .8, say: '' }, { v: ROW('제각각'), val: 55, say: '' },
    { c: TAB('입히기'), say: '' }, ...RIBSET('#right', ['#9fd8ff', '#d8b8ff', '#ffc2dc'], '🎨 방울 색 리본'), { v: ROW('크기'), val: 1.4, say: '' },
    CEX('#right', 0, u => .55 + u * .45, '📈 크기 = 점점 커지게'), CEX('#right', 1, fade, '📈 진하기 = 나타났다 사라지게'),
    ...HOLO_ST(1, 26, 'screen'), { c: CHK('🌟 빛남'), say: '🌟 방울이 반짝 빛나게' },
    PLAY, { say: '🫧 비눗방울 곰돌이 완성!' }] },
  { k: 'hand', d: '펜으로 하트 · 그려짐 % 키프레임 두 개 = 손글씨 · 🌊 내 휘기 (뾰족 줄 · 뚝뚝 · 뒤섞기) = 꼬물꼬물 · ✏️ 길 그리기로 펜 끝 반짝이', s: [
    { c: BG('공책'), say: '공책 바탕' }, DUR(2),
    ...PLINE(() => HEART_ST(1.7), '하트를 한 번에 그어요', 18), IMP('line', '곡선', '🗂️ ✍️ 선 그대로 가져와요'), { c: PALC('#e2457b'), say: '' }, { v: ROW('굵기'), val: 6, say: '' },
    { c: TAB('움직이기'), say: '🎬 움직이기 · 🔑 키프레임' }, { strip: 0, say: '필름 띠에서 0초로' }, { v: ROW('그려짐 %'), val: 0, say: '0초 = 그려짐 0% (◆ 키프레임이 생겨요)' },
    { strip: 1.27, say: '1.27초로 옮겨서' }, { v: ROW('그려짐 %'), val: 100, say: '1.27초 = 100% → 그 사이가 그려져요' },
    { c: TAB('입히기'), say: '' }, { c: CHK('🌟 빛남'), say: '은은한 빛' }, { col: COL('🌟 빛남'), val: '#ffc2d6', say: '' }, { v: ROW('번짐'), val: 10, say: '' },
    { c: BT('＋ 새 휘기'), say: '🌊 내 휘기 = 손그림처럼 꼬물꼬물' }, ...WARPD(fnd('canvas.wlane', null, '#right'), i => (hash(5, i) * 2 - 1) * .8, '모양 줄을 뾰족뾰족 그어요'),
    { v: ROW('세기', ITEM('내 휘기 1')), val: 1.5, say: '' }, { v: ROW('반복', ITEM('내 휘기 1')), val: 3, say: '' }, { v: ROW('뚝뚝', ITEM('내 휘기 1')), val: 10, say: '뚝뚝 10번' }, { c: CHK('뒤섞기', ITEM('내 휘기 1')), say: '🎲 뒤섞기 = 손그림처럼 꼬물꼬물' },
    { c: ADD('fx'), say: '✨ 펜 끝 반짝이' }, { c: BT('🗑 비우기'), say: '' }, ...PIXD('#right', SPR.star(), 8, '✦ 별을 그려요'),
    { c: TAB('움직이기'), say: '' }, { v: ROW('들어가요'), val: 1.27, say: '1.27초까지만 나와요' },
    { v: ROW('나오는 양'), val: 45, say: '' }, { v: ROW('사는 시간'), val: .7, say: '' }, { v: ROW('빠르기'), val: 30, say: '' }, { v: ROW('퍼짐'), val: 360, say: '' }, { v: ROW('중력 ↕'), val: 40, say: '' }, { v: ROW('느려짐'), val: 1, say: '' },
    { c: BT('✏️ 길 그리기'), say: '✏️ 나오는 곳이 따라갈 길' }, { st: () => HEART_ST(1.7), dt: 18, say: '같은 하트를 따라 그려요 (나오는 때 동안 = 펜 끝과 같이)' },
    { c: TAB('입히기'), say: '' }, ...RIBSET('#right', ['#ffd84a', '#ff7aa6'], '🎨 노랑 → 분홍'), { v: ROW('크기'), val: .9, say: '' }, CEX('#right', 1, u => 1 - u * u, '📈 진하기 = 점점 사라지게'),
    PLAY, { say: '✍️ 손글씨 하트 완성!' }] },
  { k: 'holo', d: '글자 + 테두리 + 그림자 + 내 표면 세 겹 (무지개 띠 흐르기 · 지나가는 띠 · 직접 그린 반짝이) · 쑥 나타나기 · 둥실 녹화 · 둘레에 반짝 별', s: [
    DUR(2), { c: BG('밤'), say: '밤 바탕' }, ...PTEXT('말랑', '🔤 글씨 = 말랑'),
    { v: ROW('크기'), val: 120, say: '크게' }, { col: COL('색'), val: '#ffd1e1', say: '연분홍' },
    { c: TAB('입히기'), say: '🎨 입히기' }, { c: CHK('🖊 테두리'), say: '흰 테두리' }, { v: ROW('테두리 굵기'), val: 9, say: '' }, { c: CHK('🌑 그림자'), say: '' },
    ...HOLO_ST(1, 50, 'overlay'), ...SHINE_ST(2), ...GLIT_ST(3, 30),
    { c: TAB('움직이기'), say: '' }, { v: ROW('가로'), val: 256, say: '' }, { v: ROW('세로'), val: 250, say: '' }, { c: CHK('나타날 때 줄 만들기'), say: '' }, { cv: LANE('#right', '🔍 크기 %'), pts: () => lanePts(u => 100 * EASE.out(u), 0, 160), say: '크기 줄 = 0 → 100 = 쑥' },
    ...RECS('🖐 옮기기', u => [256, 280 - 12 * Math.sin(u * TAU)], 2, '🎬 둥실 녹화'), ...TIDY('↔ 좌우', () => 0, '줄을 그어 다듬어요'), ...TIDY('↕ 위아래', u => -8 * Math.sin(TAU * u), ''),
    { c: ADD('fx'), say: '✨ 둘레에 반짝 별' }, { c: BT('🗑 비우기'), say: '' }, ...PIXD('#right', SPR.star(), 8, '✦ 별을 그려요'),
    { c: BT('▭ 네모'), say: '나오는 곳 = 네모' }, { v: ROW('나오는 곳 크기'), val: 150, say: '' },
    { c: TAB('움직이기'), say: '' }, { v: ROW('세로'), val: 250, say: '' }, { v: ROW('나오는 양'), val: 6, say: '' }, { v: ROW('사는 시간'), val: 1.2, say: '' }, { v: ROW('빠르기'), val: 0, say: '제자리에서 반짝' }, { v: ROW('중력 ↕'), val: 0, say: '' }, { v: ROW('느려짐'), val: 0, say: '' },
    { c: TAB('입히기'), say: '' }, { v: ROW('크기'), val: .8, say: '' }, CEX('#right', 0, u => Math.sin(u * Math.PI), '📈 크기 = 볼록 (커졌다 작아지기)'), CEX('#right', 1, () => 1, '📈 진하기 = 그대로'),
    PLAY, { say: '🌈 홀로 글자 스티커 완성!' }] },
  { k: 'snow', d: '펜으로 그린 달 + 빛남 · 손글씨 글자 + 빛 더하기 (네온) · 둥실 녹화 · ❄ 눈송이를 그려 위 선에서 살랑살랑 떨어뜨리기', s: [
    DUR(2), { c: BG('밤'), say: '밤 바탕' },
    ...PLINE(() => ring16(256, 256, 60, 40), '🌙 동그라미를 그어요'), IMP('line', '곡선', '🗂️ ✍️ 선 그대로 = 달'),
    { c: CHK('끝을 이어 닫기'), say: '' }, { c: CHK('안쪽 칠하기'), say: '' }, { col: COL('안쪽 칠하기'), val: '#ffe27a', say: '노랑' }, { v: ROW('굵기'), val: 0, say: '선은 없이' },
    { c: TAB('움직이기'), say: '' }, { v: ROW('가로'), val: 400, say: '오른쪽 위로' }, { v: ROW('세로'), val: 104, say: '' }, { v: ROW('크기 %'), val: 45, say: '' },
    { c: TAB('입히기'), say: '' }, { c: CHK('🌟 빛남'), say: '달빛' }, { col: COL('🌟 빛남'), val: '#fff3b0', say: '' }, { v: ROW('번짐'), val: 22, say: '' },
    ...PTEXT('포근포근', '🔤 글씨 = 포근포근'), { c: BT('손글씨'), say: '손글씨 글꼴' }, { v: ROW('크기'), val: 64, say: '' }, { col: COL('색'), val: '#ffffff', say: '' },
    { c: TAB('입히기'), say: '' }, { c: CHK('🌟 빛남'), say: '🌟 빛남' }, { col: COL('🌟 빛남'), val: '#c9a8ff', say: '보라빛' }, { v: ROW('번짐'), val: 12, say: '' }, { c: CHK('빛 더하기'), say: '✨ 빛 더하기 = 네온처럼 환하게' },
    { c: TAB('움직이기'), say: '' }, { v: ROW('가로'), val: 256, say: '' }, { v: ROW('세로'), val: 300, say: '' }, ...RECS('🖐 옮기기', u => [256, 330 - 10 * Math.sin(u * TAU)], 2, '글자가 둥실 = 녹화'), ...TIDY('↔ 좌우', () => 0, '줄을 그어 다듬어요'), ...TIDY('↕ 위아래', u => -6 * Math.sin(TAU * u), ''),
    { c: ADD('fx'), say: '❄ 눈송이 알갱이' }, { c: BT('🗑 비우기'), say: '' }, ...PIXD('#right', SPR.snow(), 8, '❄ 눈송이를 그려요'), { c: CHK('사는 동안 색 입히기'), say: '그린 색 그대로' },
    { c: BT('― 선'), say: '나오는 곳 = 선' }, { v: ROW('나오는 곳 크기'), val: 290, say: '무대 끝까지' }, { st: [[256, 256], [256, 120], [256, 8]], say: '🟡 나오는 곳을 맨 위로' },
    { c: TAB('움직이기'), say: '' }, { v: ROW('방향'), val: 90, say: '아래로' }, { v: ROW('빠르기'), val: 35, say: '천천히' }, { v: ROW('퍼짐'), val: 15, say: '' }, { v: ROW('중력 ↕'), val: 12, say: '' },
    { v: ROW('느려짐'), val: .2, say: '' }, { v: ROW('사는 시간'), val: 5.5, say: '' }, { v: ROW('살랑 세기'), val: 12, say: '살랑살랑' }, { v: ROW('살랑 빠르기'), val: .6, say: '' }, { v: ROW('나오는 양'), val: 9, say: '' }, { v: ROW('제각각'), val: 60, say: '' },
    { c: TAB('입히기'), say: '' }, { v: ROW('크기'), val: 1.2, say: '' }, CEX('#right', 0, () => 1, '📈 크기 = 그대로'), CEX('#right', 1, u => u < .08 ? u / .08 : u > .85 ? (1 - u) / .15 : 1, '📈 진하기 = 스르르 나타났다 사라지게'),
    PLAY, { say: '❄️ 눈 오는 밤 완성!' }] },
  { k: 'magic', d: '펜으로 동그라미 두 개 + 별 (매끈하게 0 = 뾰족) · 돌리기 ◆ 키프레임 0 → 360° + 곧은 오는 길 · 그려지며 나타나기 · 빛 더하기 + 빛남 세기 키프레임 = 숨쉬는 네온 · 고리에서 떠오르는 빛', s: [
    DUR(2), { c: BG('밤'), say: '' },
    ...PLINE(() => ring16(256, 256, 60, 40), '큰 동그라미를 그어요'), IMP('line', '곡선', '🗂️ ✍️ 선 그대로'), { c: PALC('#c9a8ff'), say: '보라' }, { v: ROW('굵기'), val: 3, say: '' },
    ...PLINE(() => ring16(256, 256, 50, 40), '안쪽 동그라미'), IMP('add', '곡선', '🗂️ ✍️ 고른 선 층에 더하기'), { c: PALC('#c9a8ff'), say: '' }, { v: ROW('굵기'), val: 1.5, say: '' },
    ...PLINE(() => STAR_ST(256, 256, 49), '⭐ 별을 그어요', 40), SMO(0), IMP('add', '곡선', '매끈하게 0 = 뾰족한 모서리 · 고른 선 층에 더하기'), PAL1('#e6d6ff'), { v: ROW('굵기'), val: 2, say: '' },
    { c: TAB('움직이기'), say: '' }, { v: ROW('크기 %'), val: 190, say: '크게' },
    { strip: 0, say: '0초에서' }, { c: KB('돌리기 °'), say: '◆ 돌리기 키프레임 (0°)' }, { strip: 1.96, say: '맨 끝으로' }, { v: ROW('돌리기 °'), val: 360, say: '360° = 한 바퀴' },
    { cv: EASEL, pts: () => crv(u => 1 - (.4 + u) / 1.8, 8), say: '🏃 오는 길을 곧게 = 똑같은 빠르기로' },
    { c: CHK('나타날 때 줄 만들기'), say: '' }, { v: ROW('나타날 때 걸리는 시간'), val: .9, say: '' }, { cv: LANE('#right', '✍️ 그려짐 %'), pts: () => lanePts(u => 100 * u, 0, 100), say: '그려짐 줄 0 → 100 = 그려지며 나타나요' },
    { c: TAB('입히기'), say: '' }, { c: CHK('🌟 빛남'), say: '🌟 빛남' }, { col: COL('🌟 빛남'), val: '#b48cff', say: '' }, { v: ROW('번짐'), val: 14, say: '' }, { c: CHK('빛 더하기'), say: '✨ 빛 더하기 = 네온' },
    { strip: 0, say: '🎛 빛남 세기에 키프레임 3개 = 숨쉬는 네온' }, { c: KB('빛남 세기'), say: '◆' }, { v: ROW('빛남 세기'), val: 70, say: '' }, { strip: 1, say: '' }, { v: ROW('빛남 세기'), val: 180, say: '밝게' }, { strip: 1.96, say: '' }, { v: ROW('빛남 세기'), val: 70, say: '다시 은은하게' },
    { c: ADD('fx'), say: '✨ 떠오르는 빛 (작은 점 그대로)' }, { c: BT('◎ 고리'), say: '' }, { v: ROW('나오는 곳 크기'), val: 112, say: '' },
    { c: TAB('움직이기'), say: '' }, { v: ROW('나오는 양'), val: 26, say: '' }, { v: ROW('사는 시간'), val: 1.4, say: '' }, { v: ROW('빠르기'), val: 40, say: '' }, { v: ROW('퍼짐'), val: 20, say: '' }, { v: ROW('중력 ↕'), val: -30, say: '위로' }, { v: ROW('느려짐'), val: .5, say: '' }, { v: ROW('🌀 소용돌이'), val: 50, say: '🌀 빙글 돌며' },
    { c: TAB('입히기'), say: '' }, ...RIBSET('#right', ['#ffffff', '#c9a8ff'], '🎨 흰색 → 보라'), { v: ROW('크기'), val: .6, say: '' }, CEX('#right', 1, fade, '📈 진하기 = 나타났다 사라지게'),
    { c: CHK('🌟 빛남'), say: '빛 점이 번지게' }, { col: COL('🌟 빛남'), val: '#c9a8ff', say: '' }, { v: ROW('번짐'), val: 8, say: '' },
    PLAY, { say: '🔮 마법진 완성!' }] },
  { k: 'petal', d: '꽃잎 두 장을 8칸에 · 🖌 나오는 곳 칠하기 · 〰 날아갈 길 그리기 · 🏃 얼마나 갔나 · 점선 꼬리 · 글자 테두리 + 살랑 녹화', s: [
    DUR(2), { c: BG('크림'), say: '' },
    { c: ADD('fx'), say: '✨ 알갱이 층' }, { c: BT('🗑 비우기'), say: '알갱이 그림을 비우고' },
    ...PIXD('#right', fromRows(['..pp....', '.pppp...', 'ppwppp..', '.pppppd.', '..ppppd.', '...ppd..', '....d...', '........'], { p: '#ffb3cb', w: '#ffffff', d: '#ff7aa6' }), 8, '🌸 꽃잎 한 장'),
    { c: BT('＋ 장'), say: '🍡 한 장 더 (사는 동안 차례로)' }, { c: BT('🗑 비우기'), say: '' },
    ...PIXD('#right', fromRows(['........', '...pp...', '..pwpp..', '.ppppd..', '..ppd...', '...d....', '........', '........'], { p: '#ffb3cb', w: '#ffffff', d: '#ff7aa6' }), 8, '살짝 접힌 꽃잎'),
    { v: ROW('장 넘기기'), val: 4, say: '한 살이 동안 4번 넘겨요' }, { c: CHK('사는 동안 색 입히기'), say: '그린 색 그대로' },
    { c: RT('brush'), say: '🖌 무대에 나오는 곳을 칠해요' }, { st: () => wave(24, u => [80 + 30 * Math.cos(u * TAU * 2), 210 + 20 * Math.sin(u * TAU * 3)]), say: '' },
    { c: RT('fly'), say: '〰 꽃잎이 날아갈 길' }, { st: () => wave(30, u => [96 + u * 330, 210 + Math.sin(u * TAU * 1.2) * 46 + u * 60]), say: '바람길을 그려요' },
    { c: RT('look'), say: '' }, { v: ROW('길 폭'), val: 40, say: '길 폭만큼 흩어져요' },
    { c: TAB('움직이기'), say: '' }, { v: ROW('나오는 양'), val: 10, say: '' }, { v: ROW('사는 시간'), val: 2.4, say: '' }, { v: ROW('빙글빙글'), val: 140, say: '빙글빙글' }, { v: ROW('제각각'), val: 50, say: '' },
    CEX('#right', 0, u => EASE.inOut(u), '🏃 얼마나 갔나 = 천천히 출발 · 천천히 도착'),
    { c: TAB('입히기'), say: '' }, { v: ROW('크기'), val: 1.2, say: '' }, CEX('#right', 0, () => 1, '📈 크기 = 그대로'), CEX('#right', 1, fade, '📈 진하기 = 나타났다 사라지게'), { v: ROW('꼬리 길이'), val: .3, say: '✴️ 점선 꼬리' },
    ...PTEXT('봄바람'), { c: BT('손글씨'), say: '' }, { v: ROW('크기'), val: 60, say: '' }, { col: COL('색'), val: '#e2457b', say: '' },
    { c: TAB('입히기'), say: '' }, { c: CHK('🖊 테두리'), say: '흰 테두리' },
    { c: TAB('움직이기'), say: '' }, { v: ROW('가로'), val: 256, say: '' }, { v: ROW('세로'), val: 380, say: '' },
    ...RECS('↻ 돌리기', u => { const a = (-90 + 5 * Math.sin(u * TAU)) * RAD; return [256 + 110 * Math.cos(a), 380 + 110 * Math.sin(a)]; }, 2, '살랑살랑 = 돌리기 녹화'), ...TIDY('↻ 돌기', u => 4 * Math.sin(TAU * u), '줄을 그어 다듬어요'),
    { c: LBT('글자', '뒤로'), say: '▼ 글자를 꽃잎 뒤로' },
    PLAY, { say: '🌸 꽃잎 바람길 완성!' }] },
  { k: 'jelly', d: '동그란 그라데이션 (색 리본) + 내 표면 4겹 (찰랑 물결 · 그린 방울 뿌리기 · 가장자리 숨쉬기 · 🔦 길쭉한 빛) · 말랑 녹화 · ✂️ 글자를 젤리 안에만 · 하트 ✨ 복제 + 둥실 · 뒤집기', s: [
    DUR(2), { c: BG('체크'), say: '' },
    { c: ADD('grad'), say: '🌈 그라데이션 층' }, { c: BT('◉ 동그랗게'), say: '동그랗게' }, ...RIBSET('#right', ['#ffd1e1', '#ff9bb9', '#e2457b'], '🎨 분홍 색 리본'),
    { v: ROW('너비'), val: 230, say: '' }, { v: ROW('높이'), val: 230, say: '' }, { v: ROW('둥근 모서리'), val: 120, say: '모서리를 둥글게 = 구슬' },
    { c: TAB('입히기'), say: '🪄 내 표면 4겹' }, { c: CHK('🌑 그림자'), say: '' },
    NEWS('🎨 표면 1 = 찰랑 물결'), ...RIBSET(IT(1), ['#ff7aa6', '#c9a8ff'], '물 색'), { c: CHK('한 줄만', IT(1)), say: '한 줄 띠 = 물' }, { v: ROW('방향', IT(1)), val: 90, say: '위 → 아래' }, { v: ROW('띠 너비', IT(1)), val: 120, say: '' }, { v: ROW('띠 자리', IT(1)), val: .8, say: '아래쪽에 물을 채워요' }, { v: ROW('진하기', IT(1)), val: 70, say: '' },
    { c: CHK('휘기 켜기', IT(1)), say: '🌊 이 표면만 휘기' }, ...WARPD(() => { const it = IT(1)(); return it && it.querySelector('canvas.wlane'); }, i => Math.sin(i / MYN * TAU), '물결 모양 줄을 그어요'), { v: ROW('휘기 세기', IT(1)), val: 6, say: '찰랑찰랑' }, { v: ROW('휘기 반복', IT(1)), val: 1, say: '' },
    NEWS('🎨 표면 2 = 안에 뜨는 방울'), { c: BT('✏️ 무늬 그리기', IT(2)), say: '' }, ...PIXD(IT(2), RINGD(), 8, '동그라미 한 조각'),
    { c: BT('✳ 뿌리기', IT(2)), say: '' }, { v: ROW('개수', IT(2)), val: 10, say: '' }, { v: ROW('무늬 크기', IT(2)), val: 14, say: '' }, { v: ROW('방향', IT(2)), val: -90, say: '위로' }, { v: ROW('흐르기', IT(2)), val: 1, say: '보글보글 떠올라요' },
    NEWS('🎨 표면 3 = 숨쉬는 테두리 빛'), ...RIBSET(IT(3), ['#ffffff', '#ffffff'], '흰 빛'), { v: ROW('가장자리만', IT(3)), val: 10, say: '가장자리만' }, CEX(IT(3), 0, u => .35 + .65 * Math.sin(u * Math.PI), '진하기 줄을 볼록 = 숨쉬듯'),
    NEWS('🎨 표면 4 = 젤리 광택'), { c: BT('색 없이', IT(4)), say: '색 없이' }, { c: CHK('빛 켜기', IT(4)), say: '🔦 빛을 켜요 (무대의 🔦 를 끌어 자리를 바꿔요)' }, { v: ROW('빛 가로 늘이기', IT(4)), val: 1.8, say: '길쭉하게' }, { v: ROW('빛 기울기', IT(4)), val: -30, say: '비스듬히 = 젤리 광택' },
    { c: TAB('움직이기'), say: '' }, ...RECS('🍮 말랑', u => [256 + 26 * Math.sin(u * TAU * 2), 300], 2, '젤리가 말랑말랑 = 녹화'), ...TIDY('🍮 말랑', u => 6 * Math.sin(TAU * 2 * u), '줄을 그어 다듬어요'),
    ...PTEXT('말랑', '🔤 글씨 = 말랑'), { col: COL('색'), val: '#ffffff', say: '흰 글자' }, { v: ROW('크기'), val: 70, say: '' },
    { c: LBT('글자', '✂️'), say: '✂️ 클리핑 = 아래 젤리 안에만 보여요' },
    { c: TAB('움직이기'), say: '' }, { v: ROW('가로'), val: 256, say: '' }, { v: ROW('세로'), val: 256, say: '' }, { v: ROW('진하기 %'), val: 75, say: '' }, ...RECS('🖐 옮기기', u => [256 + 30 * Math.cos(u * TAU), 256 + 14 * Math.sin(u * TAU)], 2, '글자가 젤리 안에서 동글동글'),
    ...TIDY('↔ 좌우', u => 30 * Math.cos(TAU * u), '줄을 그어 다듬어요'), ...TIDY('↕ 위아래', u => 13 * Math.sin(TAU * u), ''), ...TIDY('🍮 말랑', u => 6 * Math.sin(TAU * 2 * u), ''),
    { c: ADD('pixel'), say: '🎨 작은 하트' }, { c: BT('8×8'), say: '8칸' }, ...PIXD('#right', SPR.heart(), 8, '하트를 칠해요'),
    { v: ROW('개수'), val: 18, say: '✨ 복제 · 산란 18개' }, { v: ROW('퍼진 너비'), val: 460, say: '' }, { v: ROW('퍼진 높이'), val: 460, say: '' }, { v: ROW('크기 크게'), val: 140, say: '' }, { v: ROW('기울기'), val: 25, say: '' },
    { c: TAB('움직이기'), say: '' }, { v: ROW('크기 %'), val: 22, say: '작게' }, { v: ROW('가로'), val: 256, say: '' }, { v: ROW('세로'), val: 256, say: '' }, { v: ROW('진하기 %'), val: 70, say: '' },
    ...RECS('🖐 옮기기', u => [256, 300 - 12 * Math.sin(u * TAU)], 2, '하트들이 둥실'), ...TIDY('↔ 좌우', () => 0, '줄을 그어 다듬어요'), ...TIDY('↕ 위아래', u => -10 * Math.sin(TAU * u), ''),
    ...RECS('🃏 뒤집기', u => [256 + 75 * Math.abs(Math.sin(u * Math.PI * 2)), 300], 2, '🃏 뒤집기도 녹화 = 팔랑팔랑'), ...TIDY('🃏 뒤집기', u => 100 * Math.cos(TAU * u), ''),
    { c: LBT('도트', '뒤로'), say: '▼ 맨 뒤로' }, { c: LBT('도트', '뒤로'), say: '' },
    PLAY, { say: '🍮 젤리 물방울 완성!' }] },
  /* 🔀 모핑 예시 = 💠 모양에서 모양을 만들고 → 🗂️ 모양 레이어를 🔀 모핑으로 가져와요 (도련 12-20 '모양에서 만들어서 모션으로 가지고 와서') */
  { k: 'mbow', d: '💠 모양 둘 (반원 거울 = 나비 · 꽃잎 돌려 찍기 = X) → 🗂️ 🔀 모핑으로 가져오기 · ↔ 갔다 오기 · 부드럽게', s: [
    DUR(2), { c: BG('크림'), say: '' },
    ...SHPS([['new', '#4a7cf0', '💠 모양 1 = 나비'], ['arc', { x: 50, r: 56, span: 180, rot: -90 }, '◔ 반원 (부채꼴 180°)'], ['mirror', { ax: '좌우' }, '⇋ 거울 = 나비'],
      ['new', '#3dbb7a', '＋ 새 모양 = 모양 2 · 꽃잎'], ['circle', { r: 24 }, '● 꽃잎 하나'], ['xf', { sx: 1, sy: 1.9, dx: 0, dy: -40 }, '✋ 선택 = 길쭉하게 · 위로'], ['polarRep', { n: 4, a0: 45 }, '✿ 돌려 찍기 4 장 · 45° = X']]),
    ...MORPHIN('파랑 나비가 초록 꽃잎으로 녹아요'),
    { c: BT('↔ 갔다 오기'), say: '↔ 갔다 오기' }, { c: BT('부드럽게'), say: '' }, { v: ROW('모양에 머무르기'), val: .3, say: '모양마다 잠깐 멈춰요' },
    { c: TAB('움직이기'), say: '' }, { v: ROW('크기 %'), val: 140, say: '크게' },
    PLAY, { say: '🦋 나비 ↔ 꽃잎 완성! 💠 모양을 고치면 🔄 다시 가져오기' }] },
  { k: 'mstar', d: '💠 모양 셋 (원 · 돌린 네모 · 별) → 🔀 모핑 · 🔁 한 바퀴 · 통통', s: [
    DUR(2), { c: BG('크림'), say: '' },
    ...SHPS([['new', '#ffd23f', '💠 모양 1 = 동그라미'], ['circle', { r: 70 }, '● 원'],
      ['new', '#ff6f7d', '＋ 새 모양 = 마름모'], ['box', { w: 100, h: 100, rr: 8, rot: 45 }, '■ 네모를 45° 돌리면 마름모'],
      ['new', '#4a7cf0', '＋ 새 모양 = 별'], ['star', { r: 78, ri: .45 }, '★ 별']]),
    ...MORPHIN('노랑 → 빨강 → 파랑'),
    { c: BT('🔁 한 바퀴'), say: '🔁 한 바퀴 = 별에서 다시 동그라미로' }, { c: BT('통통'), say: '통통 = 살짝 지나쳤다 돌아와요' }, { v: ROW('모양에 머무르기'), val: .2, say: '' },
    { c: TAB('움직이기'), say: '' }, { v: ROW('크기 %'), val: 120, say: '' },
    PLAY, { say: '🔶 동그라미 → 마름모 → 별 완성!' }] },
  { k: 'mdot', d: '💠 모양 둘 (원 넷 · 세모 넷 = 돌려 찍기 4) → 🔀 모핑 · 하나가 넷으로 녹아도 자리가 같아 또렷해요', s: [
    DUR(2), { c: BG('크림'), say: '' },
    ...SHPS([['new', '#ffd23f', '💠 모양 1 = 땡땡이 넷'], ['circle', { r: 24 }, '● 작은 원'], ['xf', { dx: 0, dy: -50 }, '✋ 선택 = 위로'], ['polarRep', { n: 4, a0: 45 }, '✿ 돌려 찍기 4 · 45° = 네모 자리'],
      ['new', '#4a7cf0', '＋ 새 모양 = 세모 넷'], ['poly', { n: 3, r: 32, rr: 3 }, '▲ 세모'], ['xf', { dx: 0, dy: -50 }, '✋ 선택 = 같은 자리'], ['polarRep', { n: 4, a0: 45 }, '✿ 같은 돌려 찍기']]),
    ...MORPHIN('땡땡이가 세모로'),
    { c: BT('↔ 갔다 오기'), say: '' }, { c: BT('같은 빠르기'), say: '같은 빠르기' }, { v: ROW('모양에 머무르기'), val: .35, say: '' },
    { c: TAB('움직이기'), say: '' }, { v: ROW('크기 %'), val: 150, say: '' },
    PLAY, { say: '🟡 땡땡이 ↔ 세모 완성!' }] },
  { k: 'mpin', d: '💠 모양 셋 (부채꼴 돌려 찍기 = 바람개비 · 꽃 5장 · 원) → 🔀 모핑 · 🔁 한 바퀴 · 돌기 녹화 없이 모양만 바뀌어요', s: [
    DUR(2), { c: BG('크림'), say: '' },
    ...SHPS([['new', '#ff6f7d', '💠 모양 1 = 바람개비'], ['arc', { r: 75, span: 90, rot: 45 }, '◔ 부채꼴 90°'], ['polarRep', { n: 4 }, '✿ 돌려 찍기 4 = 바람개비'],
      ['new', '#ff8a3d', '＋ 새 모양 = 꽃'], ['circle', { r: 22 }, '● 꽃잎'], ['xf', { sx: 1, sy: 1.6, dx: 0, dy: -40 }, '✋ 선택 = 길쭉하게 · 위로'], ['polarRep', { n: 5 }, '✿ 5 장'], ['circle', { r: 26 }, '● 가운데 채우기'],
      ['new', '#ffd23f', '＋ 새 모양 = 동그라미'], ['circle', { r: 60 }, '● 원']]),
    ...MORPHIN('빨강 바람개비 → 주황 꽃 → 노랑 동그라미'),
    { c: BT('🔁 한 바퀴'), say: '' }, { c: BT('부드럽게'), say: '' }, { v: ROW('모양에 머무르기'), val: .15, say: '' },
    { c: TAB('움직이기'), say: '' }, { v: ROW('크기 %'), val: 130, say: '' },
    PLAY, { say: '🌀 바람개비 → 꽃 → 동그라미 완성!' }] },
];

// ── 화면 (그림판 예시보기와 같은 생김새) ──
const TB = s => document.querySelector(s);   // 조절 막대는 모션 칸 밖 (body) 에 있어요
function trUi() {
  if (TB('#trCur')) return; const d = document.createElement('div'); d.id = 'trWrap';
  d.innerHTML = PaperView.tourWrap('tr');   // 🎓 마우스 · 말풍선 · 반짝 고리 = 그림판 예시 보기와 한 벌 (js/paperview.js · 모션 칸 밖 body)
  document.body.appendChild(d); document.querySelectorAll('#trBar').forEach(x => x.remove()); document.body.insertAdjacentHTML('beforeend', PaperView.tourBar('tr'));   // 조절 막대 = 그림판 예시 보기와 같은 막대 하나 (PaperView.tourBar · 1827)
  TB('#trBar').onclick = e => { const b = e.target.closest('[data-tr]'); if (!b) return; const k = b.dataset.tr;
    if (k === 'play') { TR.pause = !TR.pause; b.textContent = TR.pause ? '▶' : '⏸'; } if (k === 'next') { TR.pause = true; TR.step = true; TB('#trBar [data-tr="play"]').textContent = '▶'; }
    if (k === 'again') trRestart(); if (k === 'slow') TR.speed = Math.max(.4, TR.speed / 1.5); if (k === 'fast') TR.speed = Math.min(4, TR.speed * 1.5);
    if (k === 'follow') { TR.follow = !TR.follow; b.classList.toggle('on', TR.follow); } if (k === 'stop') trFinish(); };
}
function trBub(t) { const b = TB('#trBub'); if (!b) return; b.textContent = t || ''; b.style.display = t ? 'block' : 'none'; }
async function trMove(x, y, ms = 650) { const c = TB('#trCur'); if (!c) return; c.style.transitionDuration = (TR.fast ? 0 : ms / TR.speed) + 'ms'; c.style.left = x + 'px'; c.style.top = y + 'px';
  const b = TB('#trBub'); if (b) { b.style.left = Math.min(innerWidth - 300, x + 24) + 'px'; b.style.top = Math.min(innerHeight - 60, Math.max(8, y + 26)) + 'px'; } await twait(ms + 50); }
async function trTo(el) { el.scrollIntoView({ block: 'nearest', inline: 'nearest' }); const r = el.getBoundingClientRect(); await trMove(r.left + Math.min(r.width / 2, 40), r.top + r.height / 2); }
async function trTap() { const c = TB('#trCur'); if (!c) return; c.classList.remove('tap'); void c.offsetWidth; c.classList.add('tap'); await twait(260); }
function trRing(el) { const g = TB('#trRing'); if (!g) return; if (!el) { g.style.display = 'none'; return; } const r = el.getBoundingClientRect(); Object.assign(g.style, { display: 'block', left: r.left - 6 + 'px', top: r.top - 6 + 'px', width: r.width + 12 + 'px', height: r.height + 12 + 'px' }); }
async function trGet(f) { for (let k = 0; k < 60; k++) { const el = f(); if (vis(el)) return el; await new Promise(r => setTimeout(r, 50)); } return null; }
function trUser(el, ev) { return new Promise(ok => { const f = e => { if (e.target === el || el.contains(e.target)) { document.removeEventListener(ev, f, true); ok(true); } }; document.addEventListener(ev, f, true); const s = setInterval(() => { if (!TR.on || TR.step) { clearInterval(s); document.removeEventListener(ev, f, true); TR.step = false; ok(false); } }, 100); }); }
function trSet(el, v) { el.value = String(v); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); }
const pev = (el, k, x, y) => el.dispatchEvent(new PointerEvent(k, { bubbles: true, pointerId: 79, pointerType: 'mouse', button: 0, buttons: k === 'pointerup' ? 0 : 1, isPrimary: true, clientX: x, clientY: y }));
async function trDrag(el, pts, dt = 30) {   // 손으로 끄는 것처럼 (무대 · 그림 칸 · 필름 띠)
  const c = TB('#trCur'); await trMove(pts[0][0], pts[0][1], 500); pev(el, 'pointerdown', ...pts[0]); c.style.transitionDuration = '0ms';
  for (const p of pts.slice(1)) { pev(el, 'pointermove', ...p); c.style.left = p[0] + 'px'; c.style.top = p[1] + 'px'; await (TR.fast ? new Promise(r => requestAnimationFrame(r)) : twait(dt)); }
  const e = pts[pts.length - 1]; pev(el, 'pointerup', ...e); window.dispatchEvent(new PointerEvent('pointerup', { clientX: e[0], clientY: e[1] }));
}
async function trHold() { while (TR.on && TR.pause && !TR.step) await new Promise(r => setTimeout(r, 80)); TR.step = false; }
async function trStep(s, run) {
  await trHold(); if (!TR.on || run !== TR.run) return false; trBub(s.say || '');
  if (s.c && s.c.bg && APPB()) return true;   // 🎀 앱 안 = 종이는 늘 흰색 (그림판과 같게 · 도련 12-14)
  if (s.c && s.opt) { const el = s.c(); if (!vis(el)) return true; }
  if (s.c && s.c.open && !vis(s.c())) { const ob = s.c.open(); if (ob) { await trTo(ob); await trTap(); ob.click(); await twait(300); } }   // 메뉴 안 단추 = 메뉴부터 열어요
  if (s.c) { const el = await trGet(s.c); if (!el) { if (s.opt) return true; throw new Error('없음 ' + s.c); } await trTo(el);
    if (TR.follow) { trRing(el); trBub((s.say || '') + ' 👉 반짝이는 곳을 눌러요'); const me = await trUser(el, 'click'); trRing(null); if (!me) { await trTap(); el.click(); } } else { await trTap(); el.click(); } }
  else if (s.v || s.pick || s.col || s.txt) { const el = await trGet(s.v || s.pick || s.col || s.txt); if (!el) throw new Error('칸 없음 ' + (s.say || '')); await trTo(el);
    let val = typeof s.val === 'function' ? s.val() : s.val; if (s.pick) { val = typeof s.opt === 'function' ? s.opt() : s.opt; if (el._fill) el._fill(); }
    if (TR.follow && !s.txt) { trRing(el); trBub((s.say || '') + ' 👉 여기를 바꿔 봐요 (⏭ = 대신 해 줘요)'); const me = await trUser(el, 'input'); trRing(null); if (me) return true; }
    await trTap();
    if (el.type === 'range' && !TR.fast) { const a = +el.value, b = +val, n = 12; for (let k = 1; k <= n; k++) { el.value = a + (b - a) * k / n; el.dispatchEvent(new Event('input', { bubbles: true })); await twait(30); } el.dispatchEvent(new Event('change', { bubbles: true })); }
    else if ((el.tagName === 'TEXTAREA' || el.type === 'text') && !TR.fast) { for (let k = 1; k <= String(val).length; k++) { el.value = String(val).slice(0, k); el.dispatchEvent(new Event('input', { bubbles: true })); await twait(90); } el.dispatchEvent(new Event('change', { bubbles: true })); }
    else trSet(el, val); }
  else if (s.st) { const r = OVC.getBoundingClientRect(), P = (typeof s.st === 'function' ? s.st() : s.st).map(([x, y]) => APPB() ? appScr(x, y) : [r.left + x / W * r.width, r.top + y / W * r.height]); await trDrag(OVC, P, s.dt || 30); }
  else if (s.cv) { const el = await trGet(s.cv); if (!el) throw new Error('그림 칸 없음 ' + (s.say || '')); el.scrollIntoView({ block: 'nearest' }); const r = el.getBoundingClientRect(); const P = (typeof s.pts === 'function' ? s.pts() : s.pts).map(([x, y]) => [r.left + x * r.width, r.top + y * r.height]); await trDrag(el, P, s.dt || 40); }
  else if (s.key) { const el = await trGet(s.key); if (el) { el.dispatchEvent(new KeyboardEvent('keydown', { key: s.k, bubbles: true })); } }   // ⌨️ 누르기 (그림판 글씨 Enter)
  else if (s.strip != null) { const el = $('#strip'), r = el.getBoundingClientRect(), x = r.left + clamp(s.strip / S.P.dur, 0, .999) * r.width, y = r.top + r.height / 2; await trMove(x, y); await trTap(); pev(el, 'pointerdown', x, y); pev(el, 'pointerup', x, y); }
  await twait(s.say ? 900 : 350); return true;
}
async function trPlay(ex) {
  const run = ++TR.run; TR.ex = ex; TR.i = 0; TR.done = false; const nm = EXAMPLES[ex.k][0]; TB('#trT').textContent = '🎬 모션 · ' + nm;
  try { for (; TR.i < ex.s.length; TR.i++) { if (!TR.on || run !== TR.run) return; TB('#trN').textContent = `${TR.i + 1} / ${ex.s.length}`; if (!(await trStep(ex.s[TR.i], run))) return; } }
  catch (e) { console.warn('🎓 예시 구경하기', e); trBub('⚠ 메뉴를 찾지 못했어요 · ✕ 끝내기를 눌러요'); TR.err = String(e.message || e); return; }
  if (run !== TR.run) return; TR.done = true; trBub(''); trRing(null); if (!TR.fast) trAsk();
}
function trAsk() {
  trBub(''); PaperView.tourDone('tr', EXAMPLES[TR.ex.k][0], k => { if (k === 'close') trFinish(); if (k === 'again') trRestart(); if (k === 'more') { trFinish(); trOpen(); } });   // 🎉 그림판과 한 벌
}
function trFresh() {   // 연습 종이 (빈 작업) · 도구 상태도 처음처럼
  S.P = newProject(); lastSnap = snap(); S.hist = []; S.fut = []; S.sel = null; S.tab = 'make'; S.t = 0; S.play = true;
  Object.assign(S, { pathArm: false, recArm: false, ftool: 'look', fi: 0, speed: 1, recK: 'move' }); S.pen = { tool: 'pen', w: 8, c: '#e2457b', fill: '#ffd1e1', fillOn: false, close: false, smooth: 2 }; S.pix = { c: '#ff7aa6', tool: 'pen', mirror: false }; S.popt = { e: 'inOut', turn: false, back: false };
  renderAll();
}
function trStart(ex) { if (!TR.on) { TR.keep = { snap: lastSnap, hist: S.hist, fut: S.fut, sel: S.sel, tab: S.tab }; if (window.ppMoTour) ppMoTour.begin(); } TR.on = true; TR.pause = false; TR.err = ''; trUi(); trFresh(); trPlay(ex); }   // 🎨 그림판도 기억 (예시가 그림판에서 그려요)
function trRestart() { const ex = TR.ex; if (!ex) return; const d = TB('#trDone'); if (d) d.remove(); TR.pause = false; const b = TB('#trBar [data-tr="play"]'); if (b) b.textContent = '⏸'; trFresh(); trPlay(ex); }
function trFinish() { TR.run++; const d = TB('#trDone'); if (d) d.remove(); const w = TB('#trWrap'); if (w) w.remove(); const tb = TB('#trBar'); if (tb) tb.remove(); if (!TR.on) return; TR.on = false; drag = null; S.recLive = null;
  if (window.ppMoTour) ppMoTour.end(); const K = TR.keep; S.hist = K.hist; S.fut = K.fut; S.tab = K.tab; Object.assign(S, { pathArm: false, recArm: false, speed: 1 }); restore(K.snap); S.sel = K.sel; renderAll(); toast('원래 작업으로 돌아왔어요'); }
/* 🎓 예시 보기 하나로 (도련 12-22 '모양 · 패턴 · 모션 예시보기를 합쳐 · 한 번에 다 볼 수 있게') : 고르는 창은 그림판 js/padtour.js 하나 · 여기는 카드만 (trCards) */
function trOpen() { if (window.padTour) { padTour.open(); return; } trOpen0(); }
function trCards() {
  const live = [], cards = TOURS.map(ex => { const P = mkEx(EXAMPLES[ex.k][1]), c = document.createElement('canvas'); c.width = c.height = 220; const keep = S.P; S.P = P; try { renderScene(c.getContext('2d'), P.dur * .55, 220, false); } finally { S.P = keep; } live.push([P, c.getContext('2d')]);
    return { view: c, name: EXAMPLES[ex.k][0], tags: [...new Set(P.layers.map(l => TYPE_N[l.type]))].map(u => ['mo', u]), tip: ex.d }; });
  const run = m => { const t0 = performance.now(), tick = now => { if (!m.isConnected) return; const keep = S.P;
    try { for (const [P, g] of live) { S.P = P; g.clearRect(0, 0, 220, 220); renderScene(g, ((now - t0) / 1000) % P.dur, 220, false); } } finally { S.P = keep; } requestAnimationFrame(tick); }; requestAnimationFrame(tick); };
  return { cards, run };
}
function trOpen0() {   // 고르는 창 (카드 = 그 예시의 한 장면 미리보기 · 쓴 것 · 어떻게)
  const live = [], cards = TOURS.map(ex => { const P = mkEx(EXAMPLES[ex.k][1]), c = document.createElement('canvas'); c.width = c.height = 220; const keep = S.P; S.P = P; try { renderScene(c.getContext('2d'), P.dur * .55, 220, false); } finally { S.P = keep; } live.push([P, c.getContext('2d')]);   // 🎞 미리보기 = 움직여요 (도련 12-14) · 창이 닫히면 멈춰요
    return { view: c, name: EXAMPLES[ex.k][0], tags: [...new Set(P.layers.map(l => TYPE_N[l.type]))].map(u => ['mo', u]), tip: ex.d }; });
  const m = PaperView.tourPick({ id: 'trPick', sub: '예시를 누르면 마우스가 움직이며 만들어요 · 지금 작업은 그대로 두고 연습 종이에서', cards, pick: i => { trStart(TOURS[i]); } });   // 🎓 고르는 창 = 그림판과 한 벌
  const t0 = performance.now(), tick = now => { if (!m.isConnected) return; const keep = S.P;
    try { for (const [P, g] of live) { S.P = P; g.clearRect(0, 0, 220, 220); renderScene(g, ((now - t0) / 1000) % P.dur, 220, false); } } finally { S.P = keep; } requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}
window.fxTour = { open: trOpen, cards: trCards, start: i => trStart(TOURS[i]), finish: trFinish, TOURS, get state() { return { on: TR.on, i: TR.i, n: TR.ex ? TR.ex.s.length : 0, done: TR.done, err: TR.err }; }, set fast(v) { TR.fast = !!v; } };

// ════════ 18. 예시 뜯어보기 = 🎓 예시 구경하기가 만든 결과 그대로 (도련 12-14 '구경하기가 뜯어보기를 똑같이') · 만드는 법 = tour.js TOURS · 고치면 tests 의 gen_ex.py 로 다시 뽑아요
const EX_DATA = {
  mbow: {"v":1,"dur":2,"fps":15,"loop":true,"bg":"light","layers":[{"id":"mbow1","name":"🔀 모양 1","type":"morph","vis":true,"t0":0,"t1":2,"x":256,"y":256,"s":140,"r":0,"o":100,"keys":{},"look":{"blend":"source-over","outline":{"on":false,"w":6,"c":"#ffffff"},"shadow":{"on":false,"x":4,"y":6,"b":8,"c":"#6b3a4a","a":35},"glow":{"on":false,"b":16,"c":"#ffd0e4","a":90},"fx":[]},"my":null,"move":{"ein":null,"eout":null},"clip":false,"lock":false,"flt":{},"scat":{"n":1,"w":320,"h":220,"s0":60,"s1":120,"rot":30,"seed":1,"desync":true},"mp":{"nodes":[{"n":"모양 1 · 모양 1","sh":{"steps":[{"t":"arc","on":true,"v":{"x":50,"y":0,"r":56,"ri":0,"span":180,"rot":-90}},{"t":"mirror","on":true,"v":{"ax":"좌우","o":0}}],"ox":0,"oy":0,"sx":1,"sy":1,"r":0,"c":"#4a7cf0"},"id":"2_0"},{"n":"모양 1 · 모양 2","sh":{"steps":[{"t":"circle","on":true,"v":{"x":0,"y":0,"r":24}},{"t":"xf","on":true,"v":{"dx":0,"dy":-40,"a":0,"sx":1,"sy":1.9}},{"t":"polarRep","on":true,"v":{"n":4,"a0":45}}],"ox":0,"oy":0,"sx":1,"sy":1,"r":0,"c":"#3dbb7a"},"id":"2_1"}],"back":"pp","hold":0.3,"ease":"inOut"}}]},
  mstar: {"v":1,"dur":2,"fps":15,"loop":true,"bg":"light","layers":[{"id":"mstar1","name":"🔀 모양 1","type":"morph","vis":true,"t0":0,"t1":2,"x":256,"y":256,"s":120,"r":0,"o":100,"keys":{},"look":{"blend":"source-over","outline":{"on":false,"w":6,"c":"#ffffff"},"shadow":{"on":false,"x":4,"y":6,"b":8,"c":"#6b3a4a","a":35},"glow":{"on":false,"b":16,"c":"#ffd0e4","a":90},"fx":[]},"my":null,"move":{"ein":null,"eout":null},"clip":false,"lock":false,"flt":{},"scat":{"n":1,"w":320,"h":220,"s0":60,"s1":120,"rot":30,"seed":1,"desync":true},"mp":{"nodes":[{"n":"모양 1 · 모양 1","sh":{"steps":[{"t":"circle","on":true,"v":{"x":0,"y":0,"r":70}}],"ox":0,"oy":0,"sx":1,"sy":1,"r":0,"c":"#ffd23f"},"id":"26_0"},{"n":"모양 1 · 모양 2","sh":{"steps":[{"t":"box","on":true,"v":{"x":0,"y":0,"w":100,"h":100,"rr":8,"rot":45}}],"ox":0,"oy":0,"sx":1,"sy":1,"r":0,"c":"#ff6f7d"},"id":"26_1"},{"n":"모양 1 · 모양 3","sh":{"steps":[{"t":"star","on":true,"v":{"x":0,"y":0,"n":5,"r":78,"ri":0.45,"rr":0,"rot":0}}],"ox":0,"oy":0,"sx":1,"sy":1,"r":0,"c":"#4a7cf0"},"id":"26_2"}],"back":"loop","hold":0.2,"ease":"pop"}}]},
  mdot: {"v":1,"dur":2,"fps":15,"loop":true,"bg":"light","layers":[{"id":"mdot1","name":"🔀 모양 1","type":"morph","vis":true,"t0":0,"t1":2,"x":256,"y":256,"s":150,"r":0,"o":100,"keys":{},"look":{"blend":"source-over","outline":{"on":false,"w":6,"c":"#ffffff"},"shadow":{"on":false,"x":4,"y":6,"b":8,"c":"#6b3a4a","a":35},"glow":{"on":false,"b":16,"c":"#ffd0e4","a":90},"fx":[]},"my":null,"move":{"ein":null,"eout":null},"clip":false,"lock":false,"flt":{},"scat":{"n":1,"w":320,"h":220,"s0":60,"s1":120,"rot":30,"seed":1,"desync":true},"mp":{"nodes":[{"n":"모양 1 · 모양 1","sh":{"steps":[{"t":"circle","on":true,"v":{"x":0,"y":0,"r":24}},{"t":"xf","on":true,"v":{"dx":0,"dy":-50,"a":0,"sx":1,"sy":1}},{"t":"polarRep","on":true,"v":{"n":4,"a0":45}}],"ox":0,"oy":0,"sx":1,"sy":1,"r":0,"c":"#ffd23f"},"id":"46_0"},{"n":"모양 1 · 모양 2","sh":{"steps":[{"t":"poly","on":true,"v":{"x":0,"y":0,"n":3,"r":32,"rr":3,"rot":0}},{"t":"xf","on":true,"v":{"dx":0,"dy":-50,"a":0,"sx":1,"sy":1}},{"t":"polarRep","on":true,"v":{"n":4,"a0":45}}],"ox":0,"oy":0,"sx":1,"sy":1,"r":0,"c":"#4a7cf0"},"id":"46_1"}],"back":"pp","hold":0.35,"ease":"lin"}}]},
  mpin: {"v":1,"dur":2,"fps":15,"loop":true,"bg":"light","layers":[{"id":"mpin1","name":"🔀 모양 1","type":"morph","vis":true,"t0":0,"t1":2,"x":256,"y":256,"s":130,"r":0,"o":100,"keys":{},"look":{"blend":"source-over","outline":{"on":false,"w":6,"c":"#ffffff"},"shadow":{"on":false,"x":4,"y":6,"b":8,"c":"#6b3a4a","a":35},"glow":{"on":false,"b":16,"c":"#ffd0e4","a":90},"fx":[]},"my":null,"move":{"ein":null,"eout":null},"clip":false,"lock":false,"flt":{},"scat":{"n":1,"w":320,"h":220,"s0":60,"s1":120,"rot":30,"seed":1,"desync":true},"mp":{"nodes":[{"n":"모양 1 · 모양 1","sh":{"steps":[{"t":"arc","on":true,"v":{"x":0,"y":0,"r":75,"ri":0,"span":90,"rot":45}},{"t":"polarRep","on":true,"v":{"n":4,"a0":0}}],"ox":0,"oy":0,"sx":1,"sy":1,"r":0,"c":"#ff6f7d"},"id":"105_0"},{"n":"모양 1 · 모양 2","sh":{"steps":[{"t":"circle","on":true,"v":{"x":0,"y":0,"r":22}},{"t":"xf","on":true,"v":{"dx":0,"dy":-40,"a":0,"sx":1,"sy":1.6}},{"t":"polarRep","on":true,"v":{"n":5,"a0":0}},{"t":"circle","on":true,"v":{"x":0,"y":0,"r":26,"mode":"＋ 합","sk":0}}],"ox":0,"oy":0,"sx":1,"sy":1,"r":0,"c":"#ff8a3d"},"id":"105_1"},{"n":"모양 1 · 모양 3","sh":{"steps":[{"t":"circle","on":true,"v":{"x":0,"y":0,"r":60}}],"ox":0,"oy":0,"sx":1,"sy":1,"r":0,"c":"#ffd23f"},"id":"105_2"}],"back":"loop","hold":0.15,"ease":"inOut"}}]},
  heart: {"v":1,"dur":1.6,"fps":24,"loop":true,"bg":"light","layers":[{"id":"heart1","name":"선 그림","type":"vector","vis":true,"t0":0,"t1":1.6,"x":256,"y":262,"s":130,"r":0,"o":100,"keys":{},"look":{"blend":"source-over","outline":{"on":false,"w":6,"c":"#ffffff"},"shadow":{"on":true,"x":4,"y":6,"b":8,"c":"#6b3a4a","a":35},"glow":{"on":false,"b":16,"c":"#ffd0e4","a":90},"fx":[{"k":"my","a":100,"mode":"source-atop","tile":null,"lay":"grid","ts":20,"cnt":24,"seed":3,"cm":"rib","cols":[{"p":0,"c":"#ffffff"},{"p":1,"c":"#ffffff"}],"bw":36,"hard":false,"one":true,"pos":0.5,"ang":30,"n":1,"op":[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],"edge":0,"bl":0,"wv":{"k":"warp","dir":"y","prof":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"amp":6,"rep":2,"n":1,"steps":0,"jit":false,"on":false},"lt":{"on":false,"x":0.32,"y":0.28,"r":0.3,"soft":70,"c":"#ffffff","pth":null,"sx":1,"rot":0}},{"k":"my","a":100,"mode":"source-atop","tile":{"w":8,"h":8,"d":["","","","#ffe27a","","","","","","","","#ffe27a","","","","","","","","#ffe27a","","","","","#ffe27a","#ffe27a","#ffe27a","#ffe27a","#ffe27a","#ffe27a","#ffe27a","","","","","#ffe27a","","","","","","","","#ffe27a","","","","","","","","#ffe27a","","","","","","","","","","","",""]},"lay":"scatter","ts":12,"cnt":14,"seed":3,"cm":"own","cols":[{"p":0,"c":"#ff9bb9"},{"p":1,"c":"#c9a8ff"}],"bw":120,"hard":false,"one":false,"pos":0.5,"ang":30,"n":0,"op":[0.02,0.386,0.706,0.904,0.945,0.823,0.558,0.198,0.02,0.02,0.02,0.02,0.02,0.02,0.02,0.02],"edge":0,"bl":0,"wv":{"k":"warp","dir":"y","prof":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"amp":6,"rep":2,"n":1,"steps":0,"jit":false,"on":false},"lt":{"on":false,"x":0.32,"y":0.28,"r":0.3,"soft":70,"c":"#ffffff","pth":null,"sx":1,"rot":0}}]},"my":{"dx":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"dy":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"rot":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"sc":[100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100],"sq":[0,1.3,2.5,3.5,4.3,4.8,5,4.8,4.3,3.5,2.5,1.3,0,-1.3,-2.5,-3.5,-4.3,-4.8,-5,-4.8,-4.3,-3.5,-2.5,-1.3,0,1.3,2.5,3.5,4.3,4.8,5,4.8,4.3,3.5,2.5,1.3,0,-1.3,-2.5,-3.5,-4.3,-4.8,-5,-4.8,-4.3,-3.5,-2.5,-1.3],"fp":[100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100]},"move":{"ein":{"d":0.4,"s":[1.6,28.578,51.945,70.58,84.965,95.579,102.903,107.417,109.601,109.935,108.901,106.977,104.645,102.385,100.676,100],"o":[100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100],"x":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"y":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"r":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"dr":[100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100]},"eout":null},"clip":false,"lock":false,"depth":0,"flt":{},"scat":{"n":1,"w":320,"h":220,"s0":60,"s1":120,"rot":30,"seed":1,"desync":true},"vec":{"strokes":[{"p":[0,-26,0,-26.2,0.1,-26.6,0.2,-27.1,0.3,-27.9,0.5,-28.7,0.6,-29.5,0.9,-30.3,1.2,-31.2,1.5,-32.1,1.9,-33.1,2.3,-34.1,2.8,-35.2,3.4,-36.3,4,-37.4,4.8,-38.6,5.5,-39.7,6.4,-40.9,7.3,-42,8.3,-43.2,9.4,-44.3,10.5,-45.4,11.7,-46.4,13,-47.4,14.3,-48.3,15.7,-49.2,17.2,-50,18.7,-50.8,20.3,-51.4,21.9,-52,23.5,-52.5,25.2,-52.9,27,-53.2,28.7,-53.4,30.5,-53.5,32.3,-53.5,34.1,-53.4,35.9,-53.2,37.7,-52.9,39.5,-52.4,41.2,-51.9,43,-51.3,44.7,-50.6,46.4,-49.7,48,-48.8,49.6,-47.8,51.1,-46.7,52.6,-45.5,54,-44.3,55.3,-42.9,56.5,-41.5,57.7,-40.1,58.8,-38.5,59.7,-37,60.6,-35.3,61.4,-33.7,62.1,-31.9,62.6,-30.2,63.1,-28.4,63.4,-26.6,63.7,-24.8,63.8,-22.9,63.8,-21.1,63.7,-19.2,63.4,-17.3,63.1,-15.4,62.6,-13.6,62.1,-11.7,61.4,-9.9,60.6,-8,59.7,-6.2,58.8,-4.3,57.7,-2.5,56.5,-0.7,55.3,1,54,2.8,52.6,4.5,51.1,6.3,49.6,8,48,9.7,46.4,11.3,44.7,13,43,14.6,41.2,16.2,39.5,17.8,37.7,19.4,35.9,21,34.1,22.6,32.3,24.1,30.5,25.7,28.7,27.2,27,28.7,25.2,30.2,23.5,31.7,21.9,33.1,20.3,34.6,18.7,36,17.2,37.4,15.7,38.8,14.3,40.2,13,41.6,11.7,42.9,10.5,44.2,9.4,45.5,8.3,46.8,7.3,48,6.4,49.2,5.5,50.3,4.8,51.4,4,52.5,3.4,53.5,2.8,54.5,2.3,55.4,1.9,56.3,1.5,57.1,1.2,57.9,0.9,58.6,0.6,59,0.2,59,-0.3,58.6,-0.8,57.9,-1.3,57.1,-1.8,56.3,-2.3,55.4,-2.8,54.5,-3.4,53.5,-4,52.5,-4.8,51.4,-5.5,50.3,-6.4,49.2,-7.3,48,-8.3,46.8,-9.4,45.5,-10.5,44.2,-11.7,42.9,-13,41.6,-14.3,40.2,-15.7,38.8,-17.2,37.4,-18.7,36,-20.3,34.6,-21.9,33.1,-23.5,31.7,-25.2,30.2,-27,28.7,-28.7,27.2,-30.5,25.7,-32.3,24.1,-34.1,22.6,-35.9,21,-37.7,19.4,-39.5,17.8,-41.2,16.2,-43,14.6,-44.7,13,-46.4,11.3,-48,9.7,-49.6,8,-51.1,6.3,-52.6,4.5,-54,2.8,-55.3,1,-56.5,-0.7,-57.7,-2.5,-58.8,-4.3,-59.7,-6.2,-60.6,-8,-61.4,-9.9,-62.1,-11.7,-62.6,-13.6,-63.1,-15.4,-63.4,-17.3,-63.7,-19.2,-63.8,-21.1,-63.8,-22.9,-63.7,-24.8,-63.4,-26.6,-63.1,-28.4,-62.6,-30.2,-62.1,-31.9,-61.4,-33.7,-60.6,-35.3,-59.7,-37,-58.8,-38.5,-57.7,-40.1,-56.5,-41.5,-55.3,-42.9,-54,-44.3,-52.6,-45.5,-51.1,-46.7,-49.6,-47.8,-48,-48.8,-46.4,-49.7,-44.7,-50.6,-43,-51.3,-41.2,-51.9,-39.5,-52.4,-37.7,-52.9,-35.9,-53.2,-34.1,-53.4,-32.3,-53.5,-30.5,-53.5,-28.7,-53.4,-27,-53.2,-25.2,-52.9,-23.5,-52.5,-21.9,-52,-20.3,-51.4,-18.7,-50.8,-17.2,-50,-15.7,-49.2,-14.3,-48.3,-13,-47.4,-11.7,-46.4,-10.5,-45.4,-9.4,-44.3,-8.3,-43.2,-7.3,-42,-6.4,-40.9,-5.5,-39.7,-4.8,-38.6,-4,-37.4,-3.4,-36.3,-2.8,-35.2,-2.3,-34.1,-1.9,-33.1,-1.5,-32.1,-1.2,-31.2,-0.9,-30.3,-0.6,-29.5,-0.5,-28.7,-0.3,-27.9,-0.2,-27.1,-0.1,-26.6,0,-26.2,0,-26],"w":7,"c":"#ffffff","f":"#ff7aa6","z":true}],"seq":true}},{"id":"heart2","name":"알갱이 무리","type":"fx","vis":true,"t0":0.125,"t1":1.6,"x":256,"y":256,"s":100,"r":0,"o":100,"keys":{},"look":{"blend":"source-over","outline":{"on":false,"w":6,"c":"#ffffff"},"shadow":{"on":false,"x":4,"y":6,"b":8,"c":"#6b3a4a","a":35},"glow":{"on":false,"b":16,"c":"#ffd0e4","a":90},"fx":[]},"my":null,"move":{"ein":null,"eout":null},"clip":false,"lock":false,"depth":0,"flt":{},"scat":{"n":1,"w":320,"h":220,"s0":60,"s1":120,"rot":30,"seed":1,"desync":true},"fx":{"shape":"spr","src":"","frames":[{"w":8,"h":8,"d":["","#ff7aa6","#ff7aa6","","","#ff7aa6","#ff7aa6","","#ff7aa6","#ffc2d6","#ffc2d6","#ff7aa6","#ff7aa6","#ffc2d6","#ffc2d6","#ff7aa6","#ff7aa6","#ffc2d6","#ffffff","#ffc2d6","#ffc2d6","#ffc2d6","#ffc2d6","#ff7aa6","#ff7aa6","#ffc2d6","#ffc2d6","#ffc2d6","#ffc2d6","#ffc2d6","#ffc2d6","#ff7aa6","","#ff7aa6","#ffc2d6","#ffc2d6","#ffc2d6","#ffc2d6","#ff7aa6","","","","#ff7aa6","#ffc2d6","#ffc2d6","#ff7aa6","","","","","","#ff7aa6","#ff7aa6","","","","","","","","","","",""]}],"fcyc":1,"tint":true,"emit":"ring","esz":62,"out":true,"paint":[],"fly":null,"flyW":24,"flat":1,"trail":0,"trailK":"dot","tap":false,"rate":0,"burst":16,"life":0.9,"spd":190,"dir":-90,"spread":16,"gx":0,"gy":160,"drag":2.2,"swirl":0,"wob":0,"wobf":2,"spin":160,"align":false,"att":0,"ax":0,"ay":-120,"sz":1.3,"rand":40,"tw":0,"world":true,"seed":7,"cs":[0.4,0.6,0.8,1,0.94,0.88,0.82,0.76,0.7,0.64,0.58,0.52,0.46,0.4,0.34,0.28],"ca":[0.4,1,1,1,1,1,1,1,1,1,1,0.8,0.6,0.4,0.2,0],"cd":[0,0.067,0.133,0.2,0.267,0.333,0.4,0.467,0.533,0.6,0.667,0.733,0.8,0.867,0.933,1],"cols":[{"p":0,"c":"#ffd1e1"},{"p":0.5,"c":"#ff7aa6"},{"p":1,"c":"#ffffff"}]}}]},
  bear: {"v":1,"dur":2,"fps":24,"loop":true,"bg":"light","layers":[{"id":"bear1","name":"그림","type":"pixel","vis":true,"t0":0.0,"t1":2,"x":256,"y":236,"s":105,"r":0,"o":100,"keys":{},"look":{"blend":"source-over","outline":{"on":true,"w":6,"c":"#ffffff"},"shadow":{"on":true,"x":4,"y":6,"b":8,"c":"#6b3a4a","a":35},"glow":{"on":false,"b":16,"c":"#ffd0e4","a":90},"fx":[]},"my":{"dx":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"dy":[0,-2.1,-4,-5.7,-6.9,-7.7,-8,-7.7,-6.9,-5.7,-4,-2.1,0,2.1,4,5.7,6.9,7.7,8,7.7,6.9,5.7,4,2.1,0,-2.1,-4,-5.7,-6.9,-7.7,-8,-7.7,-6.9,-5.7,-4,-2.1,0,2.1,4,5.7,6.9,7.7,8,7.7,6.9,5.7,4,2.1],"rot":[4,4,3.9,3.7,3.5,3.2,2.8,2.4,2,1.5,1,0.5,0,-0.5,-1,-1.5,-2,-2.4,-2.8,-3.2,-3.5,-3.7,-3.9,-4,-4,-4,-3.9,-3.7,-3.5,-3.2,-2.8,-2.4,-2,-1.5,-1,-0.5,0,0.5,1,1.5,2,2.4,2.8,3.2,3.5,3.7,3.9,4],"sc":[100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100],"sq":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"fp":[100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100]},"move":{"ein":null,"eout":null},"clip":false,"lock":false,"depth":0,"flt":{},"scat":{"n":1,"w":320,"h":220,"s0":60,"s1":120,"rot":30,"seed":1,"desync":true},"px":{"w":16,"h":16,"d":["","","","","","","","","","","","","","","","","","#6b3a4a","#6b3a4a","#6b3a4a","","","","","","","","","#6b3a4a","#6b3a4a","#6b3a4a","","#6b3a4a","#e0a878","#e0a878","#e0a878","#6b3a4a","","","","","","","#6b3a4a","#e0a878","#e0a878","#e0a878","#6b3a4a","#6b3a4a","#e0a878","#ff9bb9","#e0a878","#e0a878","#6b3a4a","#6b3a4a","#6b3a4a","#6b3a4a","#6b3a4a","#6b3a4a","#e0a878","#e0a878","#ff9bb9","#e0a878","#6b3a4a","","#6b3a4a","#e0a878","#e0a878","#e0a878","#e0a878","#e0a878","#e0a878","#e0a878","#e0a878","#e0a878","#e0a878","#e0a878","#e0a878","#6b3a4a","","","#6b3a4a","#e0a878","#e0a878","#e0a878","#e0a878","#e0a878","#e0a878","#e0a878","#e0a878","#e0a878","#e0a878","#e0a878","#e0a878","#6b3a4a","","#6b3a4a","#e0a878","#e0a878","#e0a878","#e0a878","#e0a878","#e0a878","#e0a878","#e0a878","#e0a878","#e0a878","#e0a878","#e0a878","#e0a878","#e0a878","#6b3a4a","#6b3a4a","#e0a878","#e0a878","#e0a878","#6b3a4a","#e0a878","#e0a878","#e0a878","#e0a878","#e0a878","#e0a878","#6b3a4a","#e0a878","#e0a878","#e0a878","#6b3a4a","#6b3a4a","#e0a878","#e0a878","#e0a878","#6b3a4a","#e0a878","#e0a878","#e0a878","#e0a878","#e0a878","#e0a878","#6b3a4a","#e0a878","#e0a878","#e0a878","#6b3a4a","#6b3a4a","#e0a878","#e0a878","#e0a878","#e0a878","#e0a878","#fbe3c6","#fbe3c6","#fbe3c6","#fbe3c6","#e0a878","#e0a878","#e0a878","#e0a878","#e0a878","#6b3a4a","#6b3a4a","#e0a878","#ff9bb9","#ff9bb9","#e0a878","#fbe3c6","#fbe3c6","#6b3a4a","#6b3a4a","#fbe3c6","#fbe3c6","#e0a878","#ff9bb9","#ff9bb9","#e0a878","#6b3a4a","#6b3a4a","#e0a878","#e0a878","#e0a878","#e0a878","#e0a878","#fbe3c6","#fbe3c6","#fbe3c6","#fbe3c6","#e0a878","#e0a878","#e0a878","#e0a878","#e0a878","#6b3a4a","","#6b3a4a","#e0a878","#e0a878","#e0a878","#e0a878","#e0a878","#e0a878","#e0a878","#e0a878","#e0a878","#e0a878","#e0a878","#e0a878","#6b3a4a","","","","#6b3a4a","#e0a878","#e0a878","#e0a878","#e0a878","#e0a878","#e0a878","#e0a878","#e0a878","#e0a878","#e0a878","#6b3a4a","","","","","","#6b3a4a","#6b3a4a","#6b3a4a","#6b3a4a","#6b3a4a","#6b3a4a","#6b3a4a","#6b3a4a","#6b3a4a","#6b3a4a","","","","","","","","","","","","","","","","","","",""]}},{"id":"bear2","name":"알갱이 무리","type":"fx","vis":true,"t0":0.0,"t1":2,"x":256,"y":345,"s":100,"r":0,"o":100,"keys":{},"look":{"blend":"source-over","outline":{"on":false,"w":6,"c":"#ffffff"},"shadow":{"on":false,"x":4,"y":6,"b":8,"c":"#6b3a4a","a":35},"glow":{"on":true,"b":16,"c":"#ffd0e4","a":90},"fx":[{"k":"my","a":100,"mode":"screen","tile":null,"lay":"grid","ts":20,"cnt":24,"seed":3,"cm":"rib","cols":[{"p":0,"c":"#ff7aa6"},{"p":1,"c":"#ff7aa6"},{"p":0.2,"c":"#ffe27a"},{"p":0.4,"c":"#c9a8ff"},{"p":0.6,"c":"#aabbb7"},{"p":0.8,"c":"#d59baf"}],"bw":26,"hard":false,"one":false,"pos":0.5,"ang":30,"n":1,"op":[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],"edge":0,"bl":0,"wv":{"k":"warp","dir":"y","prof":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"amp":6,"rep":2,"n":1,"steps":0,"jit":false,"on":false},"lt":{"on":false,"x":0.32,"y":0.28,"r":0.3,"soft":70,"c":"#ffffff","pth":null,"sx":1,"rot":0}}]},"my":null,"move":{"ein":null,"eout":null},"clip":false,"lock":false,"depth":0,"flt":{},"scat":{"n":1,"w":320,"h":220,"s0":60,"s1":120,"rot":30,"seed":1,"desync":true},"fx":{"shape":"spr","src":"","frames":[{"w":8,"h":8,"d":["","","#ffffff","#ffffff","#ffffff","","","","","#ffffff","","","","#ffffff","","","#ffffff","","","","","","#ffffff","","#ffffff","","","","","","#ffffff","","#ffffff","","","","","","#ffffff","","","#ffffff","","","","#ffffff","","","","","#ffffff","#ffffff","#ffffff","","","","","","","","","","",""]}],"fcyc":1,"tint":true,"emit":"line","esz":60,"out":false,"paint":[],"fly":null,"flyW":24,"flat":1,"trail":0,"trailK":"dot","tap":false,"rate":5,"burst":0,"life":2.6,"spd":70,"dir":-90,"spread":40,"gx":0,"gy":-15,"drag":0.3,"swirl":0,"wob":14,"wobf":0.8,"spin":0,"align":false,"att":0,"ax":0,"ay":-120,"sz":1.4,"rand":55,"tw":0,"world":true,"seed":7,"cs":[0.55,0.58,0.61,0.64,0.67,0.7,0.73,0.76,0.79,0.82,0.85,0.88,0.91,0.94,0.97,0.999],"ca":[0,0.556,1,1,1,1,1,1,1,1,1,0.889,0.667,0.444,0.222,0],"cd":[0,0.067,0.133,0.2,0.267,0.333,0.4,0.467,0.533,0.6,0.667,0.733,0.8,0.867,0.933,1],"cols":[{"p":0,"c":"#9fd8ff"},{"p":0.5,"c":"#ffc2dc"},{"p":1,"c":"#ffffff"},{"p":0.5,"c":"#d8b8ff"}]}}]},
  hand: {"v":1,"dur":2,"fps":24,"loop":true,"bg":"paper","layers":[{"id":"hand1","name":"선 그림","type":"vector","vis":true,"t0":0.0,"t1":2,"x":256,"y":256,"s":100,"r":0,"o":100,"keys":{"draw":[{"t":0.0,"v":0,"e":"inOut","ec":[0,0.002,0.008,0.019,0.033,0.052,0.075,0.102,0.133,0.169,0.208,0.252,0.3,0.352,0.408,0.468,0.532,0.592,0.648,0.7,0.748,0.792,0.831,0.867,0.898,0.925,0.948,0.967,0.981,0.992,0.998,1]},{"t":1.2667,"v":100,"e":"inOut","ec":[0,0.002,0.008,0.019,0.033,0.052,0.075,0.102,0.133,0.169,0.208,0.252,0.3,0.352,0.408,0.468,0.532,0.592,0.648,0.7,0.748,0.792,0.831,0.867,0.898,0.925,0.948,0.967,0.981,0.992,0.998,1]}]},"look":{"blend":"source-over","outline":{"on":false,"w":6,"c":"#ffffff"},"shadow":{"on":false,"x":4,"y":6,"b":8,"c":"#6b3a4a","a":35},"glow":{"on":true,"b":10,"c":"#ffc2d6","a":90},"fx":[{"k":"warp","dir":"x","prof":[-0.365,-0.093,-0.613,0.688,-0.475,0.743,0.711,0.681,-0.38,0.116,-0.101,-0.397,-0.101,0.694,-0.394,0.049,0.309,-0.002,-0.728,0.405,-0.531,-0.26,0.395,0.197,-0.587,-0.075,-0.433,-0.257,-0.504,0.049,-0.079,0.49,0.217,-0.23,0.019,0.052,-0.251,0.51,-0.668,-0.203,-0.58,-0.543,-0.105,-0.123,0.129,-0.754,-0.472,0.398],"amp":1.5,"rep":3,"n":1,"steps":10,"jit":true}]},"my":null,"move":{"ein":null,"eout":null},"clip":false,"lock":false,"depth":0,"flt":{},"scat":{"n":1,"w":320,"h":220,"s0":60,"s1":120,"rot":30,"seed":1,"desync":true},"vec":{"strokes":[{"p":[0,-44.2,0.1,-44.5,0.2,-45.2,0.3,-46.1,0.5,-47.4,0.8,-48.8,1.1,-50.2,1.5,-51.6,2,-53.1,2.5,-54.6,3.2,-56.3,3.9,-58,4.8,-59.9,5.8,-61.7,6.9,-63.7,8.1,-65.6,9.4,-67.6,10.9,-69.5,12.4,-71.5,14.1,-73.4,15.9,-75.3,17.9,-77.1,19.9,-78.9,22.1,-80.6,24.4,-82.2,26.7,-83.7,29.2,-85,31.8,-86.3,34.5,-87.4,37.2,-88.4,40,-89.2,42.9,-89.9,45.8,-90.4,48.8,-90.8,51.8,-90.9,54.9,-90.9,57.9,-90.7,61,-90.4,64,-89.8,67.1,-89.1,70.1,-88.2,73.1,-87.2,76,-85.9,78.8,-84.5,81.6,-83,84.3,-81.3,86.9,-79.4,89.4,-77.4,91.8,-75.3,94,-73,96.1,-70.6,98.1,-68.1,99.9,-65.5,101.6,-62.8,103.1,-60.1,104.4,-57.2,105.5,-54.3,106.5,-51.3,107.2,-48.3,107.8,-45.2,108.2,-42.1,108.4,-38.9,108.4,-35.8,108.2,-32.6,107.8,-29.4,107.2,-26.3,106.5,-23.1,105.5,-19.9,104.4,-16.7,103.1,-13.6,101.6,-10.5,99.9,-7.4,98.1,-4.3,96.1,-1.3,94,1.8,91.8,4.7,89.4,7.7,86.9,10.6,84.3,13.5,81.6,16.4,78.8,19.3,76,22.1,73.1,24.9,70.1,27.6,67.1,30.3,64,33,61,35.7,57.9,38.4,54.9,41,51.8,43.6,48.8,46.2,45.8,48.8,42.9,51.3,40,53.8,37.2,56.3,34.5,58.8,31.8,61.2,29.2,63.6,26.7,66,24.4,68.4,22.1,70.7,19.9,73,17.9,75.2,15.9,77.4,14.1,79.5,12.4,81.6,10.9,83.6,9.4,85.6,8.1,87.5,6.9,89.3,5.8,91,4.8,92.7,3.9,94.3,3.2,95.7,2.5,97.1,2,98.4,1.5,99.6,1.1,100.7,0.8,101.7,0.5,102.5,0.4,103.3,0.2,103.6,0,103.6,-0.2,103.3,-0.5,102.5,-0.8,101.7,-1.1,100.7,-1.5,99.6,-2,98.4,-2.5,97.1,-3.2,95.7,-3.9,94.3,-4.8,92.7,-5.8,91,-6.9,89.3,-8.1,87.5,-9.4,85.6,-10.9,83.6,-12.4,81.6,-14.1,79.5,-15.9,77.4,-17.9,75.2,-19.9,73,-22.1,70.7,-24.4,68.4,-26.7,66,-29.2,63.6,-31.8,61.2,-34.5,58.8,-37.2,56.3,-40,53.8,-42.9,51.3,-45.8,48.8,-48.8,46.2,-51.8,43.6,-54.9,41,-57.9,38.4,-61,35.7,-64,33,-67.1,30.3,-70.1,27.6,-73.1,24.9,-76,22.1,-78.8,19.3,-81.6,16.4,-84.3,13.5,-86.9,10.6,-89.4,7.7,-91.8,4.7,-94,1.8,-96.1,-1.3,-98.1,-4.3,-99.9,-7.4,-101.6,-10.5,-103.1,-13.6,-104.4,-16.7,-105.5,-19.9,-106.5,-23.1,-107.2,-26.3,-107.8,-29.4,-108.2,-32.6,-108.4,-35.8,-108.4,-38.9,-108.2,-42.1,-107.8,-45.2,-107.2,-48.3,-106.5,-51.3,-105.5,-54.3,-104.4,-57.2,-103.1,-60.1,-101.6,-62.8,-99.9,-65.5,-98.1,-68.1,-96.1,-70.6,-94,-73,-91.8,-75.3,-89.4,-77.4,-86.9,-79.4,-84.3,-81.3,-81.6,-83,-78.8,-84.5,-76,-85.9,-73.1,-87.2,-70.1,-88.2,-67.1,-89.1,-64,-89.8,-61,-90.4,-57.9,-90.7,-54.9,-90.9,-51.8,-90.9,-48.8,-90.8,-45.8,-90.4,-42.9,-89.9,-40,-89.2,-37.2,-88.4,-34.5,-87.4,-31.8,-86.3,-29.2,-85,-26.7,-83.7,-24.4,-82.2,-22.1,-80.6,-19.9,-78.9,-17.9,-77.1,-15.9,-75.3,-14.1,-73.4,-12.4,-71.5,-10.9,-69.5,-9.4,-67.6,-8.1,-65.6,-6.9,-63.7,-5.8,-61.7,-4.8,-59.9,-3.9,-58,-3.2,-56.3,-2.5,-54.6,-2,-53.1,-1.5,-51.6,-1.1,-50.2,-0.8,-49,-0.5,-47.9,-0.4,-47,-0.2,-46.2,-0.1,-45.5,-0.1,-45,0,-44.7,0,-44.4,0,-44.3,0,-44.2],"w":6,"c":"#e2457b","f":"","z":false}],"seq":true}},{"id":"hand2","name":"알갱이 무리","type":"fx","vis":true,"t0":0.0,"t1":1.2666666666666666,"x":256,"y":256,"s":100,"r":0,"o":100,"keys":{},"look":{"blend":"source-over","outline":{"on":false,"w":6,"c":"#ffffff"},"shadow":{"on":false,"x":4,"y":6,"b":8,"c":"#6b3a4a","a":35},"glow":{"on":false,"b":16,"c":"#ffd0e4","a":90},"fx":[]},"my":{"dx":[0,0.3,1.3,3.4,8.1,16.2,29,46.7,68.1,89.4,105.1,107.1,92.5,67.7,38.4,9.6,-12,-41.2,-70.2,-94.4,-107.6,-104.1,-87.6,-66,-44.9,-27.6,-15.3,-7.5,-3,-0.9,-0.2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"dy":[-44.2,-45.6,-49.8,-56.7,-65.6,-75.6,-84.9,-90.5,-88.8,-77.4,-55.3,-25.6,3.8,29.8,55.3,85.3,82.2,52.8,27.5,1.2,-28.5,-57.8,-78.9,-89.4,-90.2,-84.1,-74.6,-64.7,-55.9,-49.4,-45.4,-44.2,-44.2,-44.2,-44.2,-44.2,-44.2,-44.2,-44.2,-44.2,-44.2,-44.2,-44.2,-44.2,-44.2,-44.2,-44.2,-44.2],"rot":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"sc":[100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100],"sq":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"fp":[100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100]},"move":{"ein":null,"eout":null},"clip":false,"lock":false,"depth":0,"flt":{},"scat":{"n":1,"w":320,"h":220,"s0":60,"s1":120,"rot":30,"seed":1,"desync":true},"fx":{"shape":"spr","src":"","frames":[{"w":8,"h":8,"d":["","","","#ffffff","","","","","","","","#ffffff","","","","","","","#ffffff","#ffe27a","#ffffff","","","","#ffffff","#ffffff","#ffe27a","#ffe27a","#ffe27a","#ffffff","#ffffff","","","","#ffffff","#ffe27a","#ffffff","","","","","","","#ffffff","","","","","","","","#ffffff","","","","","","","","","","","",""]}],"fcyc":1,"tint":true,"emit":"point","esz":40,"out":false,"paint":[],"fly":null,"flyW":24,"flat":1,"trail":0,"trailK":"dot","tap":false,"rate":45,"burst":0,"life":0.7,"spd":30,"dir":-90,"spread":360,"gx":0,"gy":40,"drag":1,"swirl":0,"wob":0,"wobf":2,"spin":0,"align":false,"att":0,"ax":0,"ay":-120,"sz":0.9,"rand":40,"tw":0,"world":true,"seed":7,"cs":[1,0.96,0.92,0.88,0.84,0.8,0.76,0.72,0.68,0.64,0.6,0.56,0.52,0.48,0.44,0.4],"ca":[1,0.996,0.982,0.96,0.929,0.889,0.84,0.782,0.716,0.64,0.556,0.462,0.36,0.249,0.129,0],"cd":[0,0.067,0.133,0.2,0.267,0.333,0.4,0.467,0.533,0.6,0.667,0.733,0.8,0.867,0.933,1],"cols":[{"p":0,"c":"#ffd84a"},{"p":0.5,"c":"#ff7aa6"},{"p":1,"c":"#ffffff"}]}}]},
  holo: {"v":1,"dur":2,"fps":24,"loop":true,"bg":"dark","layers":[{"id":"holo1","name":"글자","type":"text","vis":true,"t0":0.0,"t1":2,"x":256,"y":250,"s":100,"r":0,"o":100,"keys":{},"look":{"blend":"source-over","outline":{"on":true,"w":9,"c":"#ffffff"},"shadow":{"on":true,"x":4,"y":6,"b":8,"c":"#6b3a4a","a":35},"glow":{"on":false,"b":16,"c":"#ffd0e4","a":90},"fx":[{"k":"my","a":100,"mode":"overlay","tile":null,"lay":"grid","ts":20,"cnt":24,"seed":3,"cm":"rib","cols":[{"p":0,"c":"#ff7aa6"},{"p":1,"c":"#ff7aa6"},{"p":0.2,"c":"#ffe27a"},{"p":0.4,"c":"#7fdcc0"},{"p":0.6,"c":"#8fd0ff"},{"p":0.8,"c":"#c9a8ff"}],"bw":50,"hard":false,"one":false,"pos":0.5,"ang":30,"n":1,"op":[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],"edge":0,"bl":0,"wv":{"k":"warp","dir":"y","prof":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"amp":6,"rep":2,"n":1,"steps":0,"jit":false,"on":false},"lt":{"on":false,"x":0.32,"y":0.28,"r":0.3,"soft":70,"c":"#ffffff","pth":null,"sx":1,"rot":0}},{"k":"my","a":100,"mode":"source-atop","tile":null,"lay":"grid","ts":20,"cnt":24,"seed":3,"cm":"rib","cols":[{"p":0,"c":"#ffffff"},{"p":1,"c":"#ffffff"}],"bw":36,"hard":false,"one":true,"pos":0.5,"ang":30,"n":1,"op":[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],"edge":0,"bl":0,"wv":{"k":"warp","dir":"y","prof":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"amp":6,"rep":2,"n":1,"steps":0,"jit":false,"on":false},"lt":{"on":false,"x":0.32,"y":0.28,"r":0.3,"soft":70,"c":"#ffffff","pth":null,"sx":1,"rot":0}},{"k":"my","a":100,"mode":"source-atop","tile":{"w":8,"h":8,"d":["","","","#ffe27a","","","","","","","","#ffe27a","","","","","","","","#ffe27a","","","","","#ffe27a","#ffe27a","#ffe27a","#ffe27a","#ffe27a","#ffe27a","#ffe27a","","","","","#ffe27a","","","","","","","","#ffe27a","","","","","","","","#ffe27a","","","","","","","","","","","",""]},"lay":"scatter","ts":12,"cnt":30,"seed":3,"cm":"own","cols":[{"p":0,"c":"#ff9bb9"},{"p":1,"c":"#c9a8ff"}],"bw":120,"hard":false,"one":false,"pos":0.5,"ang":30,"n":0,"op":[0.02,0.386,0.706,0.904,0.945,0.823,0.558,0.198,0.02,0.02,0.02,0.02,0.02,0.02,0.02,0.02],"edge":0,"bl":0,"wv":{"k":"warp","dir":"y","prof":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"amp":6,"rep":2,"n":1,"steps":0,"jit":false,"on":false},"lt":{"on":false,"x":0.32,"y":0.28,"r":0.3,"soft":70,"c":"#ffffff","pth":null,"sx":1,"rot":0}}]},"my":{"dx":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"dy":[0,-1,-2.1,-3.1,-4,-4.9,-5.7,-6.3,-6.9,-7.4,-7.7,-7.9,-8,-7.9,-7.7,-7.4,-6.9,-6.3,-5.7,-4.9,-4,-3.1,-2.1,-1,0,1,2.1,3.1,4,4.9,5.7,6.3,6.9,7.4,7.7,7.9,8,7.9,7.7,7.4,6.9,6.3,5.7,4.9,4,3.1,2.1,1],"rot":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"sc":[100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100],"sq":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"fp":[100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100]},"move":{"ein":{"d":0.4,"s":[1.6,18.696,34.904,48.8,60.563,70.37,78.4,84.83,89.837,93.6,96.296,98.104,99.2,99.763,99.97,100],"o":[100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100],"x":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"y":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"r":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"dr":[100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100]},"eout":null},"clip":false,"lock":false,"depth":0,"flt":{},"scat":{"n":1,"w":320,"h":220,"s0":60,"s1":120,"rot":30,"seed":1,"desync":true},"txt":{"s":"말랑","size":120,"font":"round","c":"#ffd1e1","b":true}},{"id":"holo2","name":"알갱이 무리","type":"fx","vis":true,"t0":0.0,"t1":2,"x":256,"y":250,"s":100,"r":0,"o":100,"keys":{},"look":{"blend":"source-over","outline":{"on":false,"w":6,"c":"#ffffff"},"shadow":{"on":false,"x":4,"y":6,"b":8,"c":"#6b3a4a","a":35},"glow":{"on":false,"b":16,"c":"#ffd0e4","a":90},"fx":[]},"my":null,"move":{"ein":null,"eout":null},"clip":false,"lock":false,"depth":0,"flt":{},"scat":{"n":1,"w":320,"h":220,"s0":60,"s1":120,"rot":30,"seed":1,"desync":true},"fx":{"shape":"spr","src":"","frames":[{"w":8,"h":8,"d":["","","","#ffffff","","","","","","","","#ffffff","","","","","","","#ffffff","#ffe27a","#ffffff","","","","#ffffff","#ffffff","#ffe27a","#ffe27a","#ffe27a","#ffffff","#ffffff","","","","#ffffff","#ffe27a","#ffffff","","","","","","","#ffffff","","","","","","","","#ffffff","","","","","","","","","","","",""]}],"fcyc":1,"tint":true,"emit":"box","esz":150,"out":false,"paint":[],"fly":null,"flyW":24,"flat":1,"trail":0,"trailK":"dot","tap":false,"rate":6,"burst":0,"life":1.2,"spd":0,"dir":-90,"spread":50,"gx":0,"gy":0,"drag":0,"swirl":0,"wob":0,"wobf":2,"spin":0,"align":false,"att":0,"ax":0,"ay":-120,"sz":0.8,"rand":40,"tw":0,"world":true,"seed":7,"cs":[0,0.208,0.407,0.588,0.743,0.866,0.951,0.995,0.995,0.951,0.866,0.743,0.588,0.407,0.208,0],"ca":[0.999,0.999,0.999,0.999,0.999,0.999,0.999,0.999,0.999,0.999,0.999,0.999,0.999,0.999,0.999,0.999],"cd":[0,0.067,0.133,0.2,0.267,0.333,0.4,0.467,0.533,0.6,0.667,0.733,0.8,0.867,0.933,1],"cols":[{"p":0,"c":"#ffd1e1"},{"p":0.5,"c":"#ff7aa6"},{"p":1,"c":"#ffffff"}]}}]},
  snow: {"v":1,"dur":2,"fps":24,"loop":true,"bg":"dark","layers":[{"id":"snow1","name":"선 그림","type":"vector","vis":true,"t0":0.0,"t1":2,"x":400,"y":104,"s":45,"r":0,"o":100,"keys":{},"look":{"blend":"source-over","outline":{"on":false,"w":6,"c":"#ffffff"},"shadow":{"on":false,"x":4,"y":6,"b":8,"c":"#6b3a4a","a":35},"glow":{"on":true,"b":22,"c":"#fff3b0","a":90},"fx":[]},"my":null,"move":{"ein":null,"eout":null},"clip":false,"lock":false,"depth":0,"flt":{},"scat":{"n":1,"w":320,"h":220,"s0":60,"s1":120,"rot":30,"seed":1,"desync":true},"vec":{"strokes":[{"p":[60,0,60,0.6,59.9,1.8,59.7,3.5,59.5,5.9,59.3,8.2,58.9,10.5,58.4,12.8,57.9,15.1,57.3,17.4,56.5,19.6,55.7,21.8,54.8,24,53.8,26.1,52.8,28.2,51.6,30.2,50.4,32.3,49.1,34.2,47.7,36.1,46.2,38,44.7,39.7,43.1,41.5,41.5,43.1,39.7,44.7,38,46.2,36.1,47.7,34.2,49.1,32.3,50.4,30.2,51.6,28.2,52.8,26.1,53.8,24,54.8,21.8,55.7,19.6,56.5,17.4,57.3,15.1,57.9,12.8,58.4,10.5,58.9,8.2,59.3,5.9,59.5,3.5,59.7,1.2,59.8,-1.2,59.8,-3.5,59.7,-5.9,59.5,-8.2,59.3,-10.5,58.9,-12.8,58.4,-15.1,57.9,-17.4,57.3,-19.6,56.5,-21.8,55.7,-24,54.8,-26.1,53.8,-28.2,52.8,-30.2,51.6,-32.3,50.4,-34.2,49.1,-36.1,47.7,-38,46.2,-39.7,44.7,-41.5,43.1,-43.1,41.5,-44.7,39.7,-46.2,38,-47.7,36.1,-49.1,34.2,-50.4,32.3,-51.6,30.2,-52.8,28.2,-53.8,26.1,-54.8,24,-55.7,21.8,-56.5,19.6,-57.3,17.4,-57.9,15.1,-58.4,12.8,-58.9,10.5,-59.3,8.2,-59.5,5.9,-59.7,3.5,-59.8,1.2,-59.8,-1.2,-59.7,-3.5,-59.5,-5.9,-59.3,-8.2,-58.9,-10.5,-58.4,-12.8,-57.9,-15.1,-57.3,-17.4,-56.5,-19.6,-55.7,-21.8,-54.8,-24,-53.8,-26.1,-52.8,-28.2,-51.6,-30.2,-50.4,-32.3,-49.1,-34.2,-47.7,-36.1,-46.2,-38,-44.7,-39.7,-43.1,-41.5,-41.5,-43.1,-39.7,-44.7,-38,-46.2,-36.1,-47.7,-34.2,-49.1,-32.3,-50.4,-30.2,-51.6,-28.2,-52.8,-26.1,-53.8,-24,-54.8,-21.8,-55.7,-19.6,-56.5,-17.4,-57.3,-15.1,-57.9,-12.8,-58.4,-10.5,-58.9,-8.2,-59.3,-5.9,-59.5,-3.5,-59.7,-1.2,-59.8,1.2,-59.8,3.5,-59.7,5.9,-59.5,8.2,-59.3,10.5,-58.9,12.8,-58.4,15.1,-57.9,17.4,-57.3,19.6,-56.5,21.8,-55.7,24,-54.8,26.1,-53.8,28.2,-52.8,30.2,-51.6,32.3,-50.4,34.2,-49.1,36.1,-47.7,38,-46.2,39.7,-44.7,41.5,-43.1,43.1,-41.5,44.7,-39.7,46.2,-38,47.7,-36.1,49.1,-34.2,50.4,-32.3,51.6,-30.2,52.8,-28.2,53.8,-26.1,54.8,-24,55.7,-21.8,56.5,-19.6,57.3,-17.4,57.9,-15.1,58.4,-12.8,58.9,-10.5,59.3,-8.2,59.5,-5.9,59.7,-3.5,59.9,-1.8,60,-0.6,60,0],"w":0,"c":"#e2457b","f":"#ffe27a","z":true}],"seq":true}},{"id":"snow2","name":"글자","type":"text","vis":true,"t0":0.0,"t1":2,"x":256,"y":300,"s":100,"r":0,"o":100,"keys":{},"look":{"blend":"source-over","outline":{"on":false,"w":6,"c":"#ffffff"},"shadow":{"on":false,"x":4,"y":6,"b":8,"c":"#6b3a4a","a":35},"glow":{"on":true,"b":12,"c":"#c9a8ff","a":90,"add":true},"fx":[]},"my":{"dx":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"dy":[0,-0.8,-1.6,-2.3,-3,-3.7,-4.2,-4.8,-5.2,-5.5,-5.8,-5.9,-6,-5.9,-5.8,-5.5,-5.2,-4.8,-4.2,-3.7,-3,-2.3,-1.6,-0.8,0,0.8,1.6,2.3,3,3.7,4.2,4.8,5.2,5.5,5.8,5.9,6,5.9,5.8,5.5,5.2,4.8,4.2,3.7,3,2.3,1.6,0.8],"rot":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"sc":[100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100],"sq":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"fp":[100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100]},"move":{"ein":null,"eout":null},"clip":false,"lock":false,"depth":0,"flt":{},"scat":{"n":1,"w":320,"h":220,"s0":60,"s1":120,"rot":30,"seed":1,"desync":true},"txt":{"s":"포근포근","size":64,"font":"hand","c":"#ffffff","b":true}},{"id":"snow3","name":"알갱이 무리","type":"fx","vis":true,"t0":0.0,"t1":2,"x":256,"y":8,"s":100,"r":0,"o":100,"keys":{},"look":{"blend":"source-over","outline":{"on":false,"w":6,"c":"#ffffff"},"shadow":{"on":false,"x":4,"y":6,"b":8,"c":"#6b3a4a","a":35},"glow":{"on":false,"b":16,"c":"#ffd0e4","a":90},"fx":[]},"my":null,"move":{"ein":null,"eout":null},"clip":false,"lock":false,"depth":0,"flt":{},"scat":{"n":1,"w":320,"h":220,"s0":60,"s1":120,"rot":30,"seed":1,"desync":true},"fx":{"shape":"spr","src":"","frames":[{"w":8,"h":8,"d":["","","","#ffffff","","","","","","#ffffff","","#ffffff","","#ffffff","","","","","#ffffff","#ffffff","#ffffff","","","","#ffffff","#ffffff","#ffffff","#ffffff","#ffffff","#ffffff","#ffffff","","","","#ffffff","#ffffff","#ffffff","","","","","#ffffff","","#ffffff","","#ffffff","","","","","","#ffffff","","","","","","","","","","","",""]}],"fcyc":1,"tint":false,"emit":"line","esz":290,"out":false,"paint":[],"fly":null,"flyW":24,"flat":1,"trail":0,"trailK":"dot","tap":false,"rate":9,"burst":0,"life":5.5,"spd":35,"dir":90,"spread":15,"gx":0,"gy":12,"drag":0.2,"swirl":0,"wob":12,"wobf":0.6,"spin":0,"align":false,"att":0,"ax":0,"ay":-120,"sz":1.2,"rand":60,"tw":0,"world":true,"seed":7,"cs":[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],"ca":[0,0.833,0.999,0.999,0.999,0.999,0.999,0.999,0.999,0.999,0.999,0.999,0.999,0.889,0.444,0],"cd":[0,0.067,0.133,0.2,0.267,0.333,0.4,0.467,0.533,0.6,0.667,0.733,0.8,0.867,0.933,1],"cols":[{"p":0,"c":"#ffd1e1"},{"p":0.5,"c":"#ff7aa6"},{"p":1,"c":"#ffffff"}]}}]},
  magic: {"v":1,"dur":2,"fps":24,"loop":true,"bg":"dark","layers":[{"id":"magic1","name":"선 그림","type":"vector","vis":true,"t0":0.0,"t1":2,"x":256,"y":256,"s":190,"r":0,"o":100,"keys":{"r":[{"t":0.0,"v":0,"e":"inOut","ec":[0,0.002,0.008,0.019,0.033,0.052,0.075,0.102,0.133,0.169,0.208,0.252,0.3,0.352,0.408,0.468,0.532,0.592,0.648,0.7,0.748,0.792,0.831,0.867,0.898,0.925,0.948,0.967,0.981,0.992,0.998,1]},{"t":1.9333,"v":360,"e":"inOut","ec":[0,0.036,0.071,0.107,0.143,0.172,0.2,0.229,0.257,0.286,0.322,0.357,0.393,0.429,0.457,0.486,0.514,0.543,0.571,0.607,0.642,0.678,0.714,0.743,0.771,0.8,0.828,0.857,0.893,0.928,0.964,1]}],"gl":[{"t":0.0,"v":70,"e":"inOut"},{"t":1.0,"v":180,"e":"inOut"},{"t":1.9333,"v":70,"e":"inOut"}]},"look":{"blend":"source-over","outline":{"on":false,"w":6,"c":"#ffffff"},"shadow":{"on":false,"x":4,"y":6,"b":8,"c":"#6b3a4a","a":35},"glow":{"on":true,"b":14,"c":"#b48cff","a":90,"add":true},"fx":[]},"my":null,"move":{"ein":{"d":0.9,"s":[100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100],"o":[100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100],"x":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"y":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"r":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"dr":[1,6.667,13.333,20,26.667,33.333,40,46.667,53.333,60,66.667,73.333,80,86.667,93.333,99]},"eout":null},"clip":false,"lock":false,"depth":0,"flt":{},"scat":{"n":1,"w":320,"h":220,"s0":60,"s1":120,"rot":30,"seed":1,"desync":true},"vec":{"strokes":[{"p":[60,0,60,0.6,59.9,1.8,59.7,3.5,59.5,5.9,59.3,8.2,58.9,10.5,58.4,12.8,57.9,15.1,57.3,17.4,56.5,19.6,55.7,21.8,54.8,24,53.8,26.1,52.8,28.2,51.6,30.2,50.4,32.3,49.1,34.2,47.7,36.1,46.2,38,44.7,39.7,43.1,41.5,41.5,43.1,39.7,44.7,38,46.2,36.1,47.7,34.2,49.1,32.3,50.4,30.2,51.6,28.2,52.8,26.1,53.8,24,54.8,21.8,55.7,19.6,56.5,17.4,57.3,15.1,57.9,12.8,58.4,10.5,58.9,8.2,59.3,5.9,59.5,3.5,59.7,1.2,59.8,-1.2,59.8,-3.5,59.7,-5.9,59.5,-8.2,59.3,-10.5,58.9,-12.8,58.4,-15.1,57.9,-17.4,57.3,-19.6,56.5,-21.8,55.7,-24,54.8,-26.1,53.8,-28.2,52.8,-30.2,51.6,-32.3,50.4,-34.2,49.1,-36.1,47.7,-38,46.2,-39.7,44.7,-41.5,43.1,-43.1,41.5,-44.7,39.7,-46.2,38,-47.7,36.1,-49.1,34.2,-50.4,32.3,-51.6,30.2,-52.8,28.2,-53.8,26.1,-54.8,24,-55.7,21.8,-56.5,19.6,-57.3,17.4,-57.9,15.1,-58.4,12.8,-58.9,10.5,-59.3,8.2,-59.5,5.9,-59.7,3.5,-59.8,1.2,-59.8,-1.2,-59.7,-3.5,-59.5,-5.9,-59.3,-8.2,-58.9,-10.5,-58.4,-12.8,-57.9,-15.1,-57.3,-17.4,-56.5,-19.6,-55.7,-21.8,-54.8,-24,-53.8,-26.1,-52.8,-28.2,-51.6,-30.2,-50.4,-32.3,-49.1,-34.2,-47.7,-36.1,-46.2,-38,-44.7,-39.7,-43.1,-41.5,-41.5,-43.1,-39.7,-44.7,-38,-46.2,-36.1,-47.7,-34.2,-49.1,-32.3,-50.4,-30.2,-51.6,-28.2,-52.8,-26.1,-53.8,-24,-54.8,-21.8,-55.7,-19.6,-56.5,-17.4,-57.3,-15.1,-57.9,-12.8,-58.4,-10.5,-58.9,-8.2,-59.3,-5.9,-59.5,-3.5,-59.7,-1.2,-59.8,1.2,-59.8,3.5,-59.7,5.9,-59.5,8.2,-59.3,10.5,-58.9,12.8,-58.4,15.1,-57.9,17.4,-57.3,19.6,-56.5,21.8,-55.7,24,-54.8,26.1,-53.8,28.2,-52.8,30.2,-51.6,32.3,-50.4,34.2,-49.1,36.1,-47.7,38,-46.2,39.7,-44.7,41.5,-43.1,43.1,-41.5,44.7,-39.7,46.2,-38,47.7,-36.1,49.1,-34.2,50.4,-32.3,51.6,-30.2,52.8,-28.2,53.8,-26.1,54.8,-24,55.7,-21.8,56.5,-19.6,57.3,-17.4,57.9,-15.1,58.4,-12.8,58.9,-10.5,59.3,-8.2,59.5,-5.9,59.7,-3.5,59.9,-1.8,60,-0.6,60,0],"w":3,"c":"#c9a8ff","f":"","z":false},{"p":[50,0,50,0.5,49.9,1.5,49.8,2.9,49.6,4.9,49.4,6.8,49.1,8.8,48.7,10.7,48.2,12.6,47.7,14.5,47.1,16.3,46.4,18.2,45.7,20,44.9,21.8,44,23.5,43,25.2,42,26.9,40.9,28.5,39.8,30.1,38.5,31.6,37.3,33.1,35.9,34.6,34.6,35.9,33.1,37.3,31.6,38.5,30.1,39.8,28.5,40.9,26.9,42,25.2,43,23.5,44,21.8,44.9,20,45.7,18.2,46.4,16.3,47.1,14.5,47.7,12.6,48.2,10.7,48.7,8.8,49.1,6.8,49.4,4.9,49.6,2.9,49.8,1,49.8,-1,49.8,-2.9,49.8,-4.9,49.6,-6.8,49.4,-8.8,49.1,-10.7,48.7,-12.6,48.2,-14.5,47.7,-16.3,47.1,-18.2,46.4,-20,45.7,-21.8,44.9,-23.5,44,-25.2,43,-26.9,42,-28.5,40.9,-30.1,39.8,-31.6,38.5,-33.1,37.3,-34.6,35.9,-35.9,34.6,-37.3,33.1,-38.5,31.6,-39.8,30.1,-40.9,28.5,-42,26.9,-43,25.2,-44,23.5,-44.9,21.8,-45.7,20,-46.4,18.2,-47.1,16.3,-47.7,14.5,-48.2,12.6,-48.7,10.7,-49.1,8.8,-49.4,6.8,-49.6,4.9,-49.8,2.9,-49.8,1,-49.8,-1,-49.8,-2.9,-49.6,-4.9,-49.4,-6.8,-49.1,-8.8,-48.7,-10.7,-48.2,-12.6,-47.7,-14.5,-47.1,-16.3,-46.4,-18.2,-45.7,-20,-44.9,-21.8,-44,-23.5,-43,-25.2,-42,-26.9,-40.9,-28.5,-39.8,-30.1,-38.5,-31.6,-37.3,-33.1,-35.9,-34.6,-34.6,-35.9,-33.1,-37.3,-31.6,-38.5,-30.1,-39.8,-28.5,-40.9,-26.9,-42,-25.2,-43,-23.5,-44,-21.8,-44.9,-20,-45.7,-18.2,-46.4,-16.3,-47.1,-14.5,-47.7,-12.6,-48.2,-10.7,-48.7,-8.8,-49.1,-6.8,-49.4,-4.9,-49.6,-2.9,-49.8,-1,-49.8,1,-49.8,2.9,-49.8,4.9,-49.6,6.8,-49.4,8.8,-49.1,10.7,-48.7,12.6,-48.2,14.5,-47.7,16.3,-47.1,18.2,-46.4,20,-45.7,21.8,-44.9,23.5,-44,25.2,-43,26.9,-42,28.5,-40.9,30.1,-39.8,31.6,-38.5,33.1,-37.3,34.6,-35.9,35.9,-34.6,37.3,-33.1,38.5,-31.6,39.8,-30.1,40.9,-28.5,42,-26.9,43,-25.2,44,-23.5,44.9,-21.8,45.7,-20,46.4,-18.2,47.1,-16.3,47.7,-14.5,48.2,-12.6,48.7,-10.7,49.1,-8.8,49.4,-6.8,49.6,-4.9,49.8,-2.9,49.9,-1.5,50,-0.5,50,0],"w":1.5,"c":"#c9a8ff","f":"","z":false},{"p":[0,-49,13,-17.8,46.6,-15.1,21,6.8,28.8,39.6,0,22.1,-28.8,39.6,-21,6.8,-46.6,-15.1,-13,-17.8,0,-49],"w":2,"c":"#e6d6ff","f":"","z":false}],"seq":true}},{"id":"magic2","name":"알갱이 무리","type":"fx","vis":true,"t0":0.0,"t1":2,"x":256,"y":256,"s":100,"r":0,"o":100,"keys":{},"look":{"blend":"source-over","outline":{"on":false,"w":6,"c":"#ffffff"},"shadow":{"on":false,"x":4,"y":6,"b":8,"c":"#6b3a4a","a":35},"glow":{"on":true,"b":8,"c":"#c9a8ff","a":90},"fx":[]},"my":null,"move":{"ein":null,"eout":null},"clip":false,"lock":false,"depth":0,"flt":{},"scat":{"n":1,"w":320,"h":220,"s0":60,"s1":120,"rot":30,"seed":1,"desync":true},"fx":{"shape":"spr","src":"","frames":[{"w":8,"h":8,"d":["","","","","","","","","","","#ffffff","#ffffff","#ffffff","","","","","#ffffff","#ffffff","#ffffff","#ffffff","#ffffff","","","","#ffffff","#ffffff","#ffffff","#ffffff","#ffffff","","","","#ffffff","#ffffff","#ffffff","#ffffff","#ffffff","","","","","#ffffff","#ffffff","#ffffff","","","","","","","","","","","","","","","","","","",""]}],"fcyc":1,"tint":true,"emit":"ring","esz":112,"out":false,"paint":[],"fly":null,"flyW":24,"flat":1,"trail":0,"trailK":"dot","tap":false,"rate":26,"burst":0,"life":1.4,"spd":40,"dir":-90,"spread":20,"gx":0,"gy":-30,"drag":0.5,"swirl":50,"wob":0,"wobf":2,"spin":0,"align":false,"att":0,"ax":0,"ay":-120,"sz":0.6,"rand":40,"tw":0,"world":true,"seed":7,"cs":[1,0.96,0.92,0.88,0.84,0.8,0.76,0.72,0.68,0.64,0.6,0.56,0.52,0.48,0.44,0.4],"ca":[0,0.556,1,1,1,1,1,1,1,1,1,0.889,0.667,0.444,0.222,0],"cd":[0,0.067,0.133,0.2,0.267,0.333,0.4,0.467,0.533,0.6,0.667,0.733,0.8,0.867,0.933,1],"cols":[{"p":0,"c":"#ffffff"},{"p":0.5,"c":"#c9a8ff"},{"p":1,"c":"#ffffff"}]}}]},
  petal: {"v":1,"dur":2,"fps":24,"loop":true,"bg":"light","layers":[{"id":"petal1","name":"글자","type":"text","vis":true,"t0":0.0,"t1":2,"x":256,"y":380,"s":100,"r":0,"o":100,"keys":{},"look":{"blend":"source-over","outline":{"on":true,"w":6,"c":"#ffffff"},"shadow":{"on":false,"x":4,"y":6,"b":8,"c":"#6b3a4a","a":35},"glow":{"on":false,"b":16,"c":"#ffd0e4","a":90},"fx":[]},"my":{"dx":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"dy":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"rot":[0,0.5,1,1.5,2,2.4,2.8,3.2,3.5,3.7,3.9,4,4,4,3.9,3.7,3.5,3.2,2.8,2.4,2,1.5,1,0.5,0,-0.5,-1,-1.5,-2,-2.4,-2.8,-3.2,-3.5,-3.7,-3.9,-4,-4,-4,-3.9,-3.7,-3.5,-3.2,-2.8,-2.4,-2,-1.5,-1,-0.5],"sc":[100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100],"sq":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"fp":[100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100]},"move":{"ein":null,"eout":null},"clip":false,"lock":false,"depth":0,"flt":{},"scat":{"n":1,"w":320,"h":220,"s0":60,"s1":120,"rot":30,"seed":1,"desync":true},"txt":{"s":"봄바람","size":60,"font":"hand","c":"#e2457b","b":true}},{"id":"petal2","name":"알갱이 무리","type":"fx","vis":true,"t0":0.0,"t1":2,"x":256,"y":256,"s":100,"r":0,"o":100,"keys":{},"look":{"blend":"source-over","outline":{"on":false,"w":6,"c":"#ffffff"},"shadow":{"on":false,"x":4,"y":6,"b":8,"c":"#6b3a4a","a":35},"glow":{"on":false,"b":16,"c":"#ffd0e4","a":90},"fx":[]},"my":null,"move":{"ein":null,"eout":null},"clip":false,"lock":false,"depth":0,"flt":{},"scat":{"n":1,"w":320,"h":220,"s0":60,"s1":120,"rot":30,"seed":1,"desync":true},"fx":{"shape":"spr","src":"","frames":[{"w":8,"h":8,"d":["","","#ffb3cb","#ffb3cb","","","","","","#ffb3cb","#ffb3cb","#ffb3cb","#ffb3cb","","","","#ffb3cb","#ffb3cb","#ffffff","#ffb3cb","#ffb3cb","#ffb3cb","","","","#ffb3cb","#ffb3cb","#ffb3cb","#ffb3cb","#ffb3cb","#ff7aa6","","","","#ffb3cb","#ffb3cb","#ffb3cb","#ffb3cb","#ff7aa6","","","","","#ffb3cb","#ffb3cb","#ff7aa6","","","","","","","#ff7aa6","","","","","","","","","","",""]},{"w":8,"h":8,"d":["","","","","","","","","","","","#ffb3cb","#ffb3cb","","","","","","#ffb3cb","#ffffff","#ffb3cb","#ffb3cb","","","","#ffb3cb","#ffb3cb","#ffb3cb","#ffb3cb","#ff7aa6","","","","","#ffb3cb","#ffb3cb","#ff7aa6","","","","","","","#ff7aa6","","","","","","","","","","","","","","","","","","","",""]}],"fcyc":4,"tint":false,"emit":"paint","esz":40,"out":false,"paint":[-18,-8,-19,-7,-18,-7,-17,-7,-20,-6,-19,-6,-18,-6,-17,-6,-16,-6,-19,-5,-18,-5,-17,-5,-18,-4,-20,-5,-21,-4,-20,-4,-19,-4,-17,-4,-20,-3,-19,-3,-18,-3,-19,-2,-22,-3,-21,-3,-21,-2,-20,-2,-20,-1,-22,-6,-23,-5,-22,-5,-21,-5,-24,-4,-23,-4,-22,-4,-23,-3,-22,-2,-24,-8,-25,-7,-24,-7,-23,-7,-26,-6,-25,-6,-24,-6,-23,-6,-25,-5,-24,-5,-25,-10,-26,-9,-25,-9,-24,-9,-27,-8,-26,-8,-25,-8,-23,-8,-26,-7,-26,-10,-27,-9,-28,-8,-27,-7,-21,-6,-17,-3,-18,-2,-19,-1,-16,-5,-18,-9,-19,-8,-17,-8,-20,-7,-16,-7,-19,-10,-20,-9,-19,-9,-21,-8,-20,-8,-21,-10,-22,-9,-21,-9,-22,-8,-22,-7,-21,-7,-26,-5,-27,-4,-26,-4,-25,-4,-26,-3,-25,-3,-24,-3,-25,-2,-28,-3,-27,-3,-27,-2,-26,-2,-26,-1,-20,-10],"fly":[-160,-46,-159.3,-45.1,-157.9,-43.4,-155.7,-40.8,-152.9,-37.3,-150,-33.9,-147.2,-30.5,-144.4,-27.2,-141.5,-23.9,-138.7,-20.7,-135.8,-17.7,-133,-14.7,-130.1,-11.8,-127.3,-9,-124.4,-6.4,-121.6,-3.9,-118.8,-1.6,-115.9,0.6,-113.1,2.6,-110.2,4.5,-107.4,6.1,-104.5,7.6,-101.7,8.9,-98.8,10.1,-96,11,-93.1,11.7,-90.3,12.3,-87.5,12.7,-84.6,12.8,-81.8,12.8,-78.9,12.6,-76.1,12.2,-73.2,11.6,-70.4,10.8,-67.5,9.9,-64.7,8.8,-61.9,7.6,-59,6.2,-56.2,4.6,-53.3,2.9,-50.5,1.1,-47.6,-0.8,-44.8,-2.8,-41.9,-4.9,-39.1,-7.1,-36.3,-9.4,-33.4,-11.7,-30.6,-14.1,-27.7,-16.5,-24.9,-19,-22,-21.4,-19.2,-23.8,-16.3,-26.3,-13.5,-28.7,-10.6,-31,-7.8,-33.4,-5,-35.6,-2.1,-37.8,0.7,-39.9,3.6,-41.9,6.4,-43.8,9.3,-45.5,12.1,-47.1,15,-48.6,17.8,-50,20.6,-51.2,23.5,-52.2,26.3,-53.1,29.2,-53.8,32,-54.3,34.9,-54.7,37.7,-54.8,40.6,-54.8,43.4,-54.6,46.3,-54.1,49.1,-53.5,51.9,-52.7,54.8,-51.7,57.6,-50.5,60.5,-49.2,63.3,-47.6,66.2,-45.9,69,-44,71.9,-41.9,74.7,-39.7,77.5,-37.3,80.4,-34.7,83.2,-32.1,86.1,-29.3,88.9,-26.3,91.8,-23.3,94.6,-20.2,97.5,-17,100.3,-13.7,103.1,-10.4,106,-7,108.8,-3.5,111.7,-0.1,114.5,3.4,117.4,6.9,120.2,10.4,123.1,13.8,125.9,17.2,128.8,20.6,131.6,23.9,134.4,27.1,137.3,30.3,140.1,33.3,143,36.3,145.8,39.2,148.7,41.9,151.5,44.4,154.4,46.9,157.2,49.2,160,51.3,162.9,53.3,165.7,55.1,167.9,56.4,169.3,57.3,170,57.7],"flyW":40,"flat":1,"trail":0.3,"trailK":"dot","tap":false,"rate":10,"burst":0,"life":2.4,"spd":110,"dir":-90,"spread":50,"gx":0,"gy":90,"drag":0.6,"swirl":0,"wob":0,"wobf":2,"spin":140,"align":false,"att":0,"ax":0,"ay":-120,"sz":1.2,"rand":50,"tw":0,"world":true,"seed":7,"cs":[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],"ca":[0,0.556,0.999,0.999,0.999,0.999,0.999,0.999,0.999,0.999,0.999,0.889,0.667,0.444,0.222,0],"cd":[0.001,0.009,0.036,0.08,0.142,0.222,0.32,0.436,0.564,0.68,0.778,0.858,0.92,0.964,0.991,0.999],"cols":[{"p":0,"c":"#ffd1e1"},{"p":0.5,"c":"#ff7aa6"},{"p":1,"c":"#ffffff"}]}}]},
  jelly: {"v":1,"dur":2,"fps":24,"loop":true,"bg":"check","layers":[{"id":"jelly1","name":"그림","type":"pixel","vis":true,"t0":0.0,"t1":2,"x":256,"y":256,"s":22,"r":0,"o":70,"keys":{},"look":{"blend":"source-over","outline":{"on":false,"w":6,"c":"#ffffff"},"shadow":{"on":false,"x":4,"y":6,"b":8,"c":"#6b3a4a","a":35},"glow":{"on":false,"b":16,"c":"#ffd0e4","a":90},"fx":[]},"my":{"dx":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"dy":[0,-1.3,-2.6,-3.8,-5,-6.1,-7.1,-7.9,-8.7,-9.2,-9.7,-9.9,-10,-9.9,-9.7,-9.2,-8.7,-7.9,-7.1,-6.1,-5,-3.8,-2.6,-1.3,0,1.3,2.6,3.8,5,6.1,7.1,7.9,8.7,9.2,9.7,9.9,10,9.9,9.7,9.2,8.7,7.9,7.1,6.1,5,3.8,2.6,1.3],"rot":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"sc":[100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100],"sq":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"fp":[99.9,99.1,96.6,92.4,86.6,79.3,70.7,60.9,50,38.3,25.9,13.1,0,-13.1,-25.9,-38.3,-50,-60.9,-70.7,-79.3,-86.6,-92.4,-96.6,-99.1,-99.9,-99.1,-96.6,-92.4,-86.6,-79.3,-70.7,-60.9,-50,-38.3,-25.9,-13.1,0,13.1,25.9,38.3,50,60.9,70.7,79.3,86.6,92.4,96.6,99.1]},"move":{"ein":null,"eout":null},"clip":false,"lock":false,"depth":0,"flt":{},"scat":{"n":18,"w":460,"h":460,"s0":60,"s1":140,"rot":25,"seed":1,"desync":true},"px":{"w":8,"h":8,"d":["","#ff7aa6","#ff7aa6","","","#ff7aa6","#ff7aa6","","#ff7aa6","#ffc2d6","#ffc2d6","#ff7aa6","#ff7aa6","#ffc2d6","#ffc2d6","#ff7aa6","#ff7aa6","#ffc2d6","#ffffff","#ffc2d6","#ffc2d6","#ffc2d6","#ffc2d6","#ff7aa6","#ff7aa6","#ffc2d6","#ffc2d6","#ffc2d6","#ffc2d6","#ffc2d6","#ffc2d6","#ff7aa6","","#ff7aa6","#ffc2d6","#ffc2d6","#ffc2d6","#ffc2d6","#ff7aa6","","","","#ff7aa6","#ffc2d6","#ffc2d6","#ff7aa6","","","","","","#ff7aa6","#ff7aa6","","","","","","","","","","",""]}},{"id":"jelly2","name":"그라데이션","type":"grad","vis":true,"t0":0.0,"t1":2,"x":256,"y":256,"s":100,"r":0,"o":100,"keys":{},"look":{"blend":"source-over","outline":{"on":false,"w":6,"c":"#ffffff"},"shadow":{"on":true,"x":4,"y":6,"b":8,"c":"#6b3a4a","a":35},"glow":{"on":false,"b":16,"c":"#ffd0e4","a":90},"fx":[{"k":"my","a":70,"mode":"source-atop","tile":null,"lay":"grid","ts":20,"cnt":24,"seed":3,"cm":"rib","cols":[{"p":0,"c":"#ff7aa6"},{"p":1,"c":"#c9a8ff"}],"bw":120,"hard":false,"one":true,"pos":0.8,"ang":90,"n":0,"op":[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],"edge":0,"bl":0,"wv":{"k":"warp","dir":"y","prof":[0,0.131,0.259,0.383,0.5,0.609,0.707,0.793,0.866,0.924,0.966,0.991,1,0.991,0.966,0.924,0.866,0.793,0.707,0.609,0.5,0.383,0.259,0.131,0,-0.131,-0.259,-0.383,-0.5,-0.609,-0.707,-0.793,-0.866,-0.924,-0.966,-0.991,-1,-0.991,-0.966,-0.924,-0.866,-0.793,-0.707,-0.609,-0.5,-0.383,-0.259,-0.131],"amp":6,"rep":1,"n":1,"steps":0,"jit":false,"on":true},"lt":{"on":false,"x":0.32,"y":0.28,"r":0.3,"soft":70,"c":"#ffffff","pth":null,"sx":1,"rot":0}},{"k":"my","a":100,"mode":"source-atop","tile":{"w":8,"h":8,"d":["","","#ffffff","#ffffff","#ffffff","","","","","#ffffff","","","","#ffffff","","","#ffffff","","","","","","#ffffff","","#ffffff","","","","","","#ffffff","","#ffffff","","","","","","#ffffff","","","#ffffff","","","","#ffffff","","","","","#ffffff","#ffffff","#ffffff","","","","","","","","","","",""]},"lay":"scatter","ts":14,"cnt":10,"seed":3,"cm":"own","cols":[{"p":0,"c":"#ff9bb9"},{"p":1,"c":"#c9a8ff"}],"bw":120,"hard":false,"one":false,"pos":0.5,"ang":-90,"n":1,"op":[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],"edge":0,"bl":0,"wv":{"k":"warp","dir":"y","prof":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"amp":6,"rep":2,"n":1,"steps":0,"jit":false,"on":false},"lt":{"on":false,"x":0.32,"y":0.28,"r":0.3,"soft":70,"c":"#ffffff","pth":null,"sx":1,"rot":0}},{"k":"my","a":100,"mode":"source-atop","tile":null,"lay":"grid","ts":20,"cnt":24,"seed":3,"cm":"rib","cols":[{"p":0,"c":"#ffffff"},{"p":1,"c":"#ffffff"}],"bw":120,"hard":false,"one":false,"pos":0.5,"ang":30,"n":0,"op":[0.35,0.485,0.614,0.732,0.833,0.913,0.968,0.996,0.996,0.968,0.913,0.833,0.732,0.614,0.485,0.35],"edge":10,"bl":0,"wv":{"k":"warp","dir":"y","prof":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"amp":6,"rep":2,"n":1,"steps":0,"jit":false,"on":false},"lt":{"on":false,"x":0.32,"y":0.28,"r":0.3,"soft":70,"c":"#ffffff","pth":null,"sx":1,"rot":0}},{"k":"my","a":100,"mode":"source-atop","tile":null,"lay":"grid","ts":20,"cnt":24,"seed":3,"cm":"off","cols":[{"p":0,"c":"#ff9bb9"},{"p":1,"c":"#c9a8ff"}],"bw":120,"hard":false,"one":false,"pos":0.5,"ang":30,"n":0,"op":[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],"edge":0,"bl":0,"wv":{"k":"warp","dir":"y","prof":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"amp":6,"rep":2,"n":1,"steps":0,"jit":false,"on":false},"lt":{"on":true,"x":0.32,"y":0.28,"r":0.3,"soft":70,"c":"#ffffff","pth":null,"sx":1.8,"rot":-30}}]},"my":{"dx":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"dy":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"rot":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"sc":[100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100],"sq":[0,1.6,3,4.2,5.2,5.8,6,5.8,5.2,4.2,3,1.6,0,-1.6,-3,-4.2,-5.2,-5.8,-6,-5.8,-5.2,-4.2,-3,-1.6,0,1.6,3,4.2,5.2,5.8,6,5.8,5.2,4.2,3,1.6,0,-1.6,-3,-4.2,-5.2,-5.8,-6,-5.8,-5.2,-4.2,-3,-1.6],"fp":[100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100]},"move":{"ein":null,"eout":null},"clip":false,"lock":false,"depth":0,"flt":{},"scat":{"n":1,"w":320,"h":220,"s0":60,"s1":120,"rot":30,"seed":1,"desync":true},"gr":{"kind":"radial","cols":[{"p":0,"c":"#ffd1e1"},{"p":0.5,"c":"#e2457b"},{"p":1,"c":"#8fd0ff"},{"p":0.5,"c":"#ff9bb9"}],"ang":30,"n":0,"w":230,"h":230,"r":120}},{"id":"jelly3","name":"글자","type":"text","vis":true,"t0":0.0,"t1":2,"x":256,"y":256,"s":100,"r":0,"o":75,"keys":{},"look":{"blend":"source-over","outline":{"on":false,"w":6,"c":"#ffffff"},"shadow":{"on":false,"x":4,"y":6,"b":8,"c":"#6b3a4a","a":35},"glow":{"on":false,"b":16,"c":"#ffd0e4","a":90},"fx":[]},"my":{"dx":[30,29.7,29,27.7,26,23.8,21.2,18.3,15,11.5,7.8,3.9,0,-3.9,-7.8,-11.5,-15,-18.3,-21.2,-23.8,-26,-27.7,-29,-29.7,-30,-29.7,-29,-27.7,-26,-23.8,-21.2,-18.3,-15,-11.5,-7.8,-3.9,0,3.9,7.8,11.5,15,18.3,21.2,23.8,26,27.7,29,29.7],"dy":[0,1.7,3.4,5,6.5,7.9,9.2,10.3,11.3,12,12.6,12.9,13,12.9,12.6,12,11.3,10.3,9.2,7.9,6.5,5,3.4,1.7,0,-1.7,-3.4,-5,-6.5,-7.9,-9.2,-10.3,-11.3,-12,-12.6,-12.9,-13,-12.9,-12.6,-12,-11.3,-10.3,-9.2,-7.9,-6.5,-5,-3.4,-1.7],"rot":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"sc":[100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100],"sq":[0,1.6,3,4.2,5.2,5.8,6,5.8,5.2,4.2,3,1.6,0,-1.6,-3,-4.2,-5.2,-5.8,-6,-5.8,-5.2,-4.2,-3,-1.6,0,1.6,3,4.2,5.2,5.8,6,5.8,5.2,4.2,3,1.6,0,-1.6,-3,-4.2,-5.2,-5.8,-6,-5.8,-5.2,-4.2,-3,-1.6],"fp":[100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100]},"move":{"ein":null,"eout":null},"clip":true,"lock":false,"depth":0,"flt":{},"scat":{"n":1,"w":320,"h":220,"s0":60,"s1":120,"rot":30,"seed":1,"desync":true},"txt":{"s":"말랑","size":70,"font":"round","c":"#ffffff","b":true}}]}
};
init();

window.moTest = { get APPV() { return APPV; }, get S() { return S; }, appScr, appPt, moFrame, mpAt, mpFrame, selL: () => selL(), appView, openEx, trOpen, undo, redo, renderAll };   // 🧪 시험 (tests/t_moinv · t_motab · t_paperview)
}
})();
